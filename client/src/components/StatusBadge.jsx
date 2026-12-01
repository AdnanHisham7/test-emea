export function TypeBadge({ type }) {
  const isLost = type === 'lost';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
        isLost
          ? 'bg-rose-100 text-rose-800'
          : 'bg-emerald-100 text-emerald-800'
      }`}
    >
      {isLost ? 'Lost' : 'Found'}
    </span>
  );
}

export function ResolvedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-white">
      <svg
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
      Resolved
    </span>
  );
}
