import { AnimatePresence, motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Latest Edition' },
  { to: '/explore', label: 'Explore' },
  { to: '/bookmarks', label: 'Saved Stories' },
  { to: '/about', label: 'About' },
];

const CATEGORIES = ['All', 'AI', 'Startups', 'Gadgets', 'Technology'];

export default function MobileNav({
  isOpen,
  onClose,
  selectedCategory,
  onSelectCategory,
  bookmarkCount = 0,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#191919]/35 backdrop-blur-[2px] lg:hidden"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-[#DCD8D0] bg-[#F5F3EE] px-6 py-6 lg:hidden"
          >
            <div>
              <div className="mb-8 flex items-center justify-between border-b border-[#DCD8D0] pb-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-serif text-xl font-bold tracking-tight text-[#191919]">
                    TECHPULSE
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E4573D]">
                    AI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="p-1 text-[#77736C] hover:text-[#191919]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-2.5 text-base font-medium transition ${
                        isActive
                          ? 'text-[#E4573D]'
                          : 'text-[#191919] hover:text-[#E4573D]'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    {item.to === '/bookmarks' && bookmarkCount > 0 && (
                      <span className="text-xs text-[#77736C]">({bookmarkCount})</span>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-8 border-t border-[#DCD8D0] pt-6">
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#77736C]">
                  Sections
                </div>
                <div className="space-y-1">
                  {CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => {
                          onSelectCategory?.(category);
                          onClose();
                        }}
                        className={`block w-full py-2 text-left text-sm transition ${
                          isActive
                            ? 'font-semibold text-[#E4573D]'
                            : 'text-[#191919] hover:text-[#E4573D]'
                        }`}
                      >
                        {category === 'All' ? 'All Sections' : category}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-[#DCD8D0] pt-4 text-xs leading-relaxed text-[#77736C]">
              Concise 60-word briefs curated from TechCrunch, The Verge &amp; WIRED.
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
