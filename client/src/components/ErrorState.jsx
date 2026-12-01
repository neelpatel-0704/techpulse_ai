import { RotateCcw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="border-y border-[#DCD8D0] py-14 text-center">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E4573D]">
        Dispatch Interrupted
      </div>
      <h3 className="mt-2 font-serif text-2xl font-semibold text-[#191919]">
        Unable to load the latest edition
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#77736C]">
        {message || 'Something went wrong while contacting the TechPulse server.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 border border-[#191919] px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#191919] transition hover:bg-[#191919] hover:text-[#F5F3EE]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
