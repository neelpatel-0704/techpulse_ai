import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, RefreshCw, Search, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Latest' },
  { to: '/explore', label: 'Explore' },
  { to: '/bookmarks', label: 'Saved' },
  { to: '/about', label: 'About' },
];

function getEditionDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function Header({
  searchQuery,
  onSearchChange,
  onRefresh,
  isRefreshing,
  onOpenMobileMenu,
  bookmarkCount = 0,
}) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(Boolean(searchQuery));

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCD8D0] bg-[#F5F3EE]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Top Edition Strip (Desktop / Tablet) */}
        <div className="hidden items-center justify-between border-b border-[#DCD8D0]/80 py-2 text-[11px] uppercase tracking-[0.14em] text-[#77736C] sm:flex">
          <div className="flex items-center gap-3">
            <span>{getEditionDate()}</span>
            <span className="text-[#DCD8D0]">|</span>
            <span>Technology · Ideas · Innovation</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#4F5D4E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E4573D]" />
              Live Edition
            </span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 font-medium text-[#191919] transition hover:text-[#E4573D] disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Updating...' : 'Refresh Edition'}</span>
            </button>
          </div>
        </div>

        {/* Main Masthead Row */}
        <div className="flex h-16 items-center justify-between gap-4 sm:h-[72px]">
          {/* Mobile Menu + Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open menu"
              className="-ml-1 p-2 text-[#191919] transition hover:text-[#E4573D] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <NavLink to="/" className="group flex items-baseline gap-2">
              <span className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#191919] sm:text-[32px]">
                TECHPULSE
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E4573D]">
                AI
              </span>
            </NavLink>
          </div>

          {/* Desktop Horizontal Navigation */}
          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium tracking-wide transition-colors ${
                    isActive
                      ? 'text-[#191919] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#E4573D]'
                      : 'text-[#77736C] hover:text-[#191919]'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.to === '/bookmarks' && bookmarkCount > 0 && (
                  <span className="ml-1.5 text-[11px] font-normal text-[#77736C]">
                    ({bookmarkCount})
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls: Integrated Editorial Search + Mobile Refresh */}
          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#77736C]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search stories..."
                aria-label="Search articles"
                className="w-44 border-b border-[#DCD8D0] bg-transparent py-1.5 pl-5 pr-6 text-sm text-[#191919] placeholder-[#77736C] outline-none transition-all focus:w-60 focus:border-[#191919] lg:w-52 lg:focus:w-64"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#77736C] hover:text-[#191919]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Mobile search toggle & refresh */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="p-2 text-[#191919] transition hover:text-[#E4573D] sm:hidden"
            >
              {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              aria-label="Refresh feed"
              className="p-2 text-[#191919] transition hover:text-[#E4573D] disabled:opacity-50 sm:hidden"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Row */}
        {mobileSearchOpen && (
          <div className="border-t border-[#DCD8D0] py-2.5 sm:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736C]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search AI, startups, gadgets..."
                aria-label="Search articles"
                autoFocus
                className="w-full bg-transparent py-1 pl-6 pr-7 text-sm text-[#191919] placeholder-[#77736C] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#77736C]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
