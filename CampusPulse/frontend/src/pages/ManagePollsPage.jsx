import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Edit3,
  PlusCircle,
  Power,
  Search,
  Trash2,
  ListChecks,
} from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  CategoryBadge,
  ConfirmDialog,
  EmptyState,
  POLL_CATEGORIES,
  StatusBadge,
  formatDate,
} from '../components/UI';

export default function ManagePollsPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPolls = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listPolls({ search: search.trim(), category, status });
      setPolls(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || 'Failed to load polls.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, status, showToast]);

  useEffect(() => {
    fetchPolls();
  }, [fetchPolls]);

  const handleToggleStatus = async (poll) => {
    const nextStatus = poll.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await adminApi.updatePollStatus(poll.pollId, nextStatus);
      showToast(`Poll marked as ${nextStatus.toLowerCase()}.`, 'success');
      fetchPolls();
    } catch (err) {
      showToast(err.message || 'Could not update poll status.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deletePoll(deleteTarget.pollId);
      showToast('Poll deleted permanently.', 'success');
      setDeleteTarget(null);
      fetchPolls();
    } catch (err) {
      showToast(err.message || 'Failed to delete poll.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">Manage Polls</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Edit poll details, toggle visibility, monitor turnout, or remove polls.
          </p>
        </div>
        <Link
          to="/admin/create-poll"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold self-start"
        >
          <PlusCircle className="w-4 h-4" />
          Create Poll
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card grid sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search polls by title..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-[#4F46E5]"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="ALL">All Categories</option>
            {POLL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-3">
          <div className="h-10 bg-slate-100 rounded-xl" />
          <div className="h-10 bg-slate-100 rounded-xl" />
          <div className="h-10 bg-slate-100 rounded-xl" />
        </div>
      ) : polls.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No polls match your filters"
          description="Create a new campus poll or clear your current filters."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">Poll Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Votes</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Live Results</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {polls.map((poll) => (
                  <tr key={poll.pollId} className="hover:bg-slate-50/60">
                    <td className="py-4 px-5 max-w-xs">
                      <p className="font-bold text-[#172033] line-clamp-1">{poll.title}</p>
                      <p className="text-xs text-[#64748B] line-clamp-1 mt-0.5">
                        {poll.options?.length || 0} options
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <CategoryBadge category={poll.category} />
                    </td>
                    <td className="py-4 px-4 font-extrabold text-[#4F46E5]">{poll.totalVotes}</td>
                    <td className="py-4 px-4 text-xs text-[#64748B] whitespace-nowrap">
                      <div>Start: {formatDate(poll.startDate)}</div>
                      <div>End: {formatDate(poll.endDate)}</div>
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold">
                      {poll.allowLiveResults ? (
                        <span className="text-emerald-600">Visible</span>
                      ) : (
                        <span className="text-amber-600">Hidden</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={poll.effectiveStatus} />
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/admin/results/${poll.pollId}`}
                          title="View Results"
                          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#4F46E5] hover:border-indigo-200"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/edit-poll/${poll.pollId}`}
                          title="Edit Poll"
                          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#0EA5E9] hover:border-sky-200"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(poll)}
                          title={poll.status === 'ACTIVE' ? 'Deactivate Poll' : 'Activate Poll'}
                          className={`p-2 rounded-lg border border-slate-200 transition-colors ${
                            poll.status === 'ACTIVE'
                              ? 'text-emerald-600 hover:bg-amber-50 hover:text-amber-600'
                              : 'text-slate-400 hover:bg-emerald-50 hover:text-emerald-600'
                          }`}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(poll)}
                          title="Delete Poll"
                          className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Campus Poll"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? All associated options and ${deleteTarget?.totalVotes || 0} votes will be removed.`}
        confirmLabel="Delete Poll"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
