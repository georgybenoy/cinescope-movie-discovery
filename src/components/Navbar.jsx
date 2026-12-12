import { useState } from 'react';
import { Bookmark, Compass, Film, Home, Menu, Search, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';

export default function Navbar() {
  const { watchlistCount } = useWatchlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) {
      navigate('/discover');
    } else {
      navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
    }
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-white/10 text-amber-300'
        : 'text-zinc-300 hover:bg-white/6 hover:text-zinc-100'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[#09090b]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-zinc-100 transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/12 text-amber-400 shadow-inner">
            <Film className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            Cine<span className="text-amber-400">Scope</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="h-4 w-4" />
            Home
          </NavLink>
          <NavLink to="/discover" className={navLinkClass}>
            <Compass className="h-4 w-4" />
            Discover
          </NavLink>
          <NavLink to="/watchlist" className={navLinkClass}>
            <Bookmark className="h-4 w-4" />
            <span>Watchlist</span>
            {watchlistCount > 0 && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-zinc-950">
                {watchlistCount}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Desktop Quick Search */}
        <form onSubmit={handleQuickSearch} className="hidden w-64 lg:block" role="search">
          <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 transition-colors focus-within:border-amber-400/50 focus-within:bg-white/8">
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Quick title search..."
              aria-label="Quick title search"
              className="w-full bg-transparent px-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            />
            {quickQuery && (
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                aria-label="Clear quick search"
                className="text-zinc-400 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/watchlist"
            aria-label="Watchlist"
            className="relative flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-medium text-zinc-200"
          >
            <Bookmark className="h-4 w-4 text-amber-400" />
            {watchlistCount > 0 && (
              <span className="text-xs font-bold text-amber-300">{watchlistCount}</span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/8 bg-[#0c0d11] px-4 py-4 md:hidden">
          <form onSubmit={handleQuickSearch} className="mb-3" role="search">
            <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search movies or series..."
                className="w-full bg-transparent px-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </form>

          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <Home className="h-4 w-4" />
              Home
            </NavLink>
            <NavLink to="/discover" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <Compass className="h-4 w-4" />
              Discover
            </NavLink>
            <NavLink to="/watchlist" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <Bookmark className="h-4 w-4" />
              Watchlist ({watchlistCount})
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
