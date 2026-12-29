import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { pollApi, voteApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { CategoryBadge, StatusBadge, formatDate } from '../components/UI';

export default function PollDetailPage() {
  const { pollId } = useParams();
  const { showToast } = useToast();

  const [poll, setPoll] = useState(null);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [justVoted, setJustVoted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setJustVoted(false);

    pollApi
      .getById(pollId)
      .then((data) => {
        if (active) {
          setPoll(data);
          setSelectedOptionId(data.userVotedOptionId || null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Poll not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pollId]);

  const handleSubmitVote = async (e) => {
    e.preventDefault();
    if (!selectedOptionId) {
      showToast('Please select an option before submitting your vote.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await voteApi.castVote(poll.pollId, selectedOptionId);
      setPoll(res.poll);
      setJustVoted(true);
      showToast('Your vote has been recorded in Campus Pulse!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not submit vote.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-4">
        <div className="h-5 w-32 bg-slate-200 rounded" />
        <div className="h-8 w-3/4 bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="space-y-3 pt-4">
          <div className="h-14 bg-slate-100 rounded-xl" />
          <div className="h-14 bg-slate-100 rounded-xl" />
          <div className="h-14 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-base font-bold text-[#172033]">{error || 'Poll not found'}</p>
        <Link
          to="/student/polls"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#4F46E5] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Polls
        </Link>
      </div>
    );
  }

  const isClosed = poll.effectiveStatus === 'CLOSED';
  const isUpcoming = poll.effectiveStatus === 'UPCOMING';
  const isActive = poll.effectiveStatus === 'ACTIVE';
  const votingLocked = !isActive || (poll.hasVoted && !poll.allowVoteChange);
  const canViewResults = poll.allowLiveResults || isClosed;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <Link
        to="/student/polls"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#4F46E5] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore Polls
      </Link>

      {/* Main Ballot Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-elevated">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <CategoryBadge category={poll.category} />
            <StatusBadge status={poll.effectiveStatus} />
          </div>
          {poll.hasVoted && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Vote Recorded
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172033] tracking-tight">
          {poll.title}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#64748B] leading-relaxed">{poll.description}</p>

        {/* Metadata Strip */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 text-xs">
          <div className="flex items-center gap-2 text-[#64748B]">
            <Users className="w-4 h-4 text-[#4F46E5]" />
            <span>
              <strong className="text-[#172033]">{poll.totalVotes}</strong> total participants
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#64748B]">
            <Calendar className="w-4 h-4 text-[#0EA5E9]" />
            <span>
              Starts <strong className="text-[#172033]">{formatDate(poll.startDate)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#64748B]">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>
              Deadline <strong className="text-[#172033]">{formatDate(poll.endDate, true)}</strong>
            </span>
          </div>
        </div>

        {/* Success Confirmation Banner */}
        {justVoted && (
          <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-900">
                  Thank you! Your vote has been verified and saved.
                </p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  {canViewResults
                    ? 'You can now inspect the live poll breakdown and charts.'
                    : 'Live results are hidden by the administrator until this poll closes.'}
                </p>
              </div>
            </div>
            {canViewResults && (
              <Link
                to={`/student/results/${poll.pollId}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
              >
                <BarChart3 className="w-4 h-4" />
                View Results
              </Link>
            )}
          </div>
        )}

        {/* Voting Options Form */}
        <form onSubmit={handleSubmitVote} className="mt-6 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Select One Option
            </span>
            {poll.allowVoteChange && isActive && (
              <span className="text-xs font-medium text-[#0EA5E9]">
                Vote changes allowed by administrator
              </span>
            )}
          </div>

          {poll.options.map((option) => {
            const isSelected = selectedOptionId === option.optionId;
            const isUserRecorded = poll.userVotedOptionId === option.optionId;

            return (
              <label
                key={option.optionId}
                className={`flex items-center justify-between gap-4 p-4 rounded-2xl border-2 transition-all ${
                  votingLocked ? 'cursor-default' : 'cursor-pointer'
                } ${
                  isSelected
                    ? 'border-[#4F46E5] bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200/80 hover:border-indigo-200 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <input
                    type="radio"
                    name="pollOption"
                    value={option.optionId}
                    checked={isSelected}
                    disabled={votingLocked}
                    onChange={() => setSelectedOptionId(option.optionId)}
                    className="w-4 h-4 text-[#4F46E5] border-slate-300 focus:ring-[#4F46E5]"
                  />
                  <span className="text-sm sm:text-base font-semibold text-[#172033] break-words">
                    {option.optionText}
                  </span>
                </div>

                {isUserRecorded && (
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-[#4F46E5] text-xs font-bold shrink-0">
                    Your Vote
                  </span>
                )}
              </label>
            );
          })}

          {/* Action Footer */}
          <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <ShieldCheck className="w-4 h-4 text-[#4F46E5]" />
              <span>
                {isClosed
                  ? 'This poll has closed and is no longer accepting votes.'
                  : isUpcoming
                    ? 'This poll has not started yet.'
                    : poll.hasVoted && !poll.allowVoteChange
                      ? 'One vote per student — duplicate votes are blocked.'
                      : 'Votes are securely recorded in MySQL.'}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {canViewResults ? (
                <Link
                  to={`/student/results/${poll.pollId}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-colors"
                >
                  <BarChart3 className="w-4 h-4" />
                  View Results
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  Live Results Hidden
                </span>
              )}

              {!votingLocked && (
                <button
                  type="submit"
                  disabled={submitting || !selectedOptionId}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#6366F1] hover:from-[#4338CA] hover:to-[#4F46E5] text-white text-sm font-bold shadow-sm shadow-indigo-500/20 transition-all disabled:opacity-50"
                >
                  <Vote className="w-4 h-4" />
                  {submitting
                    ? 'Submitting...'
                    : poll.hasVoted && poll.allowVoteChange
                      ? 'Update Vote'
                      : 'Submit Vote'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
