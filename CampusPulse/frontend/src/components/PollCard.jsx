import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Users, ArrowRight, BarChart3, Lock } from 'lucide-react';
import { CategoryBadge, StatusBadge, formatDate } from './UI';

export default function PollCard({ poll }) {
  const isClosed = poll.effectiveStatus === 'CLOSED';
  const canViewResults = poll.allowLiveResults || isClosed;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card hover:shadow-elevated hover:border-indigo-200/80 transition-all duration-200 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <CategoryBadge category={poll.category} />
          <div className="flex items-center gap-1.5">
            {poll.hasVoted && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-[#4F46E5] border border-indigo-100">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Voted
              </span>
            )}
            <StatusBadge status={poll.effectiveStatus} />
          </div>
        </div>

        <h3 className="text-base font-bold text-[#172033] group-hover:text-[#4F46E5] transition-colors line-clamp-2">
          {poll.title}
        </h3>
        <p className="mt-1.5 text-sm text-[#64748B] line-clamp-2 leading-relaxed">
          {poll.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs text-[#64748B] mb-4">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {poll.totalVotes} {poll.totalVotes === 1 ? 'vote' : 'votes'}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Closes {formatDate(poll.endDate)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/student/polls/${poll.pollId}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-500/15"
          >
            {poll.hasVoted || isClosed ? 'View Poll' : 'Vote Now'}
            <ArrowRight className="w-4 h-4" />
          </Link>

          {canViewResults ? (
            <Link
              to={`/student/results/${poll.pollId}`}
              title="View Poll Results"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-[#4F46E5] text-sm font-semibold transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Results</span>
            </Link>
          ) : (
            <span
              title="Live results are hidden until this poll closes"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-xs font-medium cursor-not-allowed"
            >
              <Lock className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
