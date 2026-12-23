import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Check,
  Laptop,
  Shirt,
  BookOpen,
  Dumbbell,
  Sparkle,
  Gamepad2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { ALL_CATEGORIES, Category, UserPreferences } from '../types';
import { CATEGORY_METADATA } from '../data/syntheticUsers';
import { useStore } from '../context/StoreContext';

const ICONS: Record<Category, React.FC<{ className?: string }>> = {
  Electronics: Laptop,
  Fashion: Shirt,
  Books: BookOpen,
  Sports: Dumbbell,
  Beauty: Sparkle,
  Gaming: Gamepad2,
};

export const OnboardingPage: React.FC = () => {
  const { currentUser, completeOnboarding } = useStore();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<Category[]>(
    currentUser.interests.length > 0 ? currentUser.interests : []
  );
  const [priceSensitivity, setPriceSensitivity] = useState<
    UserPreferences['priceSensitivity']
  >(currentUser.preferences.priceSensitivity);
  const [discoverDiversity, setDiscoverDiversity] = useState<boolean>(
    currentUser.preferences.discoverDiversity
  );

  const toggleCategory = (cat: Category) => {
    setSelected((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const canSubmit = selected.length >= 3;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    await completeOnboarding(selected, { priceSensitivity, discoverDiversity });
    navigate('/for-you');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
      <div className="text-center space-y-3 mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200">
          <Sparkles className="w-3.5 h-3.5" />
          Cold-Start Personalization
        </div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
          What are you into?
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto text-sm sm:text-base">
          Select <strong>at least 3 interests</strong> to initialize your hybrid
          recommendation profile. No account or personal data required—you are
          identified by an anonymous UUID.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_CATEGORIES.map((cat) => {
            const Icon = ICONS[cat];
            const meta = CATEGORY_METADATA[cat];
            const isSelected = selected.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`relative text-left p-5 rounded-2xl border-2 transition-all duration-200 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/60 shadow-card'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      isSelected ? 'gradient-bg text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                      isSelected
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </div>
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 mt-4">
                  {cat}
                </h3>
                <p className="text-xs text-slate-600 mt-1">{meta.tagline}</p>
              </button>
            );
          })}
        </div>

        {/* Shopping Preferences */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-5">
          <h2 className="font-display font-bold text-lg text-slate-900">
            Shopping Preferences
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Price Tier Preference
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['budget', 'balanced', 'premium'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setPriceSensitivity(tier)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition-all ${
                      priceSensitivity === tier
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Category Diversity Boost
                </p>
                <p className="text-xs text-slate-500">
                  Mix products across categories to avoid repetitive feeds
                </p>
              </div>
              <input
                type="checkbox"
                checked={discoverDiversity}
                onChange={(e) => setDiscoverDiversity(e.target.checked)}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>
              Anonymous ID: <code className="font-mono text-slate-700">{currentUser.id}</code>
            </span>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all ${
              canSubmit
                ? 'gradient-bg text-white shadow-md hover:opacity-95'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            {canSubmit
              ? `Generate My Top 5 Recommendations (${selected.length} selected)`
              : `Select ${3 - selected.length} more interest${
                  3 - selected.length > 1 ? 's' : ''
                }`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
