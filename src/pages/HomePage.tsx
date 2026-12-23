import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Layers,
  Cpu,
  Laptop,
  Shirt,
  BookOpen,
  Dumbbell,
  Sparkle,
  Gamepad2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ALL_CATEGORIES, Category } from '../types';
import { CATEGORY_METADATA } from '../data/syntheticUsers';
import { ProductCard } from '../components/ProductCard';

const CATEGORY_ICONS: Record<Category, React.FC<{ className?: string }>> = {
  Electronics: Laptop,
  Fashion: Shirt,
  Books: BookOpen,
  Sports: Dumbbell,
  Beauty: Sparkle,
  Gaming: Gamepad2,
};

export const HomePage: React.FC = () => {
  const { products, recommendations, currentUser } = useStore();
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  const trendingProducts = [...products]
    .sort((a, b) => b.popularityScore - a.popularityScore)
    .slice(0, 4);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(heroQuery.trim() ? `/explore?q=${encodeURIComponent(heroQuery.trim())}` : '/explore');
  };

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white pt-12 pb-10 sm:pt-16 sm:pb-14">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-purple-200/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-blue-200/30 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-blue-200/80 shadow-sm text-xs font-semibold text-blue-700">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              Hybrid AI Engine • Content + Collaborative + Diversity
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-slate-900 leading-[1.1]">
              Shopping Tailored to{' '}
              <span className="gradient-text">Your Exact Taste</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              RecoMart learns from your interests, likes, ratings, and browsing
              history—delivering explainable, diverse recommendations while keeping
              your identity 100% anonymous.
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="max-w-xl mx-auto flex items-center bg-white p-1.5 rounded-2xl border border-slate-200 shadow-card focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all"
            >
              <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search headphones, skincare, books, gaming..."
                className="flex-1 px-3 py-2.5 text-sm sm:text-base bg-transparent focus:outline-none text-slate-900"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white gradient-bg hover:opacity-95 transition-opacity shrink-0"
              >
                Search
              </button>
            </form>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to="/for-you"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white gradient-bg shadow-sm hover:opacity-95 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                View My Top 5 For You
              </Link>
              <Link
                to={currentUser.onboarded ? '/explore' : '/onboarding'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-all"
              >
                {currentUser.onboarded ? 'Explore 48 Products' : 'Personalize Interests'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Trust / Limitation Solvers Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-left">
              {[
                { icon: Sparkles, title: 'Cold Start Solved', sub: '3-interest onboarding' },
                { icon: Cpu, title: 'Sparse Ratings', sub: 'Content + Collab hybrid' },
                { icon: Layers, title: 'Category Diversity', sub: 'Zero repetitive feeds' },
                { icon: ShieldCheck, title: 'Anonymous UUID', sub: 'Zero PII collected' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white/80 border border-slate-200/70 rounded-xl p-3 flex items-start gap-2.5"
                >
                  <item.icon className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                    <p className="text-[11px] text-slate-500">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
              Popular Categories
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Curated collections across 6 lifestyle & tech verticals
            </p>
          </div>
          <Link
            to="/explore"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            Browse all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {ALL_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat];
            const meta = CATEGORY_METADATA[cat];
            const isSelected = currentUser.interests.includes(cat);
            return (
              <Link
                key={cat}
                to={`/explore?category=${encodeURIComponent(cat)}`}
                className={`group rounded-2xl p-4 border transition-all duration-200 bg-gradient-to-br ${meta.bgGradient} ${
                  isSelected
                    ? 'border-blue-400 ring-2 ring-blue-500/15'
                    : 'border-slate-200/80 hover:border-blue-300 hover:-translate-y-0.5'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Icon className={`w-5 h-5 ${meta.color}`} />
                </div>
                <h3 className="font-display font-semibold text-slate-900 text-sm">
                  {cat}
                </h3>
                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                  {meta.tagline}
                </p>
                <span className="inline-block mt-2 text-[11px] font-semibold text-blue-600">
                  {meta.countLabel} →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Personalized Recommendations ("You May Also Like") */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              PERSONALIZED FOR YOU
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
              You May Also Like
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Live Top 4 picks from your hybrid AI profile — updates with every click
            </p>
          </div>
          <Link
            to="/for-you"
            className="text-sm font-semibold text-purple-600 hover:text-purple-700 inline-flex items-center gap-1"
          >
            See Top 5 + Explanations <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendations.slice(0, 4).map((rec) => (
            <ProductCard
              key={rec.product.id}
              product={rec.product}
              badgeText={`#${rec.rank} Match`}
              reasonText={rec.reason}
            />
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              COMMUNITY FAVORITES
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
              Trending Now
            </h2>
          </div>
          <Link
            to="/explore?sort=popular"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            View all trending <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};
