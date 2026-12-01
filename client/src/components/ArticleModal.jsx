import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Bookmark, Share2, X } from 'lucide-react';
import { formatFullDate, formatRelativeTime } from '../utils/formatDate';

export default function ArticleModal({
  article,
  onClose,
  isBookmarked,
  onToggleBookmark,
  onShare,
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [article?.imageUrl]);

  useEffect(() => {
    if (!article) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [article, onClose]);

  return (
    <AnimatePresence>
      {article && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/45 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#DCD8D0] bg-[#F5F3EE] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close article details"
              className="absolute right-4 top-4 z-10 border border-[#DCD8D0] bg-[#F5F3EE]/95 p-2 text-[#191919] transition hover:border-[#191919]"
            >
              <X className="h-4 w-4" />
            </button>

            {article.imageUrl && !imgError && (
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#DCD8D0] bg-[#ECE9E1]">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.14em] text-[#77736C]">
                <span className="font-semibold text-[#E4573D]">{article.category}</span>
                <span className="text-[#DCD8D0]">/</span>
                <span className="font-medium text-[#191919]">{article.source}</span>
                <span className="text-[#DCD8D0]">·</span>
                <span>
                  {formatRelativeTime(article.publishedAt)} ({formatFullDate(article.publishedAt)})
                </span>
              </div>

              <h2 className="mt-3 font-serif text-2xl font-semibold leading-[1.2] text-[#191919] sm:text-3xl">
                {article.title}
              </h2>

              {article.author && article.author !== 'Staff Reporter' && (
                <div className="mt-2 text-xs text-[#77736C]">
                  By {article.author}
                </div>
              )}

              <div className="mt-6 border-l-2 border-[#E4573D] pl-4">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#77736C]">
                  {article.summaryStatus === 'completed' ? 'AI Editorial Brief' : 'Editorial Excerpt'}
                </div>
                <p className="text-[15px] leading-[1.72] text-[#191919]">
                  {article.summary}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCD8D0] pt-5">
                <a
                  href={article.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#191919] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F5F3EE] transition hover:bg-[#E4573D]"
                >
                  <span>Read Full Story on {article.source}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <div className="flex items-center gap-4 text-xs text-[#77736C]">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark?.(article)}
                    className={`inline-flex items-center gap-1.5 transition ${
                      isBookmarked ? 'font-medium text-[#E4573D]' : 'hover:text-[#191919]'
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isBookmarked ? 'currentColor' : 'none'}
                    />
                    {isBookmarked ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onShare?.(article)}
                    className="inline-flex items-center gap-1.5 transition hover:text-[#191919]"
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
