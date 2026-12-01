import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Bookmark, Share2 } from 'lucide-react';
import { formatFullDate, formatRelativeTime } from '../utils/formatDate';

function EditorialImage({ imageUrl, title, source, className = '' }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  const sanitizedUrl =
    typeof imageUrl === 'string' && imageUrl.trim().startsWith('http')
      ? imageUrl.trim()
      : null;

  const showImage = Boolean(sanitizedUrl) && !imgError;

  return (
    <div className={`relative overflow-hidden bg-[#ECE9E1] ${className}`}>
      {showImage ? (
        <img
          src={sanitizedUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center border border-[#DCD8D0] bg-[#ECE9E1] p-4 text-center">
          <span className="font-serif text-sm font-semibold uppercase tracking-[0.2em] text-[#77736C]">
            {source}
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#9B968D]">
            Editorial Dispatch
          </span>
        </div>
      )}
    </div>
  );
}

function ArticleActions({ article, isBookmarked, onToggleBookmark, onShare, onSelectArticle }) {
  return (
    <div className="flex items-center justify-between gap-4 pt-1 text-xs text-[#77736C]">
      <div className="flex items-center gap-4">
        <a
          href={article.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[#191919] underline decoration-[#DCD8D0] underline-offset-4 transition hover:text-[#E4573D] hover:decoration-[#E4573D]"
        >
          <span>Read on {article.source}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={() => onSelectArticle?.(article)}
          className="text-[#77736C] transition hover:text-[#191919]"
        >
          Quick view
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onToggleBookmark?.(article)}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Save story'}
          className={`p-1.5 transition ${
            isBookmarked ? 'text-[#E4573D]' : 'text-[#77736C] hover:text-[#191919]'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          onClick={() => onShare?.(article)}
          aria-label="Share story"
          className="p-1.5 text-[#77736C] transition hover:text-[#191919]"
        >
          <Share2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default function NewsCard({
  article,
  variant = 'list',
  index = 0,
  isBookmarked = false,
  onToggleBookmark,
  onShare,
  onSelectArticle,
}) {
  const metaLine = (
    <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.13em] text-[#77736C]">
      <span className="font-semibold text-[#E4573D]">{article.category}</span>
      <span className="text-[#DCD8D0]">/</span>
      <span className="font-medium text-[#191919]">{article.source}</span>
      <span className="text-[#DCD8D0]">·</span>
      <span title={formatFullDate(article.publishedAt)}>
        {formatRelativeTime(article.publishedAt)}
      </span>
    </div>
  );

  // 1. Featured Hero Story
  if (variant === 'featured') {
    return (
      <motion.article
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="group grid gap-7 border-b border-[#DCD8D0] pb-10 lg:grid-cols-12 lg:gap-10"
      >
        <div
          onClick={() => onSelectArticle?.(article)}
          className="cursor-pointer lg:col-span-7"
        >
          <EditorialImage
            imageUrl={article.imageUrl}
            title={article.title}
            source={article.source}
            className="aspect-[16/10] w-full"
          />
        </div>

        <div className="flex flex-col justify-center space-y-4 lg:col-span-5">
          {metaLine}

          <h2
            onClick={() => onSelectArticle?.(article)}
            className="cursor-pointer font-serif text-3xl font-semibold leading-[1.15] tracking-[-0.015em] text-[#191919] transition-colors group-hover:text-[#E4573D] sm:text-4xl"
          >
            {article.title}
          </h2>

          <p className="text-[15px] leading-[1.68] text-[#46443F] sm:text-base">
            {article.summary}
          </p>

          <div className="pt-2">
            <ArticleActions
              article={article}
              isBookmarked={isBookmarked}
              onToggleBookmark={onToggleBookmark}
              onShare={onShare}
              onSelectArticle={onSelectArticle}
            />
          </div>
        </div>
      </motion.article>
    );
  }

  // 2. Medium Image-Led Magazine Grid Story
  if (variant === 'medium') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.16) }}
        className="group flex flex-col justify-between space-y-3.5"
      >
        <div className="space-y-3.5">
          <div
            onClick={() => onSelectArticle?.(article)}
            className="cursor-pointer"
          >
            <EditorialImage
              imageUrl={article.imageUrl}
              title={article.title}
              source={article.source}
              className="aspect-[16/10] w-full"
            />
          </div>

          {metaLine}

          <h3
            onClick={() => onSelectArticle?.(article)}
            className="cursor-pointer font-serif text-2xl font-semibold leading-[1.2] tracking-[-0.01em] text-[#191919] transition-colors group-hover:text-[#E4573D]"
          >
            {article.title}
          </h3>

          <p className="text-sm leading-[1.65] text-[#46443F]">
            {article.summary}
          </p>
        </div>

        <ArticleActions
          article={article}
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
          onShare={onShare}
          onSelectArticle={onSelectArticle}
        />
      </motion.article>
    );
  }

  // 3. Compact Text-Led Editorial Story
  if (variant === 'compact') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.16) }}
        className="group flex flex-col justify-between space-y-3 border-t border-[#DCD8D0] pt-6"
      >
        <div className="space-y-2.5">
          {metaLine}

          <h3
            onClick={() => onSelectArticle?.(article)}
            className="cursor-pointer font-serif text-xl font-semibold leading-[1.25] text-[#191919] transition-colors group-hover:text-[#E4573D]"
          >
            {article.title}
          </h3>

          <p className="text-sm leading-[1.65] text-[#46443F]">
            {article.summary}
          </p>
        </div>

        <ArticleActions
          article={article}
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
          onShare={onShare}
          onSelectArticle={onSelectArticle}
        />
      </motion.article>
    );
  }

  // 4. Broadsheet / Magazine List Row (Default Latest News Feed)
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.15) }}
      className="group grid gap-5 border-b border-[#DCD8D0] py-7 sm:grid-cols-12 sm:gap-7"
    >
      <div
        onClick={() => onSelectArticle?.(article)}
        className="cursor-pointer sm:col-span-4 md:col-span-4"
      >
        <EditorialImage
          imageUrl={article.imageUrl}
          title={article.title}
          source={article.source}
          className="aspect-[16/10] w-full"
        />
      </div>

      <div className="flex flex-col justify-between space-y-2.5 sm:col-span-8 md:col-span-8">
        <div className="space-y-2">
          {metaLine}

          <h3
            onClick={() => onSelectArticle?.(article)}
            className="cursor-pointer font-serif text-xl font-semibold leading-[1.24] text-[#191919] transition-colors group-hover:text-[#E4573D] sm:text-[22px]"
          >
            {article.title}
          </h3>

          <p className="text-sm leading-[1.65] text-[#46443F] sm:text-[15px]">
            {article.summary}
          </p>
        </div>

        <ArticleActions
          article={article}
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
          onShare={onShare}
          onSelectArticle={onSelectArticle}
        />
      </div>
    </motion.article>
  );
}
