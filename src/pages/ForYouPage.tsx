import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Layers,
  Cpu,
  Heart,
  ShoppingCart,
  ThumbsUp,
  ArrowRight,
  Target,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ForYouPage: React.FC = () => {
  const {
    recommendations,
    currentUser,
    precisionMetrics,
    toggleLike,
    toggleWishlist,
    addToCart,
  } = useStore();

  const uniqueCategories = new Set(recommendations.map((r) => r.product.category)).size;
  const interactionCount =
    currentUser.likes.length +
    Object.keys(currentUser.ratings).length +
    currentUser.wishlist.length +
    currentUser.browsingHistory.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Explainable Hybrid AI • Top 5 Personalized Picks
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
              Curated For You
            </h1>
            <p className="text-blue-100 text-sm sm:text-base">
              Combining Content-Based Filtering, User-User Collaborative Filtering,
              Popularity fallback, and Category Diversity re-ranking across{' '}
              <strong>{interactionCount}</strong> live signals from your anonymous
              session.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3.5 text-center">
              <Target className="w-4 h-4 mx-auto mb-1 text-amber-300" />
              <p className="font-display font-bold text-xl">
                {(precisionMetrics.overallPrecisionAt5 * 100).toFixed(0)}%
              </p>
              <p className="text-[11px] text-blue-100">Precision@5</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3.5 text-center">
              <Layers className="w-4 h-4 mx-auto mb-1 text-emerald-300" />
              <p className="font-display font-bold text-xl">{uniqueCategories}/5</p>
              <p className="text-[11px] text-blue-100">Categories</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3.5 text-center">
              <Cpu className="w-4 h-4 mx-auto mb-1 text-purple-200" />
              <p className="font-display font-bold text-xl">
                {interactionCount < 3 ? 'Cold' : 'Active'}
              </p>
              <p className="text-[11px] text-blue-100">Mode</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top 5 Ranked Cards */}
      <div className="space-y-5">
        {recommendations.map((rec) => {
          const { product, breakdown, reason, score, rank, primarySignal } = rec;
          const isLiked = currentUser.likes.includes(product.id);
          const isWishlisted = currentUser.wishlist.includes(product.id);

          return (
            <div
              key={product.id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-card hover:shadow-card-hover transition-all p-5 sm:p-6 flex flex-col md:flex-row gap-6 items-stretch"
            >
              {/* Rank + Image */}
              <div className="relative md:w-64 shrink-0 rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3] md:aspect-auto">
                <Link to={`/product/${product.id}`} className="block w-full h-full">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold gradient-bg text-white shadow">
                  #{rank} Pick • {(score * 100).toFixed(0)}% Match
                </span>
              </div>

              {/* Details & Explanation */}
              <div className="flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                      {product.category}
                    </span>
                    <span className="text-xs font-semibold text-purple-600">
                      {product.brand}
                    </span>
                    <span className="text-xs text-slate-500">
                      ★ {product.rating} ({product.reviewCount.toLocaleString()})
                    </span>
                  </div>

                  <Link
                    to={`/product/${product.id}`}
                    className="font-display font-bold text-xl text-slate-900 hover:text-blue-600 transition-colors"
                  >
                    {product.name}
                  </Link>

                  <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">
                    {product.description}
                  </p>

                  {/* Explanation Box */}
                  <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                        Why SmartRecom picked this ({primarySignal} signal)
                      </p>
                      <p className="text-sm text-slate-700 mt-0.5">{reason}</p>
                    </div>
                  </div>
                </div>

                {/* Score Breakdown Bars */}
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Content</span>
                      <span>{(breakdown.content * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${Math.round(breakdown.content * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Collaborative</span>
                      <span>{(breakdown.collaborative * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-purple-600 rounded-full"
                        style={{
                          width: `${Math.round(breakdown.collaborative * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Popularity</span>
                      <span>{(breakdown.popularity * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{
                          width: `${Math.round(breakdown.popularity * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="md:w-48 shrink-0 flex md:flex-col justify-between items-center md:items-end border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 gap-3">
                <div className="text-left md:text-right">
                  <p className="font-display font-extrabold text-2xl text-slate-900">
                    ${product.price.toFixed(2)}
                  </p>
                  {product.originalPrice && (
                    <p className="text-xs text-slate-400 line-through">
                      ${product.originalPrice.toFixed(2)}
                    </p>
                  )}
                </div>

                <div className="flex md:flex-col gap-2 w-auto md:w-full">
                  <button
                    type="button"
                    onClick={() => addToCart(product.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white gradient-bg shadow-sm hover:opacity-95"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLike(product.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold border ${
                        isLiked
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold border ${
                        isWishlisted
                          ? 'bg-rose-500 text-white border-rose-500'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-5">
        <p className="text-sm text-slate-600">
          Want to tune your recommendations? Update your interests or like more
          products in Explore.
        </p>
        <div className="flex gap-3">
          <Link
            to="/onboarding"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            Edit Interests
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white gradient-bg"
          >
            Explore More <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
