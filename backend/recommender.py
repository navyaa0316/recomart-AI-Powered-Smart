from typing import Dict, List, Optional
import math


def compute_content_similarity(a: dict, b: dict) -> float:
    if a["id"] == b["id"]:
        return 1.0
    score = 0.0
    if a["category"] == b["category"]:
        score += 0.40

    tags_a = set(a.get("tags", []))
    tags_b = set(b.get("tags", []))
    union = tags_a | tags_b
    if union:
        score += 0.40 * (len(tags_a & tags_b) / len(union))

    if a.get("brand") == b.get("brand"):
        score += 0.10

    max_price = max(a["price"], b["price"], 1.0)
    price_diff = abs(a["price"] - b["price"]) / max_price
    score += 0.10 * max(0.0, 1.0 - price_diff)
    return min(1.0, score)


def build_user_vector(user: dict) -> Dict[str, float]:
    vec: Dict[str, float] = {}
    for pid in user.get("likes", []):
        vec[pid] = vec.get(pid, 0.0) + 1.0
    for pid in user.get("wishlist", []):
        vec[pid] = vec.get(pid, 0.0) + 0.75
    for pid, rating in user.get("ratings", {}).items():
        vec[pid] = vec.get(pid, 0.0) + (rating - 2.5) * 0.5
    for entry in user.get("browsingHistory", []):
        pid = entry["productId"]
        vec[pid] = vec.get(pid, 0.0) + min(0.6, entry.get("viewCount", 1) * 0.2)
    return vec


def cosine_similarity(a: Dict[str, float], b: Dict[str, float]) -> float:
    dot = sum(val * b.get(k, 0.0) for k, val in a.items())
    norm_a = math.sqrt(sum(v * v for v in a.values()))
    norm_b = math.sqrt(sum(v * v for v in b.values()))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)


def generate_hybrid_recommendations(
    user: dict,
    catalog: List[dict],
    all_users: List[dict],
    top_n: int = 5,
) -> List[dict]:
    product_map = {p["id"]: p for p in catalog}
    positive_anchors = list(
        set(user.get("likes", []))
        | set(user.get("wishlist", []))
        | {pid for pid, r in user.get("ratings", {}).items() if r >= 4}
        | {b["productId"] for b in user.get("browsingHistory", [])}
    )

    interaction_count = (
        len(user.get("likes", []))
        + len(user.get("ratings", {}))
        + len(user.get("wishlist", []))
        + len(user.get("browsingHistory", []))
    )
    is_cold_start = interaction_count < 3
    weights = (
        {"content": 0.45, "collaborative": 0.15, "popularity": 0.40}
        if is_cold_start
        else {"content": 0.42, "collaborative": 0.38, "popularity": 0.20}
    )

    user_vec = build_user_vector(user)
    neighbors = []
    for other in all_users:
        if other["id"] == user["id"]:
            continue
        other_vec = build_user_vector(other)
        sim = cosine_similarity(user_vec, other_vec)
        if sim > 0.05:
            neighbors.append((sim, other_vec))
    neighbors.sort(key=lambda x: x[0], reverse=True)
    neighbors = neighbors[:8]

    interacted = set(user.get("likes", [])) | set(user.get("wishlist", []))
    interests = set(user.get("interests", []))
    discover_diversity = user.get("preferences", {}).get("discoverDiversity", True)

    candidates = []
    for product in catalog:
        if product["id"] in interacted:
            continue

        interest_match = 0.55 if product["category"] in interests else 0.12
        max_sim = 0.0
        best_anchor: Optional[dict] = None
        for aid in positive_anchors:
            anchor = product_map.get(aid)
            if not anchor:
                continue
            sim = compute_content_similarity(product, anchor)
            if sim > max_sim:
                max_sim = sim
                best_anchor = anchor

        content_score = min(
            1.0,
            (0.40 * interest_match + 0.60 * max_sim)
            if positive_anchors
            else interest_match,
        )

        collab_num, collab_den, supporters = 0.0, 0.0, 0
        for sim, n_vec in neighbors:
            sig = n_vec.get(product["id"], 0.0)
            if sig > 0:
                collab_num += sim * min(1.2, sig)
                collab_den += sim
                supporters += 1
        collab_score = min(1.0, collab_num / collab_den) if collab_den > 0 else 0.0

        pop_norm = product.get("popularityScore", 50) / 100.0
        rating_norm = (product.get("rating", 4.5) - 3.5) / 1.5
        popularity_score = min(1.0, max(0.0, 0.7 * pop_norm + 0.3 * rating_norm))

        final_score = (
            weights["content"] * content_score
            + weights["collaborative"] * collab_score
            + weights["popularity"] * popularity_score
        )
        candidates.append(
            {
                "product": product,
                "score": final_score,
                "content_score": content_score,
                "collab_score": collab_score,
                "popularity_score": popularity_score,
                "best_anchor": best_anchor,
                "supporters": supporters,
            }
        )

    candidates.sort(key=lambda c: c["score"], reverse=True)

    selected = []
    cat_counts: Dict[str, int] = {}
    pool = list(candidates)
    while len(selected) < top_n and pool:
        best_idx = 0
        best_adj = -1e9
        for i in range(min(len(pool), 25)):
            cand = pool[i]
            cnt = cat_counts.get(cand["product"]["category"], 0)
            penalty = cnt * (0.22 if discover_diversity else 0.05)
            adj = cand["score"] - penalty
            if adj > best_adj:
                best_adj = adj
                best_idx = i
        chosen = pool.pop(best_idx)
        selected.append(chosen)
        cat = chosen["product"]["category"]
        cat_counts[cat] = cat_counts.get(cat, 0) + 1

    results = []
    for idx, item in enumerate(selected, start=1):
        p = item["product"]
        if item["supporters"] > 0 and item["collab_score"] >= item["content_score"]:
            reason = f"Liked by {item['supporters']} anonymous shoppers with similar taste in {p['category']}"
        elif item["best_anchor"]:
            reason = f"Similar to \"{item['best_anchor']['name'][:34]}\" that you interacted with"
        elif p["category"] in interests:
            reason = f"Matches your {p['category']} interest with a {p['rating']}★ rating"
        else:
            reason = f"Trending in {p['category']} for category diversity"

        results.append(
            {
                "product_id": p["id"],
                "rank": idx,
                "score": round(item["score"], 4),
                "breakdown": {
                    "content": round(item["content_score"], 3),
                    "collaborative": round(item["collab_score"], 3),
                    "popularity": round(item["popularity_score"], 3),
                },
                "reason": reason,
            }
        )
    return results
