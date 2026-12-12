import { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Film, SearchX } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import MovieCardSkeleton from '../components/MovieCardSkeleton';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import StatusBanner from '../components/StatusBanner';
import { useDebounce } from '../hooks/useDebounce';
import { searchMovies } from '../services/omdbApi';
import { MEDIA_TYPE_FILTERS, POPULAR_SEARCHES } from '../utils/curatedData';

export default function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const urlType = searchParams.get('type') || '';
  const urlPage = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [inputQuery, setInputQuery] = useState(urlQuery);
  const debouncedQuery = useDebounce(inputQuery, 450);
  const isUserEditingRef = useRef(false);

  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  // Sync controlled input when URL changes via browser history or navbar search
  useEffect(() => {
    isUserEditingRef.current = false;
    setInputQuery(urlQuery);
  }, [urlQuery]);

  const handleInputChange = useCallback((nextValue) => {
    isUserEditingRef.current = true;
    setInputQuery(nextValue);
  }, []);

  // Update URL params only when the user edits Discover's search input and debounce settles
  useEffect(() => {
    if (!isUserEditingRef.current) return;
    if (debouncedQuery !== inputQuery) return;
    const trimmedInput = debouncedQuery.trim();
    const trimmedUrl = urlQuery.trim();
    if (trimmedInput === trimmedUrl) return;

    isUserEditingRef.current = false;
    const next = new URLSearchParams(searchParams);
    if (trimmedInput) {
      next.set('q', trimmedInput);
    } else {
      next.delete('q');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [debouncedQuery, inputQuery, urlQuery, searchParams, setSearchParams]);

  // Execute OMDb search whenever active URL query/type/page changes
  useEffect(() => {
    const trimmed = urlQuery.trim();
    if (!trimmed) {
      setMovies([]);
      setTotalResults(0);
      setTotalPages(0);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let ignore = false;

    async function runSearch() {
      setLoading(true);
      setError(null);

      try {
        const result = await searchMovies({
          query: trimmed,
          type: urlType,
          page: urlPage,
          signal: controller.signal,
        });

        if (!ignore) {
          setMovies(result.movies);
          setTotalResults(result.totalResults);
          setTotalPages(result.totalPages);
        }
      } catch (err) {
        if (!ignore && err.name !== 'AbortError') {
          setMovies([]);
          setTotalResults(0);
          setTotalPages(0);
          setError(err);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    runSearch();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [urlQuery, urlType, urlPage, reloadToken]);

  const handleClearSearch = useCallback(() => {
    setInputQuery('');
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('page');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleImmediateSubmit = (value) => {
    const trimmed = value.trim();
    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set('q', trimmed);
    } else {
      next.delete('q');
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleTypeChange = (nextType) => {
    const next = new URLSearchParams(searchParams);
    if (nextType) {
      next.set('type', nextType);
    } else {
      next.delete('type');
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const handlePageChange = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSuggestion = (term) => {
    setInputQuery(term);
    const next = new URLSearchParams(searchParams);
    next.set('q', term);
    next.set('page', '1');
    setSearchParams(next);
  };

  const hasQuery = Boolean(urlQuery.trim());

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Search Controls */}
      <div className="mb-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
            <Compass className="h-4 w-4" />
            <span>OMDb Catalog Search</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Discover Movies & Series
          </h1>
          <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
            Search the full OMDb archive with instant debounced lookup, media type filters, and
            paginated results.
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="w-full lg:max-w-xl">
            <SearchBar
              value={inputQuery}
              onChange={handleInputChange}
              onClear={handleClearSearch}
              onSubmit={handleImmediateSubmit}
              placeholder="Search titles (e.g. Batman, Dune, Severance)..."
              autoFocus={!hasQuery}
            />
          </div>

          {/* Media Type Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by media type"
          >
            {MEDIA_TYPE_FILTERS.map((filter) => {
              const active = urlType === filter.value;
              return (
                <button
                  key={filter.label}
                  type="button"
                  onClick={() => handleTypeChange(filter.value)}
                  aria-pressed={active}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                    active
                      ? 'bg-amber-400 text-zinc-950 shadow-sm shadow-amber-500/20'
                      : 'border border-white/10 bg-[#121318] text-zinc-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Header Summary */}
      {hasQuery && !loading && !error && movies.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-400">
          <p>
            Showing results for <span className="font-semibold text-zinc-100">"{urlQuery}"</span>
            {urlType ? (
              <span>
                {' '}
                in <span className="capitalize text-amber-300">{urlType}</span>
              </span>
            ) : null}
          </p>
          <p className="text-zinc-500">{totalResults.toLocaleString()} titles found</p>
        </div>
      )}

      {/* States: Loading / Error / Empty Query / No Results / Grid */}
      {loading ? (
        <MovieCardSkeleton count={10} />
      ) : error ? (
        <StatusBanner error={error} onRetry={() => setReloadToken((n) => n + 1)} />
      ) : !hasQuery ? (
        <div className="rounded-3xl border border-white/8 bg-[#121318]/70 px-6 py-14 text-center sm:px-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10 text-amber-400">
            <Film className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">Start typing to search</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
            Enter a movie, series, or episode title above, or pick one of these popular queries to
            explore right away.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleQuickSuggestion(term)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:bg-amber-400/10 hover:text-amber-300"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-3xl border border-white/8 bg-[#121318]/70 px-6 py-14 text-center sm:px-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-zinc-400">
            <SearchX className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">No matching titles found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
            No results matched <span className="text-zinc-200">"{urlQuery}"</span>
            {urlType ? ` under the ${urlType} filter` : ''}. Check your spelling or broaden your
            search.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {urlType && (
              <button
                type="button"
                onClick={() => handleTypeChange('')}
                className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
              >
                Show All Types
              </button>
            )}
            <button
              type="button"
              onClick={handleClearSearch}
              className="rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              Clear Search
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((movie) => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>

          <Pagination
            currentPage={urlPage}
            totalPages={totalPages}
            totalResults={totalResults}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
