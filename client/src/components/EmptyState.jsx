import { RefreshCw } from 'lucide-react';

export default function EmptyState({
  title = 'No stories match this edition',
  description = 'Clear your active search or section filter, or refresh the edition to fetch the latest dispatches.',
  onReset,
  resetLabel = 'View all stories',
  onRefresh,
  isRefreshing = false,
}) {
  return (
    <div className="border-y border-[#DCD8D0] py-16 text-center">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#77736C]">
        Edition Notice
      </div>
      <h3 className="mt-2 font-serif text-2xl font-semibold text-[#191919]">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#77736C]">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="border border-[#191919] px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#191919] transition hover:bg-[#191919] hover:text-[#F5F3EE]"
          >
            {resetLabel}
          </button>
        )}
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 bg-[#E4573D] px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white transition hover:bg-[#cf4b32] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Updating...' : 'Refresh Edition'}
          </button>
        )}
      </div>
    </div>
  );
}
