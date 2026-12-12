import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Compass,
  History,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import MovieCardSkeleton from '../components/MovieCardSkeleton';
import PosterImage from '../components/PosterImage';
import SearchBar from '../components/SearchBar';
import StatusBanner from '../components/StatusBanner';
import { useRecentlyExplored } from '../context/RecentlyExploredContext';
import { useWatchlist } from '../context/WatchlistContext';
import { getCuratedMovies } from '../services/omdbApi';
import { CURATED_COLLECTIONS, FEATURED_MOVIE_IDS, POPULAR_SEARCHES } from '../utils/curatedData';
import { hasOmdbValue, splitOmdbList } from '../utils/formatters';

export default function HomePage() {
  const navigate = useNavigate();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { recentMovies, clearRecent } = useRecentlyExplored();

  const [heroQuery, setHeroQuery] = useState('');
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState(null);

  const [activeCollectionId, setActiveCollectionId] = useState(CURATED_COLLECTIONS[0].id);
  const [curatedMovies, setCuratedMovies] = useState([]);
  const [curatedLoading, setCuratedLoading] = useState(true);
  const [curatedError, setCuratedError] = useState(null);

  const activeCollection =
    CURATED_COLLECTIONS.find((c) => c.id === activeCollectionId) || CURATED_COLLECTIONS[0];

  // Fetch featured films for the hero showcase
  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function loadFeatured() {
      setFeaturedLoading(true);
      setFeaturedError(null);
      const { movies, error } = await getCuratedMovies(FEATURED_MOVIE_IDS, {
        signal: controller.signal,
      });
      if (!ignore) {
        setFeaturedMovies(movies);
        setFeaturedError(error);
        setFeaturedLoading(false);
      }
    }

    loadFeatured();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, []);

  // Fetch curated discovery collection when active tab changes
  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function loadCurated() {
      setCuratedLoading(true);
      setCuratedError(null);
      const { movies, error } = await getCuratedMovies(activeCollection.ids, {
        signal: controller.signal,
      });
      if (!ignore) {
        setCuratedMovies(movies);
        setCuratedError(error);
        setCuratedLoading(false);
      }
    }

    loadCurated();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [activeCollection]);

  const handleHeroSearchSubmit = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      navigate('/discover');
      return;
    }
    navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
  };

  const activeFeatured = featuredMovies[activeFeaturedIndex] || null;
  const featuredGenres = activeFeatured ? splitOmdbList(activeFeatured.Genre).slice(0, 3) : [];
  const featuredSaved = activeFeatured ? isInWatchlist(activeFeatured.imdbID) : false;

  return (
    <div className="pb-16">
      {/* Cinematic Hero Section */}
      <section className="relative overflow-hidden border-b border-white/8 bg-[#09090b]">
        {/* Backdrop poster aura when featured movie is loaded */}
        {activeFeatured && hasOmdbValue(activeFeatured.Poster) ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <img
              src={activeFeatured.Poster}
              alt=""
              className="h-full w-full scale-110 object-cover opacity-20 blur-3xl saturate-125 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/85 to-[#09090b]/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b]/80" />
          </div>
        ) : (
          <div className="cinema-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />
        )}

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Search + Featured Copy */}
            <div className="space-y-8 lg:col-span-7">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Personal Cinema Discovery Library</span>
                </div>

                {featuredLoading ? (
                  <div className="space-y-3 pt-2" aria-hidden="true">
                    <div className="h-11 w-3/4 animate-pulse rounded-xl bg-white/10" />
                    <div className="h-5 w-1/2 animate-pulse rounded-lg bg-white/8" />
                    <div className="h-16 w-full animate-pulse rounded-xl bg-white/6" />
                  </div>
                ) : activeFeatured ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm text-zinc-300">
                      <span className="rounded-md border border-white/12 bg-white/6 px-2 py-0.5 text-xs font-semibold text-amber-300">
                        Featured Title
                      </span>
                      {hasOmdbValue(activeFeatured.Year) && <span>{activeFeatured.Year}</span>}
                      {hasOmdbValue(activeFeatured.Runtime) && (
                        <span className="inline-flex items-center gap-1 text-zinc-400">
                          <Clock className="h-3.5 w-3.5" />
                          {activeFeatured.Runtime}
                        </span>
                      )}
                      {hasOmdbValue(activeFeatured.imdbRating) && (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {activeFeatured.imdbRating}
                        </span>
                      )}
                    </div>

                    <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                      {activeFeatured.Title}
                    </h1>

                    {featuredGenres.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {featuredGenres.map((genre) => (
                          <span
                            key={genre}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    )}

                    {hasOmdbValue(activeFeatured.Plot) && (
                      <p className="max-w-2xl line-clamp-3 text-base leading-relaxed text-zinc-300 sm:text-lg">
                        {activeFeatured.Plot}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        to={`/movie/${activeFeatured.imdbID}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-zinc-950 transition-all hover:bg-amber-300 active:scale-[0.98]"
                      >
                        Explore Details
                        <ArrowRight className="h-4 w-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => toggleWatchlist(activeFeatured)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all ${
                          featuredSaved
                            ? 'border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
                            : 'border-white/15 bg-white/6 text-zinc-100 hover:border-white/25 hover:bg-white/10'
                        }`}
                      >
                        {featuredSaved ? (
                          <>
                            <Check className="h-4 w-4 text-amber-300" />
                            In Watchlist
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4" />
                            Add to Watchlist
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                      Discover cinema worth keeping.
                    </h1>
                    <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                      Search thousands of films, series, and episodes through the OMDb library, inspect
                      full cast and production credits, and build your personal screening watchlist.
                    </p>
                  </div>
                )}
              </div>

              {/* Prominent Hero Search Bar */}
              <div className="space-y-3 pt-2">
                <SearchBar
                  value={heroQuery}
                  onChange={setHeroQuery}
                  onClear={() => setHeroQuery('')}
                  onSubmit={handleHeroSearchSubmit}
                  placeholder="Search by film, series, or episode title..."
                  size="hero"
                  showSubmitButton
                  submitLabel="Search"
                />

                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                  <span className="text-zinc-500">Try searching:</span>
                  {POPULAR_SEARCHES.slice(0, 5).map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => navigate(`/discover?q=${encodeURIComponent(term)}`)}
                      className="rounded-lg border border-white/8 bg-white/4 px-2.5 py-1 text-zinc-300 transition-colors hover:border-amber-400/40 hover:text-amber-300"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Featured Poster Showcase */}
            <div className="lg:col-span-5">
              {featuredLoading ? (
                <div className="mx-auto aspect-[2/3] w-full max-w-[330px] animate-pulse rounded-3xl border border-white/10 bg-zinc-900" />
              ) : activeFeatured ? (
                <div className="mx-auto max-w-[340px] space-y-4">
                  <Link
                    to={`/movie/${activeFeatured.imdbID}`}
                    className="group relative block aspect-[2/3] overflow-hidden rounded-3xl border border-white/15 bg-zinc-900 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] transition-transform duration-500 hover:-translate-y-1"
                  >
                    <PosterImage
                      src={activeFeatured.Poster}
                      alt={`${activeFeatured.Title} poster`}
                      loading="eager"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-zinc-200">
                      <span className="font-medium">{activeFeatured.Director}</span>
                      <span className="rounded-full bg-black/70 px-2.5 py-1 text-amber-300 backdrop-blur-md">
                        View details
                      </span>
                    </div>
                  </Link>

                  {featuredMovies.length > 1 && (
                    <div className="flex items-center justify-center gap-2">
                      {featuredMovies.map((item, idx) => {
                        const isActive = idx === activeFeaturedIndex;
                        return (
                          <button
                            key={item.imdbID}
                            type="button"
                            onClick={() => setActiveFeaturedIndex(idx)}
                            aria-label={`Show featured film ${item.Title}`}
                            className={`h-2 rounded-full transition-all ${
                              isActive
                                ? 'w-8 bg-amber-400'
                                : 'w-2.5 bg-white/20 hover:bg-white/40'
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mx-auto flex aspect-[2/3] w-full max-w-[330px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#121318] p-8 text-center">
                  <Compass className="mb-3 h-10 w-10 text-amber-400/80" />
                  <p className="font-display text-lg font-semibold text-zinc-100">
                    Ready to explore
                  </p>
                  <p className="mt-2 text-sm text-zinc-400">
                    Connect your OMDb API key to preview featured films and search the live catalog.
                  </p>
                </div>
              )}
            </div>
          </div>

          {featuredError && featuredError.code !== curatedError?.code && (
            <div className="mt-8">
              <StatusBanner error={featuredError} compact />
            </div>
          )}
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-12 sm:px-6 lg:px-8">
        {/* Curated Discovery Section */}
        <section aria-labelledby="curated-heading">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="curated-heading" className="font-display text-2xl font-bold text-white sm:text-3xl">
                Curated Discovery
              </h2>
              <p className="mt-1 text-sm text-zinc-400">{activeCollection.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Curated collections">
              {CURATED_COLLECTIONS.map((col) => {
                const active = col.id === activeCollectionId;
                return (
                  <button
                    key={col.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCollectionId(col.id)}
                    className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                      active
                        ? 'bg-amber-400 text-zinc-950 shadow-sm shadow-amber-500/20'
                        : 'border border-white/10 bg-[#121318] text-zinc-300 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {col.label}
                  </button>
                );
              })}
            </div>
          </div>

          {curatedLoading ? (
            <MovieCardSkeleton count={5} />
          ) : curatedError && curatedMovies.length === 0 ? (
            <StatusBanner error={curatedError} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
              {curatedMovies.map((movie) => (
                <MovieCard key={movie.imdbID} movie={movie} />
              ))}
            </div>
          )}
        </section>

        {/* Recently Explored Movies Section */}
        <section aria-labelledby="recent-heading">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#121318] text-amber-400">
                <History className="h-5 w-5" />
              </div>
              <div>
                <h2 id="recent-heading" className="font-display text-2xl font-bold text-white">
                  Recently Explored
                </h2>
                <p className="text-sm text-zinc-400">
                  Titles you opened recently are saved locally for quick return.
                </p>
              </div>
            </div>

            {recentMovies.length > 0 && (
              <button
                type="button"
                onClick={clearRecent}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#121318] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-red-400/40 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear history
              </button>
            )}
          </div>

          {recentMovies.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
              {recentMovies.map((movie) => (
                <MovieCard key={movie.imdbID} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-white/12 bg-[#121318]/60 p-6 text-center sm:flex-row sm:text-left">
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-zinc-200">
                  No explored titles yet
                </p>
                <p className="text-sm text-zinc-400">
                  Open any movie or series detail page and it will appear here automatically.
                </p>
              </div>
              <Link
                to="/discover"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/12 px-4 py-2.5 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-400/20"
              >
                <Compass className="h-4 w-4" />
                Browse Discover
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
