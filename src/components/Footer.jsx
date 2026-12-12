import { Film } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/8 bg-[#09090b]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-zinc-300">
          <Film className="h-4 w-4 text-amber-400" />
          <span className="font-display font-semibold">CineScope</span>
          <span className="text-zinc-600">•</span>
          <span className="text-zinc-500">Movie Discovery Library</span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link to="/" className="transition-colors hover:text-zinc-200">
            Home
          </Link>
          <Link to="/discover" className="transition-colors hover:text-zinc-200">
            Discover
          </Link>
          <Link to="/watchlist" className="transition-colors hover:text-zinc-200">
            Watchlist
          </Link>
          <a
            href="https://www.omdbapi.com/"
            target="_blank"
            rel="noreferrer"
            className="text-zinc-400 transition-colors hover:text-amber-300"
          >
            Powered by OMDb API
          </a>
        </div>
      </div>
    </footer>
  );
}
