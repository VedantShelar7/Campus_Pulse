import { Link } from 'react-router-dom';

export default function Logo({ to = '/', showTagline = false, size = 'md' }) {
  const iconDim = size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const titleCls =
    size === 'lg' ? 'text-xl font-extrabold' : size === 'sm' ? 'text-base font-bold' : 'text-lg font-extrabold';

  const content = (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconDim} rounded-xl bg-gradient-to-br from-[#4F46E5] via-[#6366F1] to-[#0EA5E9] flex items-center justify-center shadow-sm shadow-indigo-500/25 shrink-0`}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 7a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 16h10" opacity="0.5" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`${titleCls} tracking-tight text-[#172033] block`}>
          CAMPUS <span className="text-[#4F46E5]">PULSE</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-[#64748B] tracking-wide block">
            Your Campus. Your Voice.
          </span>
        )}
      </div>
    </div>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
