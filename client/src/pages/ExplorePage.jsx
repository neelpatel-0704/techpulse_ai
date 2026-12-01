import { ArrowRight } from 'lucide-react';
import NewsCard from '../components/NewsCard';

const EDITORIAL_BEATS = [
  {
    name: 'AI',
    kicker: 'Intelligence & Models',
    description:
      'Foundation models, agentic software, research breakthroughs, and global AI governance.',
  },
  {
    name: 'Startups',
    kicker: 'Venture & Founders',
    description:
      'Seed and growth rounds, founder dispatches, acquisitions, and emerging technology companies.',
  },
  {
    name: 'Gadgets',
    kicker: 'Hardware & Design',
    description:
      'Consumer electronics, silicon, wearables, audio gear, and hands-on product reporting.',
  },
  {
    name: 'Technology',
    kicker: 'Systems & Culture',
    description:
      'Cloud infrastructure, cybersecurity, digital policy, and the platforms shaping modern life.',
  },
];

export default function ExplorePage({
  sources = [],
  stats,
  latestArticles = [],
  onExploreCategory,
  onExploreSource,
  isBookmarked,
  onToggleBookmark,
  onShare,
  onSelectArticle,
}) {
  const categoryCountMap = Object.fromEntries(
    (stats?.byCategory || []).map((c) => [c.category, c.count])
  );

  const trendingTopics = (stats?.byCategory || [])
    .slice()
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <header className="border-b border-[#DCD8D0] pb-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E4573D]">
          Curated Index
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#191919] sm:text-4xl">
          Explore Sections &amp; Publications
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#77736C] sm:text-base">
          Navigate TechPulse by editorial beat, publication desk, or trending coverage in the current edition.
        </p>
      </header>

      {/* Editorial Beats */}
      <section className="space-y-6">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
          Editorial Beats
        </h2>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {EDITORIAL_BEATS.map((beat) => {
            const count = categoryCountMap[beat.name] || 0;
            return (
              <button
                key={beat.name}
                type="button"
                onClick={() => onExploreCategory(beat.name)}
                className="group flex flex-col justify-between border-t border-[#DCD8D0] pt-5 text-left transition"
              >
                <div>
                  <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.14em] text-[#77736C]">
                    <span className="font-semibold text-[#E4573D]">{beat.kicker}</span>
                    <span>{count} stories</span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-[#191919] transition-colors group-hover:text-[#E4573D]">
                    {beat.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#46443F]">
                    {beat.description}
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#191919] group-hover:text-[#E4573D]">
                  <span>Read {beat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Source Index & Trending Topics */}
      <section className="grid gap-10 border-t border-[#DCD8D0] pt-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
            Source Directory
          </h2>
          <div className="divide-y divide-[#DCD8D0] border-y border-[#DCD8D0]">
            {sources.map((src) => (
              <div
                key={src.id}
                className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-serif text-xl font-semibold text-[#191919]">
                      {src.name}
                    </h3>
                    <span className="text-xs text-[#77736C]">
                      {src.articleCount ?? 0} dispatches
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#46443F]">{src.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onExploreSource(src.id)}
                  className="shrink-0 self-start border border-[#191919] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#191919] transition hover:bg-[#191919] hover:text-[#F5F3EE] sm:self-center"
                >
                  Open Desk
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
            In Today&apos;s Edition
          </h2>
          <ol className="divide-y divide-[#DCD8D0] border-y border-[#DCD8D0]">
            {trendingTopics.length > 0 ? (
              trendingTopics.map((topic, idx) => (
                <li key={topic.category}>
                  <button
                    type="button"
                    onClick={() => onExploreCategory(topic.category)}
                    className="flex w-full items-baseline justify-between py-3.5 text-left transition hover:text-[#E4573D]"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-serif text-sm italic text-[#77736C]">
                        0{idx + 1}
                      </span>
                      <span className="font-serif text-lg font-medium text-[#191919]">
                        {topic.category}
                      </span>
                    </span>
                    <span className="text-xs text-[#77736C]">{topic.count}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="py-4 text-sm text-[#77736C]">Edition index loading...</li>
            )}
          </ol>
        </div>
      </section>

      {/* Latest Stories Preview */}
      {latestArticles.length > 0 && (
        <section className="border-t border-[#DCD8D0] pt-10">
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
            Recent Highlights
          </h2>
          <div>
            {latestArticles.slice(0, 3).map((article, idx) => (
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
    </div>
  );
}
