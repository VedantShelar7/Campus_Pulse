import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, CheckCircle2, History, ArrowRight } from 'lucide-react';
import { voteApi } from '../services/api';
import { CategoryBadge, EmptyState, StatusBadge, formatDate } from '../components/UI';

export default function VotingHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    voteApi
      .getHistory()
      .then((data) => {
        if (active) setHistory(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load voting history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">My Voting History</h1>
          <p className="text-sm text-[#64748B] mt-1">
            A verified log of all campus polls you have participated in.
          </p>
        </div>
        <Link
          to="/student/polls"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold self-start"
        >
          Explore More Polls
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-3">
          <div className="h-10 bg-slate-100 rounded-xl" />
          <div className="h-10 bg-slate-100 rounded-xl" />
          <div className="h-10 bg-slate-100 rounded-xl" />
        </div>
      ) : history.length === 0 ? (
        <EmptyState
          icon={History}
          title="No votes recorded yet"
          description="Participate in active campus polls and your verified voting history will appear here."
          action={
            <Link
              to="/student/polls"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA]"
            >
              Browse Active Polls
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">Poll Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Your Selection</th>
                  <th className="py-3.5 px-4">Voted On</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {history.map((item) => {
                  const canViewResults = item.allowLiveResults || item.effectiveStatus === 'CLOSED';
                  return (
                    <tr key={item.voteId} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-5 font-semibold text-[#172033] max-w-xs">
                        <Link to={`/student/polls/${item.pollId}`} className="hover:text-[#4F46E5]">
                          {item.pollTitle}
                        </Link>
                      </td>
                      <td className="py-4 px-4">
                        <CategoryBadge category={item.category} />
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {item.optionText}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#64748B] whitespace-nowrap">
                        {formatDate(item.votedAt, true)}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={item.effectiveStatus} />
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/student/polls/${item.pollId}`}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Details
                          </Link>
                          {canViewResults && (
                            <Link
                              to={`/student/results/${item.pollId}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-[#4F46E5] text-xs font-semibold hover:bg-indigo-100"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                              Results
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
