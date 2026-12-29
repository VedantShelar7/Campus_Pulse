import { AlertTriangle, X } from 'lucide-react';

export const POLL_CATEGORIES = [
  'Campus Life',
  'Events',
  'Academics',
  'Sports',
  'Technology',
  'Student Activities',
  'General Opinion',
];

export const DEPARTMENTS = [
  'Computer Science',
  'Electronics',
  'Mechanical',
  'Civil Engineering',
  'Biotechnology',
  'Business Administration',
  'Mathematics & Sciences',
  'Humanities',
];

export const YEARS_OF_STUDY = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'];

export const CHART_COLORS = ['#4F46E5', '#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899'];

export function formatDate(dateStr, includeTime = false) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

export function StatusBadge({ status }) {
  const normalized = (status || 'ACTIVE').toUpperCase();
  const styles = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
    INACTIVE: 'bg-rose-50 text-rose-700 border-rose-200',
    UPCOMING: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  const dot = {
    ACTIVE: 'bg-emerald-500',
    CLOSED: 'bg-slate-400',
    INACTIVE: 'bg-rose-500',
    UPCOMING: 'bg-amber-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[normalized] || styles.ACTIVE
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot[normalized] || dot.ACTIVE}`} />
      {normalized.charAt(0) + normalized.slice(1).toLowerCase()}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const colorMap = {
    'Campus Life': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    Events: 'bg-sky-50 text-sky-700 border-sky-100',
    Academics: 'bg-violet-50 text-violet-700 border-violet-100',
    Sports: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    Technology: 'bg-blue-50 text-blue-700 border-blue-100',
    'Student Activities': 'bg-amber-50 text-amber-700 border-amber-100',
    'General Opinion': 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
        colorMap[category] || 'bg-indigo-50 text-indigo-700 border-indigo-100'
      }`}
    >
      {category}
    </span>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, tone = 'indigo' }) {
  const toneMap = {
    indigo: 'bg-indigo-50 text-[#4F46E5]',
    sky: 'bg-sky-50 text-[#0EA5E9]',
    emerald: 'bg-emerald-50 text-emerald-600',
    violet: 'bg-violet-50 text-violet-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card hover:shadow-elevated transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{title}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#172033] tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${toneMap[tone]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card animate-pulse">
      <div className="flex justify-between mb-4">
        <div className="h-5 w-24 bg-slate-200 rounded-md" />
        <div className="h-5 w-16 bg-slate-200 rounded-full" />
      </div>
      <div className="h-5 w-3/4 bg-slate-200 rounded mb-2" />
      <div className="h-4 w-full bg-slate-100 rounded mb-1.5" />
      <div className="h-4 w-2/3 bg-slate-100 rounded mb-5" />
      <div className="flex justify-between pt-3 border-t border-slate-100">
        <div className="h-4 w-24 bg-slate-200 rounded" />
        <div className="h-8 w-24 bg-slate-200 rounded-lg" />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center mx-auto mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-bold text-[#172033]">{title}</h3>
      <p className="text-sm text-[#64748B] mt-1 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl animate-fade-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                tone === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-[#4F46E5]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172033]">{title}</h3>
              <p className="text-sm text-[#64748B] mt-1 leading-relaxed">{message}</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex justify-end gap-2.5 mt-6">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
              tone === 'danger' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#4F46E5] hover:bg-[#4338CA]'
            }`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
