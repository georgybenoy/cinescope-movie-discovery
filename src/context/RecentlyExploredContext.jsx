import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const RecentlyExploredContext = createContext(null);

const RECENT_STORAGE_KEY = 'cinescope_recently_explored';
const INITIAL_RECENT = [];
const MAX_RECENT_ITEMS = 10;

export function RecentlyExploredProvider({ children }) {
  const [recentMovies, setRecentMovies] = useLocalStorage(RECENT_STORAGE_KEY, INITIAL_RECENT);

  const recordExplored = useCallback(
    (movie) => {
      if (!movie?.imdbID) return;
      const entry = {
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Type: movie.Type || 'movie',
        Poster: movie.Poster || 'N/A',
        imdbRating: movie.imdbRating && movie.imdbRating !== 'N/A' ? movie.imdbRating : undefined,
      };

      setRecentMovies((prev) => {
        const filtered = prev.filter((item) => item.imdbID !== entry.imdbID);
        return [entry, ...filtered].slice(0, MAX_RECENT_ITEMS);
      });
    },
    [setRecentMovies]
  );

  const clearRecent = useCallback(() => {
    setRecentMovies([]);
  }, [setRecentMovies]);

  const value = useMemo(
    () => ({
      recentMovies,
      recordExplored,
      clearRecent,
    }),
    [recentMovies, recordExplored, clearRecent]
  );

  return (
    <RecentlyExploredContext.Provider value={value}>
      {children}
    </RecentlyExploredContext.Provider>
  );
}

export function useRecentlyExplored() {
  const ctx = useContext(RecentlyExploredContext);
  if (!ctx) {
    throw new Error('useRecentlyExplored must be used within a RecentlyExploredProvider');
  }
  return ctx;
}
