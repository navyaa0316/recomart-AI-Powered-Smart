import {
  AnonymousUser,
  Product,
  RecommendedProduct,
} from '../types';

/**
 * Build a numeric interaction vector for a user across all products.
 * Combines explicit likes, 1-5 ratings, wishlist saves, and browsing views
 * to mitigate sparse ratings.
 */
function buildUserInteractionVector(
  user: AnonymousUser,
  productIds: string[]
): Map<string, number> {
  const vec = new Map<string, number>();

  for (const pid of productIds) {
    let signal = 0;
    if (user.likes.includes(pid)) signal += 1.0;
    if (user.wishlist.includes(pid)) signal += 0.75;
    if (user.ratings[pid] !== undefined) {
      // Normalize rating 1..5 -> -0.5..+1.25
      signal += (user.ratings[pid] - 2.5) * 0.5;
    }
    const view = user.browsingHistory.find((b) => b.productId === pid);
    if (view) {
      signal += Math.min(0.6, view.viewCount * 0.2);
    }
    if (signal !== 0) {
      vec.set(pid, signal);
    }
  }
  return vec;
}

function cosineSimilarity(
  a: Map<string, number>,
  b: Map<string, number>
): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  a.forEach((val, key) => {
    normA += val * val;
    const bVal = b.get(key);
    if (bVal !== undefined) {
      dot += val * bVal;
    }
  });

  b.forEach((val) => {
    normB += val * val;
  });

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Content similarity between two products based on category, tags, brand, and price tier.
 */
export function computeProductContentSimilarity(a: Product, b: Product): number {
  if (a.id === b.id) return 1;

  let score = 0;
  // Category match (0.40)
  if (a.category === b.category) {
    score += 0.4;
  }

  // Tag Jaccard similarity (0.40)
  const setA = new Set(a.tags);
  const setB = new Set(b.tags);
  let intersection = 0;
  setA.forEach((t) => {
    if (setB.has(t)) intersection++;
  });
  const union = setA.size + setB.size - intersection;
  if (union > 0) {
    score += 0.4 * (intersection / union);
  }

  // Brand match (0.10)
  if (a.brand === b.brand) {
    score += 0.1;
  }

  // Price proximity (0.10)
  const maxPrice = Math.max(a.price, b.price, 1);
  const priceDiffRatio = Math.abs(a.price - b.price) / maxPrice;
  score += 0.1 * Math.max(0, 1 - priceDiffRatio);

  return Math.min(1, score);
}

/**
 * Returns top N similar products for the Product Details page ("You May Also Like").
 */
export function getSimilarProducts(
  target: Product,
  catalog: Product[],
  limit = 4
): Product[] {
  return catalog
    .filter((p) => p.id !== target.id)
    .map((p) => ({
      product: p,
      sim: computeProductContentSimilarity(target, p),
    }))
    .sort((a, b) => b.sim - a.sim)
    .slice(0, limit)
    .map((item) => item.product);
}

function getPricePreferenceMatch(
  price: number,
  sensitivity: AnonymousUser['preferences']['priceSensitivity']
): number {
  if (sensitivity === 'budget') {
    if (price <= 60) return 1.0;
    if (price <= 150) return 0.65;
    return 0.25;
  }
  if (sensitivity === 'premium') {
    if (price >= 200) return 1.0;
    if (price >= 100) return 0.7;
    return 0.45;
  }
  // balanced
  return 0.8;
}

/**
 * Hybrid Recommendation Engine:
 * 1. Content-Based Filtering (interests + liked/rated/viewed item similarity + price preference)
 * 2. Collaborative Filtering (top-K nearest anonymous users via cosine similarity)
 * 3. Popularity-Based Scoring (handles Cold Start)
 * 4. Category Diversity Re-ranking (prevents repetitive recommendations)
 */
export function generateHybridRecommendations(
  user: AnonymousUser,
  catalog: Product[],
  allUsers: AnonymousUser[],
  topN = 5
): RecommendedProduct[] {
  const productMap = new Map(catalog.map((p) => [p.id, p]));
  const productIds = catalog.map((p) => p.id);

  const positiveAnchorIds = Array.from(
    new Set([
      ...user.likes,
      ...user.wishlist,
      ...Object.entries(user.ratings)
        .filter(([, r]) => r >= 4)
        .map(([pid]) => pid),
      ...user.browsingHistory.map((b) => b.productId),
    ])
  );

  // Determine Cold Start vs Active state
  const interactionCount =
    user.likes.length +
    Object.keys(user.ratings).length +
    user.wishlist.length +
    user.browsingHistory.length;
  const isColdStart = interactionCount < 3;

  // Dynamic hybrid weights solving Cold Start & Sparse Ratings
  const weights = isColdStart
    ? { content: 0.45, collaborative: 0.15, popularity: 0.4 }
    : { content: 0.42, collaborative: 0.38, popularity: 0.2 };

  // Build collaborative neighbor similarities
  const currentVec = buildUserInteractionVector(user, productIds);
  const neighbors = allUsers
    .filter((u) => u.id !== user.id)
    .map((other) => ({
      user: other,
      vec: buildUserInteractionVector(other, productIds),
    }))
    .map((entry) => ({
      ...entry,
      similarity: cosineSimilarity(currentVec, entry.vec),
    }))
    .filter((entry) => entry.similarity > 0.05)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 8);

  // Exclude products the user already liked or wishlisted so recommendations feel fresh
  const alreadyInteracted = new Set([...user.likes, ...user.wishlist]);

  interface CandidateScore {
    product: Product;
    finalScore: number;
    contentScore: number;
    collabScore: number;
    popularityScore: number;
    bestAnchor?: Product;
    bestAnchorSim: number;
    collabSupporters: number;
  }

  const candidates: CandidateScore[] = [];

  for (const product of catalog) {
    if (alreadyInteracted.has(product.id)) continue;

    // 1. Content-Based Score
    let interestMatch = user.interests.includes(product.category) ? 0.55 : 0.12;
    let maxSim = 0;
    let bestAnchor: Product | undefined;

    for (const anchorId of positiveAnchorIds) {
      const anchor = productMap.get(anchorId);
      if (!anchor) continue;
      const sim = computeProductContentSimilarity(product, anchor);
      // Weight explicit likes/high ratings higher than passive views
      const anchorBoost = user.likes.includes(anchorId) ? 1.0 : 0.78;
      const weightedSim = sim * anchorBoost;
      if (weightedSim > maxSim) {
        maxSim = weightedSim;
        bestAnchor = anchor;
      }
    }

    const priceMatch = getPricePreferenceMatch(
      product.price,
      user.preferences.priceSensitivity
    );

    const contentScore = Math.min(
      1,
      positiveAnchorIds.length > 0
        ? 0.35 * interestMatch + 0.5 * maxSim + 0.15 * priceMatch
        : 0.8 * interestMatch + 0.2 * priceMatch
    );

    // 2. Collaborative Filtering Score
    let collabNumerator = 0;
    let collabDenominator = 0;
    let collabSupporters = 0;

    for (const neighbor of neighbors) {
      const signal = neighbor.vec.get(product.id);
      if (signal !== undefined && signal > 0) {
        collabNumerator += neighbor.similarity * Math.min(1.2, signal);
        collabDenominator += neighbor.similarity;
        collabSupporters++;
      }
    }

    // Fallback interest-cohort collaborative signal when user has zero overlap
    let collabScore =
      collabDenominator > 0 ? Math.min(1, collabNumerator / collabDenominator) : 0;

    if (collabScore === 0 && user.interests.length > 0) {
      const cohortUsers = allUsers.filter(
        (u) =>
          u.id !== user.id &&
          u.interests.some((cat) => user.interests.includes(cat))
      );
      const cohortLikes = cohortUsers.filter((u) =>
        u.likes.includes(product.id)
      ).length;
      if (cohortUsers.length > 0 && cohortLikes > 0) {
        collabScore = Math.min(0.85, (cohortLikes / cohortUsers.length) * 2.2);
        collabSupporters = cohortLikes;
      }
    }

    // 3. Popularity Score (Bayesian rating + normalized popularityScore)
    const popNorm = product.popularityScore / 100;
    const ratingNorm = (product.rating - 3.5) / 1.5;
    const popularityScore = Math.min(1, Math.max(0, 0.7 * popNorm + 0.3 * ratingNorm));

    const finalScore =
      weights.content * contentScore +
      weights.collaborative * collabScore +
      weights.popularity * popularityScore;

    candidates.push({
      product,
      finalScore,
      contentScore,
      collabScore,
      popularityScore,
      bestAnchor,
      bestAnchorSim: maxSim,
      collabSupporters,
    });
  }

  candidates.sort((a, b) => b.finalScore - a.finalScore);

  // 4. Category Diversity Re-ranking (MMR-style greedy selection)
  const selected: CandidateScore[] = [];
  const categoryCounts = new Map<string, number>();
  const pool = [...candidates];

  while (selected.length < topN && pool.length > 0) {
    let bestIdx = 0;
    let bestAdjustedScore = -Infinity;

    for (let i = 0; i < Math.min(pool.length, 25); i++) {
      const cand = pool[i];
      const countInCat = categoryCounts.get(cand.product.category) || 0;
      // Apply diversity penalty if discoverDiversity is enabled
      const diversityPenalty = user.preferences.discoverDiversity
        ? countInCat * 0.22
        : countInCat * 0.05;
      const adjusted = cand.finalScore - diversityPenalty;
      if (adjusted > bestAdjustedScore) {
        bestAdjustedScore = adjusted;
        bestIdx = i;
      }
    }

    const [chosen] = pool.splice(bestIdx, 1);
    selected.push(chosen);
    categoryCounts.set(
      chosen.product.category,
      (categoryCounts.get(chosen.product.category) || 0) + 1
    );
  }

  return selected.map((item, idx) => {
    const {
      product,
      finalScore,
      contentScore,
      collabScore,
      popularityScore,
      bestAnchor,
      bestAnchorSim,
      collabSupporters,
    } = item;

    // Determine primary signal & human-readable explanation
    const weightedContent = weights.content * contentScore;
    const weightedCollab = weights.collaborative * collabScore;
    const weightedPop = weights.popularity * popularityScore;

    let primarySignal: RecommendedProduct['primarySignal'] = 'hybrid';
    let reason = '';

    if (
      weightedCollab >= weightedContent &&
      weightedCollab >= weightedPop &&
      collabSupporters > 0
    ) {
      primarySignal = 'collaborative';
      reason = `Liked by ${collabSupporters} anonymous shopper${
        collabSupporters > 1 ? 's' : ''
      } with similar taste in ${product.category}`;
    } else if (bestAnchor && bestAnchorSim >= 0.45) {
      primarySignal = 'content';
      reason = `Similar to "${bestAnchor.name.slice(0, 34)}${
        bestAnchor.name.length > 34 ? '…' : ''
      }" that you interacted with`;
    } else if (user.interests.includes(product.category)) {
      primarySignal = isColdStart ? 'popularity' : 'content';
      reason = `Matches your ${product.category} interest with a ${product.rating}★ community rating`;
    } else {
      primarySignal = 'popularity';
      reason = `Trending in ${product.category} (${product.popularityScore}% popularity) for category diversity`;
    }

    return {
      product,
      score: Number(finalScore.toFixed(4)),
      breakdown: {
        content: Number(contentScore.toFixed(3)),
        collaborative: Number(collabScore.toFixed(3)),
        popularity: Number(popularityScore.toFixed(3)),
      },
      reason,
      primarySignal,
      rank: idx + 1,
    };
  });
}
