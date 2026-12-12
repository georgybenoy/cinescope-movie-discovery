import { Bookmark, Check, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import { formatMediaType, hasOmdbValue } from '../utils/formatters';
import PosterImage from './PosterImage';

export default function MovieCard({ movie }) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(movie.imdbID);
  const typeLabel = formatMediaType(movie.Type);

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(movie);
  };

  return (
    <Link
      to={`/movie/${movie.imdbID}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#121318] transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/35 hover:shadow-[0_20px_45px_-18px_rgba(0,0,0,0.85)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        <PosterImage
          src={movie.Poster}
          alt={`${movie.Title} poster`}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Subtle bottom scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#121318] via-[#121318]/40 to-transparent" />

        {/* Type badge */}
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-medium tracking-wide text-zinc-200 backdrop-blur-md">
          {typeLabel}
        </span>

        {/* Quick watchlist toggle */}
        <button
          type="button"
          onClick={handleWatchlistClick}
          aria-label={saved ? `Remove ${movie.Title} from watchlist` : `Add ${movie.Title} to watchlist`}
          title={saved ? 'In Watchlist (click to remove)' : 'Add to Watchlist'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
            saved
              ? 'border-amber-400/60 bg-amber-400 text-zinc-950 shadow-md shadow-amber-500/20'
              : 'border-white/15 bg-black/65 text-zinc-100 hover:border-amber-400/50 hover:bg-black/85 hover:text-amber-300'
          }`}
        >
          {saved ? <Check className="h-4 w-4 stroke-[2.5]" /> : <Bookmark className="h-4 w-4" />}
        </button>

        {/* Optional IMDb rating pill when available */}
        {hasOmdbValue(movie.imdbRating) && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full border border-white/10 bg-black/75 px-2.5 py-1 text-xs font-semibold text-amber-300 backdrop-blur-md">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{movie.imdbRating}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3.5 sm:p-4">
        <h3 className="font-display line-clamp-2 text-[15px] font-semibold leading-snug text-zinc-100 transition-colors group-hover:text-amber-300">
          {movie.Title}
        </h3>
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>{hasOmdbValue(movie.Year) ? movie.Year : 'Year N/A'}</span>
          <span className="text-zinc-500">{typeLabel}</span>
        </div>
      </div>
    </Link>
  );
}
