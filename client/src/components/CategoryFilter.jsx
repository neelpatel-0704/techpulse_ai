import { X } from 'lucide-react';

const CATEGORIES = ['All', 'AI', 'Startups', 'Gadgets', 'Technology'];

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  selectedSource,
  sources = [],
  onClearSource,
}) {
  const activeSourceObj = sources.find((s) => s.id === selectedSource);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD8D0] pb-3">
      <nav
        aria-label="Category sections"
        className="flex items-center gap-6 overflow-x-auto no-scrollbar"
      >
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          const label = category === 'All' ? 'All' : category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className={`relative shrink-0 pb-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors sm:text-[13px] ${
                isActive
                  ? 'text-[#191919] after:absolute after:inset-x-0 after:-bottom-[13px] after:h-[2px] after:bg-[#E4573D]'
                  : 'text-[#77736C] hover:text-[#191919]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {activeSourceObj && (
        <button
          type="button"
          onClick={onClearSource}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E4573D] transition hover:text-[#191919]"
        >
          <span>Source: {activeSourceObj.name}</span>
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
