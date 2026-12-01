import { useState } from 'react';
import { Link } from 'react-router-dom';
import MobileNav from '../components/MobileNav';
import Header from '../components/Header';

export default function MainLayout({
  children,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onRefresh,
  isRefreshing,
  bookmarkCount,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F3EE] text-[#191919]">
      <MobileNav
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
        bookmarkCount={bookmarkCount}
      />

      <Header
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        bookmarkCount={bookmarkCount}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {children}
      </main>

      <footer className="border-t border-[#DCD8D0] bg-[#F5F3EE] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-4 px-4 text-xs text-[#77736C] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif text-base font-bold tracking-tight text-[#191919]">
              TECHPULSE
            </span>
            <span>Technology · Ideas · Innovation</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <span>Sources: TechCrunch · The Verge · WIRED</span>
            <Link to="/about" className="underline underline-offset-4 hover:text-[#191919]">
              Editorial Policy &amp; AI Disclaimer
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
