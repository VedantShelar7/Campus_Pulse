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
} from 'recharts';
import {
  Users,
  ListChecks,
  Flame,
  CheckCircle2,
  Vote,
  PlusCircle,
  ArrowRight,
  BarChart3,
} from 'lucide-react';
import { adminApi } from '../services/api';
import { CategoryBadge, StatCard, StatusBadge, formatDate } from '../components/UI';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminApi
      .getDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load admin dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = data?.summary || {
    totalStudents: 0,
    totalPolls: 0,
    activePolls: 0,
    completedPolls: 0,
    totalVotes: 0,
    engagementRate: 0,
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172033] tracking-tight">
            Administrator Overview
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Monitor campus participation, manage polls, and track real-time voting insights.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/analytics"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-[#172033] hover:bg-slate-50"
          >
            <BarChart3 className="w-4 h-4 text-[#4F46E5]" />
            Full Analytics
          </Link>
          <Link
            to="/admin/create-poll"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#6366F1] hover:from-[#4338CA] hover:to-[#4F46E5] text-white text-sm font-semibold shadow-sm shadow-indigo-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            Create Poll
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {/* 5 Required KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Registered Students"
          value={loading ? '—' : summary.totalStudents}
          subtitle={`${summary.engagementRate}% voted at least once`}
          icon={Users}
          tone="indigo"
        />
        <StatCard
          title="Total Polls"
          value={loading ? '—' : summary.totalPolls}
          subtitle="Published & archived"
          icon={ListChecks}
          tone="violet"
        />
        <StatCard
          title="Active Polls"
          value={loading ? '—' : summary.activePolls}
          subtitle="Currently open"
          icon={Flame}
          tone="sky"
        />
        <StatCard
          title="Completed Polls"
          value={loading ? '—' : summary.completedPolls}
          subtitle="Closed & finalized"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Total Votes"
          value={loading ? '—' : summary.totalVotes}
          subtitle="Ballots stored in MySQL"
          icon={Vote}
          tone="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <h3 className="text-base font-bold text-[#172033] mb-1">Most Popular Polls</h3>
          <p className="text-xs text-[#64748B] mb-4">Top polls ranked by total votes received</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(data?.popularPolls || []).slice(0, 5).map((p) => ({
                  name: p.title.length > 22 ? `${p.title.slice(0, 22)}…` : p.title,
                  votes: p.votes,
                }))}
                margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="votes" fill="#4F46E5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <h3 className="text-base font-bold text-[#172033] mb-1">Voting Activity Trend</h3>
          <p className="text-xs text-[#64748B] mb-4">Daily ballots submitted across campus</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.votingTrends || []} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <defs>
                  <linearGradient id="voteAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="votes"
                  stroke="#0EA5E9"
                  strokeWidth={2.5}
                  fill="url(#voteAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Polls Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#172033]">Recent Campus Polls</h3>
            <p className="text-xs text-[#64748B]">Latest polls created and their live status</p>
          </div>
          <Link
            to="/admin/polls"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#4F46E5] hover:underline"
          >
            Manage All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-6">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Votes</th>
                <th className="py-3 px-4">Closing Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Results</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {(data?.recentPolls || []).map((poll) => (
                <tr key={poll.pollId} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-6 font-semibold text-[#172033]">{poll.title}</td>
                  <td className="py-3.5 px-4">
                    <CategoryBadge category={poll.category} />
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#172033]">{poll.totalVotes}</td>
                  <td className="py-3.5 px-4 text-xs text-[#64748B]">{formatDate(poll.endDate)}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={poll.effectiveStatus} />
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <Link
                      to={`/admin/results/${poll.pollId}`}
                      className="text-xs font-semibold text-[#4F46E5] hover:underline"
                    >
                      View Results
                    </Link>
                  </td>
                </tr>
              ))}
              {!loading && (!data?.recentPolls || data.recentPolls.length === 0) && (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-sm text-[#64748B]">
                    No polls created yet. Click &ldquo;Create Poll&rdquo; to publish your first poll.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
