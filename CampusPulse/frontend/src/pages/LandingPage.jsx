import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
} from 'lucide-react';
import Logo from '../components/Logo';
import { CategoryBadge, StatusBadge, formatDate } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { pollApi } from '../services/api';

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    pollApi
      .getPublicOverview()
      .then((data) => setOverview(data))
      .catch(() => {});
  }, []);

  const summary = overview?.summary;
  const samplePolls = overview?.samplePolls || [];

  const dashboardPath = user?.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo to="/" showTagline />
          <div className="flex items-center gap-3">
            {user ? (
              <button
                onClick={() => navigate(dashboardPath)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-500/20"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#172033] hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-500/20"
                >
                  Student Sign Up
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/70 via-sky-50/30 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 relative">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-indigo-100 shadow-xs text-xs font-semibold text-[#4F46E5] mb-5">
                <Sparkles className="w-3.5 h-3.5" />
                Campus Governance & Student Polling Platform
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#172033] leading-[1.15]">
                Your Campus.{' '}
                <span className="bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#0EA5E9] bg-clip-text text-transparent">
                  Your Voice.
                </span>
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#64748B] max-w-2xl leading-relaxed">
                Campus Pulse empowers students and university administrators with transparent digital polls,
                verified one-person-one-vote ballots, and real-time participation analytics.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={user ? dashboardPath : '/register'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-sm shadow-indigo-500/25 transition-all"
                >
                  {user ? 'Open Dashboard' : 'Participate as a Student'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/30 text-[#172033] text-sm font-semibold transition-all"
                >
                  Sign In to Account
                </Link>
              </div>

              {/* Live Database Metrics */}
              <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card">
                  <p className="text-2xl font-extrabold text-[#4F46E5]">
                    {summary ? summary.activePolls : '—'}
                  </p>
                  <p className="text-xs font-medium text-[#64748B] mt-0.5">Active Polls</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card">
                  <p className="text-2xl font-extrabold text-[#0EA5E9]">
                    {summary ? summary.totalVotes : '—'}
                  </p>
                  <p className="text-xs font-medium text-[#64748B] mt-0.5">Verified Votes</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card">
                  <p className="text-2xl font-extrabold text-[#172033]">
                    {summary ? summary.totalStudents : '—'}
                  </p>
                  <p className="text-xs font-medium text-[#64748B] mt-0.5">Students</p>
                </div>
              </div>
            </div>

            {/* Right Visual Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-elevated">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    Live Campus Polls
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Real-time MySQL
                  </span>
                </div>

                <div className="space-y-3">
                  {samplePolls.length > 0 ? (
                    samplePolls.map((poll) => (
                      <div
                        key={poll.pollId}
                        className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-indigo-200 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <CategoryBadge category={poll.category} />
                          <StatusBadge status={poll.effectiveStatus} />
                        </div>
                        <h3 className="text-sm font-bold text-[#172033] line-clamp-1">{poll.title}</h3>
                        <div className="mt-2 flex items-center justify-between text-xs text-[#64748B]">
                          <span>{poll.totalVotes} votes recorded</span>
                          <span>Closes {formatDate(poll.endDate)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-sm text-[#64748B]">
                      Sign in to explore active campus polls and cast your vote.
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#4F46E5]" />
                    Duplicate-vote protected
                  </span>
                  <Link to="/login" className="font-semibold text-[#4F46E5] hover:underline">
                    Vote now →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center mb-4">
              <Vote className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#172033]">Fair & Verified Ballots</h3>
            <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
              Transactional JDBC vote recording paired with database uniqueness constraints guarantees one vote
              per student per poll.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-[#0EA5E9] flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#172033]">Interactive Result Analytics</h3>
            <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
              Explore bar, pie, and donut visualizations plus department-level engagement trends computed
              directly from live MySQL records.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
            <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#172033]">Role-Based Governance</h3>
            <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
              Dedicated student and administrator portals with BCrypt security, live-results visibility
              controls, and student roster oversight.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F46E5]" />
            <span>Campus Pulse — Opinion Poll Management System</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Built with React, Java Servlets & MySQL
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
