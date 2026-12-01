import { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import CategoryFilter from '../components/CategoryFilter';
import NewsCard from '../components/NewsCard';
import NewsCardSkeleton from '../components/NewsCardSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

export default function FeedPage({
  articles,
  pagination,
  loading,
  loadingMore,
  error,
  loadMore,
  reload,
  selectedCategory,
  onSelectCategory,
  selectedSource,
  sources,
  onSelectSource,
  onClearSource,
  onResetFilters,
  onRefresh,
  isRefreshing,
  isBookmarked,
  onToggleBookmark,
  onShare,
  onSelectArticle,
  searchQuery,
}) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !pagination.hasNextPage || loading || loadingMore) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '320px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [pagination.hasNextPage, loading, loadingMore, loadMore]);

  const isEditorialLayout = !searchQuery && articles.length >= 5;
  const featuredArticle = isEditorialLayout ? articles[0] : null;
  const mediumGridArticles = isEditorialLayout ? articles.slice(1, 3) : [];
  const compactGridArticles = isEditorialLayout ? articles.slice(3, 5) : [];
  const listArticles = isEditorialLayout ? articles.slice(5) : articles;

  return (
    <div className="space-y-8">
      {/* Category Navigation & Edition Header */}
      <div className="space-y-4">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
          selectedSource={selectedSource}
          sources={sources}
          onClearSource={onClearSource}
        />

        {searchQuery && !loading && (
          <div className="flex items-baseline justify-between border-b border-[#DCD8D0] pb-3 text-sm text-[#77736C]">
            <span>
              Search results for <strong className="font-medium text-[#191919]">&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <span>{pagination.total} stories</span>
          </div>
        )}
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="space-y-8">
          <NewsCardSkeleton variant="featured" />
          <div className="grid gap-8 md:grid-cols-2">
            <NewsCardSkeleton variant="medium" />
            <NewsCardSkeleton variant="medium" />
          </div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : articles.length === 0 ? (
        <EmptyState
          title={
            searchQuery
              ? `No stories found for "${searchQuery}"`
              : 'No stories in this section yet'
          }
          description={
            searchQuery || selectedCategory !== 'All' || selectedSource !== 'all'
              ? 'Clear your active search or section filter, or refresh the edition to fetch the latest stories.'
              : 'Refresh the edition to pull the latest technology stories from TechCrunch, The Verge, and WIRED.'
          }
          onReset={
            searchQuery || selectedCategory !== 'All' || selectedSource !== 'all'
              ? onResetFilters
              : undefined
          }
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
        />
      ) : (
        <div className="space-y-10">
          {/* Section 1: Featured Lead Story */}
          {featuredArticle && (
            <section aria-label="Featured Story">
              <NewsCard
                article={featuredArticle}
                variant="featured"
                isBookmarked={isBookmarked(featuredArticle._id)}
                onToggleBookmark={onToggleBookmark}
                onShare={onShare}
                onSelectArticle={onSelectArticle}
              />
            </section>
          )}

          {/* Section 2: Curated Magazine Grid (Medium Image-Led + Compact Text-Led) */}
          {isEditorialLayout && (
            <section aria-label="Top Stories" className="space-y-8 border-b border-[#DCD8D0] pb-10">
              <div className="flex items-baseline justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
                  Top Stories
                </h2>
                <div className="hidden items-center gap-4 text-xs text-[#77736C] sm:flex">
                  <span>Filter by publication:</span>
                  {sources.map((src) => (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() =>
                        onSelectSource?.(selectedSource === src.id ? 'all' : src.id)
                      }
                      className={`transition ${
                        selectedSource === src.id
                          ? 'font-semibold text-[#E4573D] underline underline-offset-4'
                          : 'hover:text-[#191919]'
                      }`}
                    >
                      {src.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
                {mediumGridArticles.map((article, idx) => (
                  <NewsCard
                    key={article._id}
                    article={article}
                    variant="medium"
                    index={idx}
                    isBookmarked={isBookmarked(article._id)}
                    onToggleBookmark={onToggleBookmark}
                    onShare={onShare}
                    onSelectArticle={onSelectArticle}
                  />
                ))}
              </div>

              {compactGridArticles.length > 0 && (
                <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
                  {compactGridArticles.map((article, idx) => (
                    <NewsCard
                      key={article._id}
                      article={article}
                      variant="compact"
                      index={idx}
                      isBookmarked={isBookmarked(article._id)}
                      onToggleBookmark={onToggleBookmark}
                      onShare={onShare}
                      onSelectArticle={onSelectArticle}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Section 3: Latest Dispatches List */}
          {listArticles.length > 0 && (
            <section aria-label="Latest Dispatches">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
                  {isEditorialLayout ? 'Latest Dispatches' : 'Stories'}
                </h2>
                {pagination.total > 0 && (
                  <span className="text-xs text-[#77736C]">
                    {pagination.total} {pagination.total === 1 ? 'story' : 'stories'}
                  </span>
                )}
              </div>

              <div>
                {listArticles.map((article, idx) => (
                  <NewsCard
                    key={article._id}
                    article={article}
                    variant="list"
                    index={idx}
                    isBookmarked={isBookmarked(article._id)}
                    onToggleBookmark={onToggleBookmark}
                    onShare={onShare}
                    onSelectArticle={onSelectArticle}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Infinite Scroll Sentinel & Load More */}
          {pagination.hasNextPage && (
            <div ref={sentinelRef} className="flex justify-center pt-2 pb-6">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 border border-[#191919] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#191919] transition hover:bg-[#191919] hover:text-[#F5F3EE] disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Loading more stories...
                  </>
                ) : (
                  'Load More Dispatches'
                )}
              </button>
            </div>
          )}

          {!pagination.hasNextPage && articles.length > 0 && (
            <div className="py-4 text-center text-xs uppercase tracking-[0.16em] text-[#77736C]">
              End of Current Edition
            </div>
          )}
        </div>
      )}
    </div>
  );
}
