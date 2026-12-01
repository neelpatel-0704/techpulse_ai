import { NavLink } from 'react-router-dom';
import {
  Bookmark,
  Compass,
  Cpu,
  Home,
  Info,
  Layers,
  Rocket,
  Smartphone,
  Zap,
} from 'lucide-react';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/about', label: 'About', icon: Info },
];

const CATEGORY_ITEMS = [
  { key: 'All', label: 'All News', icon: Layers },
  { key: 'AI', label: 'AI News', icon: Zap },
  { key: 'Startups', label: 'Startups', icon: Rocket },
  { key: 'Gadgets', label: 'Gadgets', icon: Smartphone },
  { key: 'Technology', label: 'Technology', icon: Cpu },
];

export default function Sidebar({
  selectedCategory,
  onSelectCategory,
  bookmarkCount = 0,
  onNavigate,
}) {
  return (
    <aside className="flex h-full flex-col justify-between px-4 py-6">
      <div>
        {/* Brand */}
        <NavLink
          to="/"
          onClick={() => onNavigate?.()}
          className="mb-8 flex items-center gap-3 px-2"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-600/25">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              TechPulse <span className="text-blue-400">AI</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              60-Word Tech Briefs
            </div>
          </div>
        </NavLink>

        {/* Primary Nav */}
        <nav className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => onNavigate?.()}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600/15 text-blue-400'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.to === '/bookmarks' && bookmarkCount > 0 && (
                  <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[11px] font-semibold text-blue-300">
                    {bookmarkCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Categories */}
        <div className="mt-8">
          <div className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Categories
          </div>
          <div className="space-y-1">
            {CATEGORY_ITEMS.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    onSelectCategory?.(cat.key);
                    onNavigate?.();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-white/[0.08] text-white'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`}
                  />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#111318] p-3.5 text-xs text-slate-400">
        <div className="font-medium text-slate-200">Auto-Sync Active</div>
        <p className="mt-1 leading-relaxed text-slate-500">
          RSS feeds & Gemini AI summaries update every 30 minutes.
        </p>
      </div>
    </aside>
  );
}
