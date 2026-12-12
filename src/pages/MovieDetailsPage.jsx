import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Film,
  Globe,
  Languages,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PosterImage from '../components/PosterImage';
import StatusBanner from '../components/StatusBanner';
import { useRecentlyExplored } from '../context/RecentlyExploredContext';
import { useWatchlist } from '../context/WatchlistContext';
import { getMovieDetails } from '../services/omdbApi';
import { formatMediaType, hasOmdbValue, splitOmdbList } from '../utils/formatters';

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-[#121318]/80 p-4">
      <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-zinc-400">
        <Icon className="h-3.5 w-3.5 text-amber-400" />
        <span>{label}</span>
      </div>
      <p className="text-sm font-medium leading-relaxed text-zinc-100">
        {hasOmdbValue(value) ? value : 'Not available'}
      </p>
    </div>
  );
}

export default function MovieDetailsPage() {
  const { imdbID } = useParams();
  const navigate = useNavigate();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { recordExplored } = useRecentlyExplored();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function fetchDetails() {
      setLoading(true);
      setError(null);
      try {
        const data = await getMovieDetails(imdbID, {
          plot: 'full',
          signal: controller.signal,
        });
        if (!ignore) {
          setMovie(data);
          recordExplored(data);
        }
      } catch (err) {
        if (!ignore && err.name !== 'AbortError') {
          setMovie(null);
          setError(err);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchDetails();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [imdbID, reloadToken, recordExplored]);

  const saved = movie ? isInWatchlist(movie.imdbID) : false;
  const genres = movie ? splitOmdbList(movie.Genre) : [];

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/discover');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 h-9 w-28 animate-pulse rounded-xl bg-white/10" />
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="aspect-[2/3] w-full animate-pulse rounded-3xl bg-zinc-900" />
          </div>
          <div className="space-y-5 lg:col-span-8">
            <div className="h-12 w-3/4 animate-pulse rounded-xl bg-white/10" />
            <div className="h-6 w-1/2 animate-pulse rounded-lg bg-white/8" />
            <div className="h-32 w-full animate-pulse rounded-2xl bg-white/6" />
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-20 animate-pulse rounded-2xl bg-white/6" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleBack}
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121318] px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400/40 hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <StatusBanner
          error={error || { code: 'NOT_FOUND', message: 'Movie details could not be loaded.' }}
          onRetry={() => setReloadToken((n) => n + 1)}
        />

        <div className="mt-6">
          <Link
            to="/discover"
            className="inline-flex items-center gap-2 text-sm font-medium text-amber-300 hover:text-amber-200"
          >
            Return to Discover
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="relative overflow-hidden pb-16">
      {/* Ambient blurred backdrop */}
      {hasOmdbValue(movie.Poster) && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden" aria-hidden="true">
          <img
            src={movie.Poster}
            alt=""
            className="h-full w-full scale-110 object-cover opacity-20 blur-3xl saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/55 via-[#09090b]/85 to-[#09090b]" />
        </div>
      )}

      <div className="relative mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Back button */}
        <button
          type="button"
          onClick={handleBack}
          className="mb-8 inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#121318]/80 px-4 py-2 text-sm font-medium text-zinc-200 backdrop-blur-md transition-colors hover:border-amber-400/40 hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Poster Column */}
          <div className="lg:col-span-4">
            <div className="mx-auto max-w-sm overflow-hidden rounded-3xl border border-white/15 bg-zinc-900 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] lg:sticky lg:top-24">
              <PosterImage
                src={movie.Poster}
                alt={`${movie.Title} poster`}
                loading="eager"
                className="aspect-[2/3] w-full object-cover"
              />
            </div>
          </div>

          {/* Info Column */}
          <div className="space-y-8 lg:col-span-8">
            <div className="space-y-4">
              {/* Type & Rated Badges */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/12 px-3 py-1 text-amber-300">
                  <Film className="h-3.5 w-3.5" />
                  {formatMediaType(movie.Type)}
                </span>
                {hasOmdbValue(movie.Rated) && (
                  <span className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-zinc-200">
                    Rated {movie.Rated}
                  </span>
                )}
                {hasOmdbValue(movie.Year) && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-zinc-200">
                    <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                    {movie.Year}
                  </span>
                )}
                {hasOmdbValue(movie.Runtime) && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-zinc-200">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" />
                    {movie.Runtime}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {movie.Title}
              </h1>

              {/* Rating + Watchlist CTA row */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="flex items-center gap-2.5 rounded-2xl border border-white/12 bg-[#121318]/90 px-4 py-2.5">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="font-display text-xl font-bold text-white">
                        {hasOmdbValue(movie.imdbRating) ? movie.imdbRating : 'N/A'}
                      </span>
                      {hasOmdbValue(movie.imdbRating) && (
                        <span className="text-xs text-zinc-400">/ 10 IMDb</span>
                      )}
                    </div>
                    {hasOmdbValue(movie.imdbVotes) && (
                      <p className="text-[11px] text-zinc-500">{movie.imdbVotes} votes</p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(movie)}
                  className={`inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold transition-all active:scale-[0.98] ${
                    saved
                      ? 'border border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
                      : 'bg-amber-400 text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300'
                  }`}
                >
                  {saved ? (
                    <>
                      <Check className="h-4 w-4 text-amber-300" />
                      In Watchlist (Remove)
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      Add to Watchlist
                    </>
                  )}
                </button>
              </div>

              {/* Genres */}
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Plot Section */}
            <section className="rounded-3xl border border-white/10 bg-[#121318]/80 p-6">
              <h2 className="font-display mb-2.5 text-lg font-semibold text-white">Synopsis</h2>
              <p className="text-base leading-relaxed text-zinc-300">
                {hasOmdbValue(movie.Plot) ? movie.Plot : 'Plot summary is not available for this title.'}
              </p>
            </section>

            {/* Structured Credits & Facts */}
            <section className="grid gap-4 sm:grid-cols-2" aria-label="Production details">
              <DetailRow icon={UserCheck} label="Director" value={movie.Director} />
              <DetailRow icon={Users} label="Cast" value={movie.Actors} />
              <DetailRow icon={Languages} label="Language" value={movie.Language} />
              <DetailRow icon={Globe} label="Country" value={movie.Country} />
              <DetailRow icon={Award} label="Awards" value={movie.Awards} />
              <DetailRow icon={Clock} label="Runtime" value={movie.Runtime} />
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
