import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Copy,
  RefreshCw,
  Sparkles,
  Clock,
  ThumbsUp,
  Star,
} from 'lucide-react';
import { ALL_CATEGORIES, Category } from '../types';
import { useStore } from '../context/StoreContext';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    products,
    updateInterests,
    updatePreferences,
    resetAnonymousSession,
    notify,
  } = useStore();

  const toggleInterest = (cat: Category) => {
    const exists = currentUser.interests.includes(cat);
    const next = exists
      ? currentUser.interests.filter((c) => c !== cat)
      : [...currentUser.interests, cat];
    updateInterests(next);
  };

  const copyUuid = () => {
    navigator.clipboard?.writeText(currentUser.id);
    notify('Anonymous UUID copied to clipboard!', 'info');
  };

  const recentViews = currentUser.browsingHistory
    .slice(0, 6)
    .map((entry) => ({
      ...entry,
      product: products.find((p) => p.id === entry.productId),
    }))
    .filter((item) => item.product);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Privacy Identity Card */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-blue-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Privacy-First Anonymous Identity
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
              Anonymous Shopper Profile
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <code className="px-3 py-1.5 rounded-xl bg-black/30 border border-white/10 font-mono text-xs sm:text-sm text-blue-200">
                {currentUser.id}
              </code>
              <button
                type="button"
                onClick={copyUuid}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                title="Copy UUID"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAnonymousSession}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-colors self-start md:self-center"
          >
            <RefreshCw className="w-4 h-4" />
            New Anonymous Session (Test Cold Start)
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div>
            <p className="text-xs text-slate-400">Interests</p>
            <p className="font-display font-bold text-xl">
              {currentUser.interests.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Liked Products</p>
            <p className="font-display font-bold text-xl">
              {currentUser.likes.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Ratings Given</p>
            <p className="font-display font-bold text-xl">
              {Object.keys(currentUser.ratings).length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Products Viewed</p>
            <p className="font-display font-bold text-xl">
              {currentUser.browsingHistory.length}
            </p>
          </div>
        </div>
      </div>

      {/* Selected Interests & Shopping Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Selected Interests
            </h2>
            <span className="text-xs text-slate-500">Min 3 recommended</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => {
              const active = currentUser.interests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleInterest(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'gradient-bg text-white border-transparent shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {active ? `✓ ${cat}` : `+ ${cat}`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card space-y-4">
          <h2 className="font-display font-bold text-lg text-slate-900">
            Shopping Preferences
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Price Sensitivity
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['budget', 'balanced', 'premium'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => updatePreferences({ priceSensitivity: tier })}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border ${
                    currentUser.preferences.priceSensitivity === tier
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Category Diversity Boost
              </p>
              <p className="text-xs text-slate-500">
                Mix categories in Top 5 recommendations
              </p>
            </div>
            <input
              type="checkbox"
              checked={currentUser.preferences.discoverDiversity}
              onChange={(e) =>
                updatePreferences({ discoverDiversity: e.target.checked })
              }
              className="w-5 h-5 accent-blue-600"
            />
          </label>
        </div>
      </div>

      {/* Recent Browsing & Interaction History */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h2 className="font-display font-bold text-lg text-slate-900">
              Recent Browsing History
            </h2>
          </div>
          <Link
            to="/for-you"
            className="text-xs font-semibold text-purple-600 hover:underline inline-flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" /> See AI Impact
          </Link>
        </div>

        {recentViews.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            No products viewed yet. Click any product in Explore to build your
            browsing history!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentViews.map(({ product, viewCount }) => {
              if (!product) return null;
              const liked = currentUser.likes.includes(product.id);
              const rated = currentUser.ratings[product.id];
              return (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:border-blue-300 transition-colors"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {product.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                      <span>{viewCount}× viewed</span>
                      {liked && (
                        <span className="inline-flex items-center gap-0.5 text-blue-600 font-semibold">
                          <ThumbsUp className="w-3 h-3" /> Liked
                        </span>
                      )}
                      {rated && (
                        <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                          <Star className="w-3 h-3 fill-amber-400" /> {rated}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
