import React, { useMemo } from 'react';
import {
  Users,
  Package,
  Target,
  Activity,
  Layers,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { ALL_CATEGORIES } from '../types';

const CHART_COLORS = [
  '#2563eb',
  '#7c3aed',
  '#4f46e5',
  '#0ea5e9',
  '#9333ea',
  '#10b981',
];

export const AdminDashboardPage: React.FC = () => {
  const { products, allUsers, precisionMetrics, recommendations } = useStore();

  const totalInteractions = useMemo(() => {
    return allUsers.reduce(
      (sum, u) =>
        sum +
        u.likes.length +
        Object.keys(u.ratings).length +
        u.wishlist.length +
        u.browsingHistory.length,
      0
    );
  }, [allUsers]);

  // Category interest & popularity distribution
  const categoryStats = useMemo(() => {
    return ALL_CATEGORIES.map((cat) => {
      const catProducts = products.filter((p) => p.category === cat);
      const interestedUsers = allUsers.filter((u) =>
        u.interests.includes(cat)
      ).length;
      const totalLikes = allUsers.reduce(
        (sum, u) =>
          sum +
          u.likes.filter((pid) => catProducts.some((p) => p.id === pid)).length,
        0
      );
      return {
        category: cat,
        interestedUsers,
        totalLikes,
        avgPopularity: Math.round(
          catProducts.reduce((s, p) => s + p.popularityScore, 0) /
            Math.max(1, catProducts.length)
        ),
      };
    });
  }, [products, allUsers]);

  // Precision@5 segment comparison
  const precisionComparison = [
    {
      segment: 'Overall Hybrid',
      precision: Number((precisionMetrics.overallPrecisionAt5 * 100).toFixed(1)),
    },
    {
      segment: 'Active Shoppers',
      precision: Number((precisionMetrics.activeUserPrecisionAt5 * 100).toFixed(1)),
    },
    {
      segment: 'Cold Start',
      precision: Number((precisionMetrics.coldStartPrecisionAt5 * 100).toFixed(1)),
    },
    {
      segment: 'Category Diversity',
      precision: Number((precisionMetrics.categoryDiversityScore * 100).toFixed(1)),
    },
  ];

  // Algorithm signal contribution across current Top 5 recommendations
  const signalMixData = useMemo(() => {
    const totals = recommendations.reduce(
      (acc, rec) => {
        acc.content += rec.breakdown.content;
        acc.collaborative += rec.breakdown.collaborative;
        acc.popularity += rec.breakdown.popularity;
        return acc;
      },
      { content: 0, collaborative: 0, popularity: 0 }
    );
    return [
      { name: 'Content-Based', value: Number(totals.content.toFixed(2)) },
      { name: 'Collaborative', value: Number(totals.collaborative.toFixed(2)) },
      { name: 'Popularity', value: Number(totals.popularity.toFixed(2)) },
    ];
  }, [recommendations]);

  const popularProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => b.popularityScore - a.popularityScore)
      .slice(0, 6);
  }, [products]);

  const recentUsers = useMemo(() => {
    return [...allUsers]
      .sort(
        (a, b) =>
          new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
      )
      .slice(0, 6);
  }, [allUsers]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-900">
            Admin & AI Evaluation Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time telemetry, Precision@5 accuracy, and anonymous user activity
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200">
          <Layers className="w-3.5 h-3.5" />
          Evaluated across {precisionMetrics.evaluatedUsersCount} anonymous users
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: 'Anonymous Users',
            value: allUsers.length,
            sub: 'UUID-protected profiles',
            icon: Users,
            color: 'bg-blue-50 text-blue-600',
          },
          {
            label: 'Catalog Products',
            value: products.length,
            sub: 'Across 6 categories',
            icon: Package,
            color: 'bg-purple-50 text-purple-600',
          },
          {
            label: 'Total Interactions',
            value: totalInteractions,
            sub: 'Likes, ratings, views, saves',
            icon: Activity,
            color: 'bg-indigo-50 text-indigo-600',
          },
          {
            label: 'Avg Precision@5',
            value: `${(precisionMetrics.overallPrecisionAt5 * 100).toFixed(1)}%`,
            sub: `Diversity: ${(precisionMetrics.categoryDiversityScore * 100).toFixed(0)}%`,
            icon: Target,
            color: 'bg-emerald-50 text-emerald-600',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card flex items-start justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {kpi.label}
              </p>
              <p className="font-display font-extrabold text-3xl text-slate-900 mt-1">
                {kpi.value}
              </p>
              <p className="text-xs text-slate-500 mt-1">{kpi.sub}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${kpi.color}`}>
              <kpi.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Engagement Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card">
          <h2 className="font-display font-bold text-lg text-slate-900 mb-1">
            Category Engagement & Interests
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Interested anonymous users vs total product likes per category
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="interestedUsers"
                  name="Interested Users"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="totalLikes"
                  name="Product Likes"
                  fill="#9333ea"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hybrid Signal Mix Pie Chart */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card">
          <h2 className="font-display font-bold text-lg text-slate-900 mb-1">
            Hybrid Signal Mix
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Contribution across your current Top 5 picks
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={signalMixData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {signalMixData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Precision@5 Performance Chart */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              Precision@5 & Diversity Evaluation (%)
            </h2>
            <p className="text-xs text-slate-500">
              Hold-out validation comparing Cold Start vs Active Shoppers
            </p>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={precisionComparison} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
              <YAxis dataKey="segment" type="category" width={130} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(val) => `${val}%`} />
              <Bar dataKey="precision" name="Score (%)" fill="#4f46e5" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tables Row: Popular Products & Recent Anonymous User Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h2 className="font-display font-bold text-lg text-slate-900">
              Top Popular Products
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {popularProducts.map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.category} • ★ {p.rating}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 shrink-0">
                  {p.popularityScore} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-purple-600" />
            <h2 className="font-display font-bold text-lg text-slate-900">
              Recent Anonymous User Activity
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {recentUsers.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-slate-800 truncate">
                    {u.id}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Interests:{' '}
                    {u.interests.length > 0 ? u.interests.join(', ') : 'Not onboarded'}
                  </p>
                </div>
                <div className="text-right shrink-0 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">
                    {u.likes.length}
                  </span>{' '}
                  likes •{' '}
                  <span className="font-semibold text-slate-900">
                    {u.browsingHistory.length}
                  </span>{' '}
                  views
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
