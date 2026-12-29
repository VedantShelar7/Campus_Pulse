import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Activity, Building2, Flame, Percent, Vote } from 'lucide-react';
import { adminApi } from '../services/api';
import { CategoryBadge, CHART_COLORS, StatCard, StatusBadge } from '../components/UI';

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminApi
      .getAnalytics()
      .then((data) => {
        if (active) setAnalytics(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load campus analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = analytics?.summary || {};
  const departments = analytics?.departmentParticipation || [];
  const popularPolls = analytics?.popularPolls || [];
  const trends = analytics?.votingTrends || [];
  const categories = analytics?.categoryDistribution || [];
  const pollWiseResults = analytics?.pollWiseResults || [];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">
          Campus Polling Analytics
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Real-time aggregations computed directly from MySQL voting and student records.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Voting Activity"
          value={loading ? '—' : summary.totalVotes || 0}
          subtitle="Verified votes across all polls"
          icon={Vote}
          tone="indigo"
        />
        <StatCard
          title="Campus Engagement"
          value={loading ? '—' : `${summary.engagementRate || 0}%`}
          subtitle={`${summary.participatingStudents || 0} of ${summary.totalStudents || 0} students`}
          icon={Percent}
          tone="sky"
        />
        <StatCard
          title="Active Departments"
          value={loading ? '—' : departments.length}
          subtitle="Participating academic units"
          icon={Building2}
          tone="violet"
        />
        <StatCard
          title="Live Polls Running"
          value={loading ? '—' : summary.activePolls || 0}
          subtitle={`${summary.completedPolls || 0} completed polls`}
          icon={Flame}
          tone="emerald"
        />
      </div>

      {/* Participation Trends + Category Share */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-[#4F46E5]" />
            <h3 className="text-base font-bold text-[#172033]">Participation Trends (Daily Votes)</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="votes" stroke="#4F46E5" strokeWidth={2.5} fill="url(#trendGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <h3 className="text-base font-bold text-[#172033] mb-4">Votes by Category</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="voteCount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categories.map((entry, idx) => (
                    <Cell key={entry.category} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Department-Wise Participation & Most Popular Polls */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <h3 className="text-base font-bold text-[#172033] mb-1">Department-wise Participation</h3>
          <p className="text-xs text-[#64748B] mb-4">Total votes cast vs registered students per department</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departments} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="department" tick={{ fill: '#64748B', fontSize: 10 }} interval={0} angle={-15} textAnchor="end" />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar name="Total Votes" dataKey="totalVotes" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                <Bar name="Students" dataKey="studentCount" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <h3 className="text-base font-bold text-[#172033] mb-1">Most Popular Polls</h3>
          <p className="text-xs text-[#64748B] mb-4">Turnout ranking across campus</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={popularPolls.slice(0, 6).map((p) => ({
                  name: p.title.length > 28 ? `${p.title.slice(0, 28)}…` : p.title,
                  votes: p.votes,
                }))}
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={140} tick={{ fill: '#172033', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="votes" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Poll-Wise Results Summary Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-[#172033]">Poll-Wise Results Summary</h3>
          <p className="text-xs text-[#64748B]">Click any poll to inspect full breakdown charts</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-6">Poll Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Leading Option</th>
                <th className="py-3 px-4">Total Votes</th>
                <th className="py-3 px-6 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {pollWiseResults.map((p) => {
                const topOpt = [...(p.options || [])].sort((a, b) => b.voteCount - a.voteCount)[0];
                return (
                  <tr key={p.pollId} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-6 font-bold text-[#172033]">{p.title}</td>
                    <td className="py-3.5 px-4">
                      <CategoryBadge category={p.category} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={p.effectiveStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-[#4F46E5]">
                      {topOpt && topOpt.voteCount > 0
                        ? `${topOpt.optionText} (${topOpt.percentage}%)`
                        : 'No votes yet'}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#172033]">{p.totalVotes}</td>
                    <td className="py-3.5 px-6 text-right">
                      <Link
                        to={`/admin/results/${p.pollId}`}
                        className="text-xs font-semibold text-[#4F46E5] hover:underline"
                      >
                        Inspect Charts →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
