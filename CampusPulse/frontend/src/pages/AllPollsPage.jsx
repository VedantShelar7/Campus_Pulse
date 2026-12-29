import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Vote } from 'lucide-react';
import { pollApi } from '../services/api';
import PollCard from '../components/PollCard';
import { EmptyState, POLL_CATEGORIES, SkeletonCard } from '../components/UI';

export default function AllPollsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');
  const [participated, setParticipated] = useState('ALL');
  const [sort, setSort] = useState('newest');

  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramSearch = searchParams.get('search') || '';
    if (paramSearch !== search) {
      setSearch(paramSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = {
      search: search.trim(),
      category,
      status,
      sort,
    };
    if (participated === 'VOTED') params.participated = 'true';
    if (participated === 'NOT_VOTED') params.participated = 'false';

    pollApi
      .list(params)
      .then((data) => {
        if (active) setPolls(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load polls.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, status, participated, sort]);

  const resetFilters = () => {
    setSearch('');
    setCategory('ALL');
    setStatus('ALL');
    setParticipated('ALL');
    setSort('newest');
    setSearchParams({});
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">Explore Campus Polls</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Browse active and past campus polls, filter by topic, and submit your vote.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search polls by title or topic..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="ALL">All Categories</option>
              {POLL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="CLOSED">Closed</option>
              <option value="UPCOMING">Upcoming</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="newest">Newest First</option>
              <option value="popular">Most Voted</option>
              <option value="closing_soon">Closing Soon</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-semibold text-[#64748B]">Participation:</span>
            {[
              { id: 'ALL', label: 'All' },
              { id: 'NOT_VOTED', label: 'Not Voted' },
              { id: 'VOTED', label: 'Voted' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setParticipated(item.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  participated === item.id
                    ? 'bg-indigo-50 text-[#4F46E5] border border-indigo-200'
                    : 'text-[#64748B] hover:bg-slate-100 border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-medium text-[#64748B]">
            Showing <strong className="text-[#172033]">{polls.length}</strong>{' '}
            {polls.length === 1 ? 'poll' : 'polls'}
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : polls.length === 0 ? (
        <EmptyState
          icon={Vote}
          title="No matching polls found"
          description="Try adjusting your search keywords, category, or status filters."
          action={
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA]"
            >
              Reset All Filters
            </button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {polls.map((poll) => (
            <PollCard key={poll.pollId} poll={poll} />
          ))}
        </div>
      )}
    </div>
  );
}
