import { Compass, Film, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-400">
        <Film className="h-8 w-8" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">404</p>
      <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
        Reel not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
        The page you requested does not exist in CineScope. Return home or explore the OMDb catalog.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
        >
          <Home className="h-4 w-4" />
          Go Home
        </Link>
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#121318] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400/40 hover:text-amber-300"
        >
          <Compass className="h-4 w-4" />
          Discover
        </Link>
      </div>
    </div>
  );
}
