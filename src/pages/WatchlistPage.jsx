import { useMemo, useState } from 'react';
import { Bookmark, Compass, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { useWatchlist } from '../context/WatchlistContext';
import { MEDIA_TYPE_FILTERS } from '../utils/curatedData';

export default function WatchlistPage() {
  const { watchlist, watchlistCount, clearWatchlist } = useWatchlist();
  const [typeFilter, setTypeFilter] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredWatchlist = useMemo(() => {
    if (!typeFilter) return watchlist;
    return watchlist.filter((item) => (item.Type || '').toLowerCase() === typeFilter);
  }, [watchlist, typeFilter]);

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearWatchlist();
    setConfirmClear(false);
    setTypeFilter('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
            <Bookmark className="h-4 w-4" />
            <span>Saved Screening List</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your Watchlist
          </h1>
          <p className="text-sm text-zinc-400 sm:text-base">
            {watchlistCount === 0
              ? 'Save movies, series, and episodes to revisit anytime.'
              : `${watchlistCount} ${watchlistCount === 1 ? 'title' : 'titles'} saved locally in your browser.`}
          </p>
        </div>

        {watchlistCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {confirmClear ? (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-1.5">
                <span className="px-2 text-xs font-medium text-red-200">Clear all saved?</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-400"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121318] px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:border-red-400/40 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
                Clear Watchlist
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {watchlistCount === 0 ? (
        <div className="rounded-3xl border border-white/8 bg-[#121318]/75 px-6 py-16 text-center sm:px-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10 text-amber-400">
            <Bookmark className="h-8 w-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">Your watchlist is empty</h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-zinc-400">
            Browse the catalog and click the bookmark button on any movie, series, or episode to
            keep track of what you want to watch next.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/discover"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
            >
              <Compass className="h-4 w-4" />
              Discover Movies
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              Back to Home
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Type filter pills */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter watchlist by type">
            {MEDIA_TYPE_FILTERS.map((filter) => {
              const active = typeFilter === filter.value;
              return (
                <button
                  key={filter.label}
                  type="button"
                  onClick={() => setTypeFilter(filter.value)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                    active
                      ? 'bg-amber-400 text-zinc-950'
                      : 'border border-white/10 bg-[#121318] text-zinc-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {filteredWatchlist.length === 0 ? (
            <div className="rounded-2xl border border-white/8 bg-[#121318]/60 p-10 text-center">
              <p className="font-display text-lg font-semibold text-zinc-200">
                No saved {typeFilter} titles
              </p>
              <button
                type="button"
                onClick={() => setTypeFilter('')}
                className="mt-4 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
              >
                Show All Saved Titles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
              {filteredWatchlist.map((movie) => (
                <MovieCard key={movie.imdbID} movie={movie} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
