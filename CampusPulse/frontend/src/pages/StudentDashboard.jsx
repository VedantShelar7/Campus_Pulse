import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Vote,
  CheckCircle2,
  Flame,
  Percent,
  ArrowRight,
  Clock,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { pollApi } from '../services/api';
import PollCard from '../components/PollCard';
import { CategoryBadge, SkeletonCard, StatCard, StatusBadge, formatDate } from '../components/UI';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    pollApi
      .getDashboard()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = dashboard?.stats || {
    totalAvailablePolls: 0,
    pollsParticipated: 0,
    activePolls: 0,
    participationPercentage: 0,
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#0EA5E9] p-6 sm:p-8 text-white shadow-elevated">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-xs mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {user?.department} • {user?.yearOfStudy}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.fullName}!
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-indigo-100 max-w-xl">
              Make your voice count. Participate in the latest campus polls.
            </p>
          </div>
          <Link
            to="/student/polls"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#4F46E5] hover:bg-indigo-50 text-sm font-bold shadow-sm transition-colors shrink-0"
          >
            Explore All Polls
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Available Polls"
          value={loading ? '—' : stats.totalAvailablePolls}
          subtitle="All open & closed campus polls"
          icon={Vote}
          tone="indigo"
        />
        <StatCard
          title="Polls Participated"
          value={loading ? '—' : stats.pollsParticipated}
          subtitle="Your verified votes cast"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Active Polls"
          value={loading ? '—' : stats.activePolls}
          subtitle="Currently accepting votes"
          icon={Flame}
          tone="sky"
        />
        <StatCard
          title="Participation Rate"
          value={loading ? '—' : `${stats.participationPercentage}%`}
          subtitle="Share of available polls"
          icon={Percent}
          tone="violet"
        />
      </div>

      {/* Featured Active Polls */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#172033]">Featured Active Polls</h2>
            <p className="text-xs text-[#64748B]">Live campus decisions currently open for voting</p>
          </div>
          <Link
            to="/student/polls?status=ACTIVE"
            className="text-sm font-semibold text-[#4F46E5] hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : dashboard?.featuredPolls?.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {dashboard.featuredPolls.map((poll) => (
              <PollCard key={poll.pollId} poll={poll} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-[#64748B]">
            There are no active polls right now. Check back soon!
          </div>
        )}
      </section>

      {/* Bottom 3-Column Insights: Trending, Recently Added, Recent Voting Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Trending Polls */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#0EA5E9] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Trending Campus Polls</h3>
              <p className="text-xs text-[#64748B]">Highest student turnout</p>
            </div>
          </div>
          <div className="space-y-3">
            {(dashboard?.trendingPolls || []).map((p) => (
              <Link
                key={p.pollId}
                to={`/student/polls/${p.pollId}`}
                className="block p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <CategoryBadge category={p.category} />
                  <span className="text-xs font-bold text-[#4F46E5]">{p.totalVotes} votes</span>
                </div>
                <p className="text-sm font-semibold text-[#172033] line-clamp-1">{p.title}</p>
              </Link>
            ))}
            {!loading && (!dashboard?.trendingPolls || dashboard.trendingPolls.length === 0) && (
              <p className="text-xs text-[#64748B] py-4 text-center">No polls available yet.</p>
            )}
          </div>
        </section>

        {/* Recently Added Polls */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Recently Added Polls</h3>
              <p className="text-xs text-[#64748B]">Latest topics published</p>
            </div>
          </div>
          <div className="space-y-3">
            {(dashboard?.recentPolls || []).map((p) => (
              <Link
                key={p.pollId}
                to={`/student/polls/${p.pollId}`}
                className="block p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <StatusBadge status={p.effectiveStatus} />
                  <span className="text-[11px] text-[#64748B]">{formatDate(p.createdAt)}</span>
                </div>
                <p className="text-sm font-semibold text-[#172033] line-clamp-1">{p.title}</p>
              </Link>
            ))}
            {!loading && (!dashboard?.recentPolls || dashboard.recentPolls.length === 0) && (
              <p className="text-xs text-[#64748B] py-4 text-center">No recent polls found.</p>
            )}
          </div>
        </section>

        {/* Your Recent Voting Activity */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#172033]">Your Recent Activity</h3>
                <p className="text-xs text-[#64748B]">Latest ballots submitted</p>
              </div>
            </div>
            <Link to="/student/history" className="text-xs font-semibold text-[#4F46E5] hover:underline">
              History
            </Link>
          </div>
          <div className="space-y-3">
            {(dashboard?.recentActivity || []).map((act) => (
              <Link
                key={act.voteId}
                to={`/student/polls/${act.pollId}`}
                className="block p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-slate-50 transition-colors"
              >
                <p className="text-sm font-semibold text-[#172033] line-clamp-1">{act.pollTitle}</p>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-[#4F46E5] font-medium truncate max-w-[60%]">
                    Voted: {act.optionText}
                  </span>
                  <span className="text-[#64748B] shrink-0">{formatDate(act.votedAt)}</span>
                </div>
              </Link>
            ))}
            {!loading && (!dashboard?.recentActivity || dashboard.recentActivity.length === 0) && (
              <div className="py-6 text-center">
                <p className="text-xs text-[#64748B]">You haven&apos;t voted in any polls yet.</p>
                <Link
                  to="/student/polls"
                  className="mt-2 inline-block text-xs font-semibold text-[#4F46E5] hover:underline"
                >
                  Cast your first vote →
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
