import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { adminApi, pollApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { POLL_CATEGORIES } from '../components/UI';

function toLocalDateTimeInput(dateObj) {
  const d = new Date(dateObj);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CreatePollPage() {
  const { pollId } = useParams();
  const isEditing = Boolean(pollId);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const now = new Date();
  const defaultEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(POLL_CATEGORIES[0]);
  const [startDate, setStartDate] = useState(toLocalDateTimeInput(now));
  const [endDate, setEndDate] = useState(toLocalDateTimeInput(defaultEnd));
  const [allowLiveResults, setAllowLiveResults] = useState(true);
  const [allowVoteChange, setAllowVoteChange] = useState(false);
  const [status, setStatus] = useState('ACTIVE');
  const [options, setOptions] = useState([
    { optionId: null, optionText: '' },
    { optionId: null, optionText: '' },
  ]);

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    pollApi
      .getById(pollId)
      .then((poll) => {
        if (!active) return;
        setTitle(poll.title || '');
        setDescription(poll.description || '');
        setCategory(poll.category || POLL_CATEGORIES[0]);
        setStartDate(toLocalDateTimeInput(poll.startDate));
        setEndDate(toLocalDateTimeInput(poll.endDate));
        setAllowLiveResults(Boolean(poll.allowLiveResults));
        setAllowVoteChange(Boolean(poll.allowVoteChange));
        setStatus(poll.status || 'ACTIVE');
        setOptions(
          (poll.options || []).map((o) => ({
            optionId: o.optionId,
            optionText: o.optionText,
            voteCount: o.voteCount,
          }))
        );
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load poll details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isEditing, pollId]);

  const addOption = () => {
    setOptions((prev) => [...prev, { optionId: null, optionText: '' }]);
  };

  const removeOption = (index) => {
    if (options.length <= 2) {
      showToast('A poll must have at least 2 options.', 'error');
      return;
    }
    setOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateOptionText = (index, value) => {
    setOptions((prev) => prev.map((o, idx) => (idx === index ? { ...o, optionText: value } : o)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const filledOptions = options.filter((o) => o.optionText.trim() !== '');
    if (filledOptions.length < 2) {
      setError('Please enter at least 2 distinct voting options.');
      return;
    }
    if (new Date(endDate) <= new Date(startDate)) {
      setError('Closing date must be later than the start date.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        startDate,
        endDate,
        allowLiveResults,
        allowVoteChange,
        status,
        options: isEditing ? filledOptions : filledOptions.map((o) => o.optionText.trim()),
      };

      if (isEditing) {
        await adminApi.updatePoll(pollId, payload);
        showToast('Poll updated successfully!', 'success');
      } else {
        await adminApi.createPoll(payload);
        showToast('Poll published to campus!', 'success');
      }
      navigate('/admin/polls');
    } catch (err) {
      setError(err.message || 'Could not save poll.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-4">
        <div className="h-6 w-48 bg-slate-200 rounded" />
        <div className="h-11 bg-slate-100 rounded-xl" />
        <div className="h-28 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate('/admin/polls')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#4F46E5] mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Manage Polls
          </button>
          <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">
            {isEditing ? 'Edit Campus Poll' : 'Create New Poll'}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Configure poll details, voting options, schedule, and live results visibility.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-card space-y-6"
      >
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
            Poll Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Which campus event should be organized next?"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the context and why student votes matter..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#4F46E5]"
            >
              {POLL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
              Publish Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="ACTIVE">Active (Published)</option>
              <option value="INACTIVE">Inactive (Hidden Draft)</option>
              {isEditing && <option value="CLOSED">Closed</option>}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
              Start Date &amp; Time
            </label>
            <input
              type="datetime-local"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
              Closing Date &amp; Time
            </label>
            <input
              type="datetime-local"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        {/* Dynamic Voting Options */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Voting Options ({options.length})
            </label>
            <button
              type="button"
              onClick={addOption}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-[#4F46E5] hover:bg-indigo-100 text-xs font-bold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Option
            </button>
          </div>

          <div className="space-y-2.5">
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  required
                  value={opt.optionText}
                  onChange={(e) => updateOptionText(idx, e.target.value)}
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                />
                <button
                  type="button"
                  onClick={() => removeOption(idx)}
                  disabled={options.length <= 2 || (opt.voteCount || 0) > 0}
                  title={
                    (opt.voteCount || 0) > 0
                      ? 'Cannot delete an option that already has votes'
                      : 'Remove option'
                  }
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Visibility & Voting Rules */}
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50/70">
            <input
              type="checkbox"
              checked={allowLiveResults}
              onChange={(e) => setAllowLiveResults(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
            />
            <div>
              <p className="text-sm font-bold text-[#172033]">Enable Live Results</p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Allow students to inspect charts before the closing date.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50/70">
            <input
              type="checkbox"
              checked={allowVoteChange}
              onChange={(e) => setAllowVoteChange(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
            />
            <div>
              <p className="text-sm font-bold text-[#172033]">Allow Vote Modification</p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Let students change their selection while the poll is active.
              </p>
            </div>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/polls')}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#6366F1] hover:from-[#4338CA] hover:to-[#4F46E5] text-white text-sm font-bold shadow-sm shadow-indigo-500/20 disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? 'Saving...' : isEditing ? 'Save Poll Updates' : 'Publish Poll'}
          </button>
        </div>
      </form>
    </div>
  );
}
