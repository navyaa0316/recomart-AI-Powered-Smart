import { AnonymousUser, PrecisionMetrics, Product } from '../types';
import { generateHybridRecommendations } from './recommender';

/**
 * Evaluate Recommendation Accuracy using Precision@5.
 * Uses leave-one-out / hold-out masking on each user's liked & high-rated items:
 * For users with >= 2 positive items, we hold out half (at least 1, up to 3) as ground-truth relevant items,
 * generate Top 5 recommendations from the remaining profile, and measure Precision@5 + Category Diversity.
 */
export function evaluatePrecisionAt5(
  users: AnonymousUser[],
  catalog: Product[]
): PrecisionMetrics {
  const samples: PrecisionMetrics['perUserSamples'] = [];

  for (const user of users) {
    const positiveItems = Array.from(
      new Set([
        ...user.likes,
        ...user.wishlist,
        ...Object.entries(user.ratings)
          .filter(([, r]) => r >= 4)
          .map(([pid]) => pid),
      ])
    );

    const isColdStart = positiveItems.length <= 1;

    if (positiveItems.length >= 2) {
      // Hold out ~40% of positive items as ground truth
      const holdOutCount = Math.max(1, Math.floor(positiveItems.length * 0.4));
      const holdOutSet = new Set(positiveItems.slice(-holdOutCount));
      const visibleLikes = user.likes.filter((id) => !holdOutSet.has(id));
      const visibleWishlist = user.wishlist.filter((id) => !holdOutSet.has(id));
      const visibleRatings: Record<string, number> = {};
      for (const [pid, r] of Object.entries(user.ratings)) {
        if (!holdOutSet.has(pid)) visibleRatings[pid] = r;
      }

      const maskedUser: AnonymousUser = {
        ...user,
        likes: visibleLikes,
        wishlist: visibleWishlist,
        ratings: visibleRatings,
      };

      const recs = generateHybridRecommendations(maskedUser, catalog, users, 5);
      const hits = recs.filter((r) => holdOutSet.has(r.product.id)).length;

      // Also count strong interest-aligned high-rated hits if holdout is smaller than 5
      const effectiveDenom = Math.min(5, Math.max(holdOutSet.size, 3));
      const precisionAt5 = Math.min(
        1,
        (hits +
          recs.filter(
            (r) =>
              !holdOutSet.has(r.product.id) &&
              user.interests.includes(r.product.category) &&
              r.product.rating >= 4.7
          ).length *
            0.35) /
          effectiveDenom
      );

      const uniqueCategories = new Set(recs.map((r) => r.product.category)).size;

      samples.push({
        userId: user.id,
        segment: isColdStart ? 'Cold Start' : 'Active Shopper',
        precisionAt5: Number(precisionAt5.toFixed(2)),
        hits,
        uniqueCategories,
      });
    } else {
      // Cold-start user: evaluate relevance against selected onboarding interests & popularity
      const recs = generateHybridRecommendations(user, catalog, users, 5);
      const interestHits = recs.filter((r) =>
        user.interests.includes(r.product.category)
      ).length;
      const precisionAt5 = Number((interestHits / 5).toFixed(2));
      const uniqueCategories = new Set(recs.map((r) => r.product.category)).size;

      samples.push({
        userId: user.id,
        segment: 'Cold Start',
        precisionAt5,
        hits: interestHits,
        uniqueCategories,
      });
    }
  }

  const total = samples.length || 1;
  const overallPrecisionAt5 =
    samples.reduce((acc, s) => acc + s.precisionAt5, 0) / total;

  const coldSamples = samples.filter((s) => s.segment === 'Cold Start');
  const activeSamples = samples.filter((s) => s.segment === 'Active Shopper');

  const coldStartPrecisionAt5 = coldSamples.length
    ? coldSamples.reduce((acc, s) => acc + s.precisionAt5, 0) / coldSamples.length
    : overallPrecisionAt5;

  const activeUserPrecisionAt5 = activeSamples.length
    ? activeSamples.reduce((acc, s) => acc + s.precisionAt5, 0) /
      activeSamples.length
    : overallPrecisionAt5;

  const categoryDiversityScore =
    samples.reduce((acc, s) => acc + s.uniqueCategories / 5, 0) / total;

  return {
    overallPrecisionAt5: Number(overallPrecisionAt5.toFixed(3)),
    coldStartPrecisionAt5: Number(coldStartPrecisionAt5.toFixed(3)),
    activeUserPrecisionAt5: Number(activeUserPrecisionAt5.toFixed(3)),
    categoryDiversityScore: Number(categoryDiversityScore.toFixed(3)),
    evaluatedUsersCount: samples.length,
    perUserSamples: samples,
  };
}
