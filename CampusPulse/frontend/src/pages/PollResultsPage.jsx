import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from 'recharts';
import { ArrowLeft, Award, BarChart3, Lock, Users, Percent, Vote } from 'lucide-react';
import { pollApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CategoryBadge, CHART_COLORS, StatCard, StatusBadge } from '../components/UI';

export default function PollResultsPage() {
  const { pollId } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [pollList, setPollList] = useState([]);
  const [selectedId, setSelectedId] = useState(pollId || '');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hiddenError, setHiddenError] = useState('');
  const [error, setError] = useState('');

  const baseResultsRoute = isAdmin ? '/admin/results' : '/student/results';

  useEffect(() => {
    setSelectedId(pollId || '');
  }, [pollId]);

  // Load poll selector list
  useEffect(() => {
    pollApi
      .list({ sort: 'popular' })
      .then((list) => {
        const arr = Array.isArray(list) ? list : [];
        setPollList(arr);
        if (!pollId && arr.length > 0) {
          const firstViewable = arr.find((p) => p.allowLiveResults || p.effectiveStatus === 'CLOSED') || arr[0];
          navigate(`${baseResultsRoute}/${firstViewable.pollId}`, { replace: true });
        } else if (!pollId && arr.length === 0) {
          setLoading(false);
        }
      })
      .catch(() => {
        setLoading(false);
      });
  }, [pollId, baseResultsRoute, navigate]);

  // Fetch selected poll results from MySQL
  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoading(true);
    setError('');
    setHiddenError('');
    setResults(null);

    pollApi
      .getResults(selectedId)
      .then((data) => {
        if (active) setResults(data);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 403) {
          setHiddenError(err.message);
        } else {
          setError(err.message || 'Unable to load poll results.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedId]);

  const poll = results?.poll;
  const chartData = (poll?.options || []).map((opt, idx) => ({
    name: opt.optionText,
    votes: opt.voteCount,
    percentage: opt.percentage,
    fill: CHART_COLORS[idx % CHART_COLORS.length],
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">
            Poll Results &amp; Breakdown
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Live vote distributions calculated directly from verified MySQL records.
          </p>
        </div>

        {pollList.length > 0 && (
          <div className="min-w-[260px]">
            <select
              value={selectedId}
              onChange={(e) => navigate(`${baseResultsRoute}/${e.target.value}`)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-[#172033] focus:outline-none focus:border-[#4F46E5]"
            >
              {pollList.map((p) => (
                <option key={p.pollId} value={p.pollId}>
                  {p.title} ({p.totalVotes} votes)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <div className="w-9 h-9 rounded-full border-4 border-indigo-100 border-t-[#4F46E5] animate-spin mx-auto" />
          <p className="text-sm text-[#64748B] mt-3">Calculating poll analytics...</p>
        </div>
      ) : hiddenError ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-xl mx-auto shadow-card">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-extrabold text-[#172033]">Results Hidden Until Poll Closes</h2>
          <p className="text-sm text-[#64748B] mt-2 leading-relaxed">{hiddenError}</p>
          <Link
            to={`/student/polls/${selectedId}`}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA]"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Poll
          </Link>
        </div>
      ) : error ? (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      ) : !poll ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-[#64748B]">
          No polls available to display results.
        </div>
      ) : (
        <>
          {/* Poll Header Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <CategoryBadge category={poll.category} />
                <StatusBadge status={poll.effectiveStatus} />
              </div>
              <Link
                to={isAdmin ? '/admin/polls' : `/student/polls/${poll.pollId}`}
                className="text-xs font-semibold text-[#4F46E5] hover:underline"
              >
                {isAdmin ? 'Manage Polls →' : 'Open Poll Ballot →'}
              </Link>
            </div>
            <h2 className="text-xl font-extrabold text-[#172033]">{poll.title}</h2>
            <p className="text-sm text-[#64748B] mt-1">{poll.description}</p>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Votes"
              value={results.totalVotes}
              subtitle="Verified ballots cast"
              icon={Vote}
              tone="indigo"
            />
            <StatCard
              title="Participation Rate"
              value={`${results.participationRate}%`}
              subtitle={`Out of ${results.totalEligibleStudents} active students`}
              icon={Percent}
              tone="sky"
            />
            <StatCard
              title="Leading Option"
              value={
                results.winningOption
                  ? results.isTie
                    ? 'Tie'
                    : results.winningOption.optionText
                  : 'No votes yet'
              }
              subtitle={
                results.winningOption
                  ? `${results.winningOption.voteCount} votes (${results.winningOption.percentage}%)`
                  : 'Awaiting first ballot'
              }
              icon={Award}
              tone="emerald"
            />
            <StatCard
              title="Departments Voted"
              value={(results.departmentBreakdown || []).length}
              subtitle="Distinct campus departments"
              icon={Users}
              tone="violet"
            />
          </div>

          {/* Option Progress List + Bar Chart */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
              <h3 className="text-base font-bold text-[#172033] mb-4">Option Distribution</h3>
              <div className="space-y-4">
                {poll.options.map((opt, idx) => {
                  const isWinner =
                    results.winningOption &&
                    opt.voteCount > 0 &&
                    opt.voteCount === results.winningOption.voteCount;
                  return (
                    <div key={opt.optionId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-[#172033] flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                          />
                          {opt.optionText}
                          {isWinner && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                              Leading
                            </span>
                          )}
                        </span>
                        <span className="font-bold text-[#172033] shrink-0">
                          {opt.voteCount} ({opt.percentage}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${opt.percentage}%`,
                            backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bar Chart */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-[#4F46E5]" />
                <h3 className="text-base font-bold text-[#172033]">Votes per Option (Bar Chart)</h3>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 10px 25px -5px rgba(15,23,42,0.08)',
                      }}
                    />
                    <Bar dataKey="votes" radius={[8, 8, 0, 0]} animationDuration={700}>
                      {chartData.map((entry, idx) => (
                        <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Pie & Donut Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
              <h3 className="text-base font-bold text-[#172033] mb-4">Share Distribution (Pie Chart)</h3>
              <div className="h-72 w-full">
                {results.totalVotes > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="votes"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        animationDuration={750}
                        label={({ percentage }) => `${percentage}%`}
                      >
                        {chartData.map((entry, idx) => (
                          <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-[#64748B]">
                    No votes recorded yet for this poll.
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
              <h3 className="text-base font-bold text-[#172033] mb-4">
                Vote Breakdown (Donut &amp; Department Turnout)
              </h3>
              <div className="h-72 w-full">
                {results.totalVotes > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="votes"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={95}
                        paddingAngle={3}
                        animationDuration={750}
                      >
                        {chartData.map((entry, idx) => (
                          <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-[#64748B]">
                    No votes recorded yet for this poll.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
