import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const WatchlistContext = createContext(null);

const WATCHLIST_STORAGE_KEY = 'cinescope_watchlist';
const INITIAL_WATCHLIST = [];

/**
 * Normalizes a movie object before saving so both Search items and Detail items share a consistent shape.
 */
function normalizeWatchlistItem(movie) {
  return {
    imdbID: movie.imdbID,
    Title: movie.Title,
    Year: movie.Year,
    Type: movie.Type || 'movie',
    Poster: movie.Poster || 'N/A',
    imdbRating: movie.imdbRating && movie.imdbRating !== 'N/A' ? movie.imdbRating : undefined,
    Genre: movie.Genre && movie.Genre !== 'N/A' ? movie.Genre : undefined,
    addedAt: Date.now(),
  };
}

export function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useLocalStorage(WATCHLIST_STORAGE_KEY, INITIAL_WATCHLIST);

  const isInWatchlist = useCallback(
    (imdbID) => watchlist.some((item) => item.imdbID === imdbID),
    [watchlist]
  );

  const addToWatchlist = useCallback(
    (movie) => {
      if (!movie?.imdbID) return;
      setWatchlist((prev) => {
        if (prev.some((item) => item.imdbID === movie.imdbID)) {
          return prev;
        }
        return [normalizeWatchlistItem(movie), ...prev];
      });
    },
    [setWatchlist]
  );

  const removeFromWatchlist = useCallback(
    (imdbID) => {
      setWatchlist((prev) => prev.filter((item) => item.imdbID !== imdbID));
    },
    [setWatchlist]
  );

  const toggleWatchlist = useCallback(
    (movie) => {
      if (!movie?.imdbID) return false;
      const exists = watchlist.some((item) => item.imdbID === movie.imdbID);
      if (exists) {
        removeFromWatchlist(movie.imdbID);
        return false;
      }
      addToWatchlist(movie);
      return true;
    },
    [watchlist, addToWatchlist, removeFromWatchlist]
  );

  const clearWatchlist = useCallback(() => {
    setWatchlist([]);
  }, [setWatchlist]);

  const value = useMemo(
    () => ({
      watchlist,
      watchlistCount: watchlist.length,
      isInWatchlist,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      clearWatchlist,
    }),
    [watchlist, isInWatchlist, addToWatchlist, removeFromWatchlist, toggleWatchlist, clearWatchlist]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return ctx;
}
