import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const OnboardingBanner: React.FC = () => {
  const { currentUser } = useStore();

  if (currentUser.onboarded && currentUser.interests.length >= 3) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0 text-amber-300" />
          <span>
            <strong>Solve Cold Start:</strong> Select at least 3 interests so SmartRecom
            can personalize your Top 5 feed immediately.
          </span>
        </div>
        <Link
          to="/onboarding"
          className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-blue-700 font-semibold text-xs hover:bg-blue-50 transition-colors shrink-0"
        >
          Pick 3+ Interests
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
