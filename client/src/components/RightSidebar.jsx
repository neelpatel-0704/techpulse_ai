import { Activity, Newspaper, Sparkles, TrendingUp } from 'lucide-react';
import { formatRelativeTime } from '../utils/formatDate';
import { getSourceStyle } from '../utils/sourceMeta';

export default function RightSidebar({
  stats,
  sources = [],
  selectedCategory,
  onSelectCategory,
  selectedSource,
  onSelectSource,
}) {
  const categoryStats = stats?.byCategory || [];
  const totalArticles = stats?.totalArticles || 0;
  const aiCount = stats?.aiSummarizedCount || 0;

  return (
    <aside className="space-y-5 py-6">
      {/* Feed Statistics */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <Activity className="h-4 w-4 text-blue-400" />
          <span>Feed Pulse</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/[0.06] bg-[#0c0e13] p-3">
            <div className="text-[11px] font-medium text-slate-500">Articles</div>
            <div className="mt-1 font-display text-xl font-bold text-white">
              {totalArticles}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0c0e13] p-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Sparkles className="h-3 w-3 text-blue-400" />
              AI Briefs
            </div>
            <div className="mt-1 font-display text-xl font-bold text-blue-400">
              {aiCount}
            </div>
          </div>
        </div>

        {stats?.lastFetchedAt && (
          <div className="mt-3 text-xs text-slate-500">
            Last synced {formatRelativeTime(stats.lastFetchedAt)}
          </div>
        )}
      </div>

      {/* Trending Categories */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-5">
        <div className="mb-3.5 flex items-center gap-2 text-sm font-semibold text-white">
          <TrendingUp className="h-4 w-4 text-blue-400" />
          <span>Trending Topics</span>
        </div>
        <div className="space-y-2">
          {categoryStats.length > 0 ? (
            categoryStats
              .slice()
              .sort((a, b) => b.count - a.count)
              .map((item) => {
                const isActive = selectedCategory === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => onSelectCategory?.(item.category)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-300'
                        : 'text-slate-300 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="font-medium">{item.category}</span>
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-slate-400">
                      {item.count}
                    </span>
                  </button>
                );
              })
          ) : (
            <p className="text-xs text-slate-500">Categories will appear as articles load.</p>
          )}
        </div>
      </div>

      {/* Configured Sources */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-5">
        <div className="mb-3.5 flex items-center gap-2 text-sm font-semibold text-white">
          <Newspaper className="h-4 w-4 text-blue-400" />
          <span>News Sources</span>
        </div>
        <div className="space-y-2">
          {sources.map((src) => {
            const style = getSourceStyle(src.id);
            const isActive = selectedSource === src.id;
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => onSelectSource?.(isActive ? 'all' : src.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'border-blue-500/40 bg-blue-500/10'
                    : 'border-white/[0.06] bg-[#0c0e13] hover:border-white/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md border text-[10px] font-bold ${style.badgeClass}`}
                  >
                    {style.short}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-200">{src.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {src.articleCount ?? 0} stories
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
