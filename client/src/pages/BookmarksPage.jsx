import NewsCard from '../components/NewsCard';
import EmptyState from '../components/EmptyState';

export default function BookmarksPage({
  bookmarks,
  isBookmarked,
  onToggleBookmark,
  onClearBookmarks,
  onShare,
  onSelectArticle,
  onGoHome,
}) {
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCD8D0] pb-6">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E4573D]">
            Personal Archive
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#191919] sm:text-4xl">
            Saved Stories
          </h1>
          <p className="mt-1.5 text-sm text-[#77736C]">
            {bookmarks.length}{' '}
            {bookmarks.length === 1 ? 'story' : 'stories'} saved locally for reading.
          </p>
        </div>

        {bookmarks.length > 0 && (
          <button
            type="button"
            onClick={onClearBookmarks}
            className="border border-[#DCD8D0] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#77736C] transition hover:border-[#E4573D] hover:text-[#E4573D]"
          >
            Clear Archive
          </button>
        )}
      </header>

      {bookmarks.length === 0 ? (
        <EmptyState
          title="Your reading archive is empty"
          description="Save stories from any section to keep a curated reading list of 60-word technology briefs."
          onReset={onGoHome}
          resetLabel="Return to Latest Edition"
        />
      ) : (
        <div>
          {bookmarks.map((article, idx) => (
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
      )}
    </div>
  );
}
