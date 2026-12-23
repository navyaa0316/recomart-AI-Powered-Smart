import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Cpu, Layers } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-50 border-t border-slate-200/80 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-slate-900">
                Smart<span className="gradient-text">Recom</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hybrid AI e-commerce recommendation system combining Content-Based,
              Collaborative Filtering, Popularity, and Category Diversity.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-sm text-slate-900 mb-3">Shop</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/" className="hover:text-blue-600">Home</Link></li>
              <li><Link to="/explore" className="hover:text-blue-600">Explore Catalog</Link></li>
              <li><Link to="/for-you" className="hover:text-blue-600">For You (Top 5 AI)</Link></li>
              <li><Link to="/wishlist" className="hover:text-blue-600">Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-blue-600">Shopping Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm text-slate-900 mb-3">Personalization</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/onboarding" className="hover:text-blue-600">Interest Onboarding</Link></li>
              <li><Link to="/profile" className="hover:text-blue-600">Anonymous UUID Profile</Link></li>
              <li><Link to="/admin" className="hover:text-blue-600">Admin & Precision@5</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-semibold text-sm text-slate-900 mb-3">AI Safeguards</h4>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Privacy-first Anonymous UUIDs</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Cpu className="w-4 h-4 text-purple-600 shrink-0" />
              <span>Cold-Start & Sparse-Rating Hybrid</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Category Diversity Re-ranking</span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 SmartRecom — AI Personalized Product Recommendation System.</p>
          <p>Built with React, TypeScript, Tailwind CSS, Supabase & FastAPI.</p>
        </div>
      </div>
    </footer>
  );
};
