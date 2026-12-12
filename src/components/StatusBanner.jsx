import { AlertTriangle, KeyRound, RefreshCw, WifiOff } from 'lucide-react';

export default function StatusBanner({ error, onRetry, compact = false }) {
  if (!error) return null;

  const code = error.code || 'API_ERROR';
  const isAuthError = code === 'MISSING_KEY' || code === 'INVALID_KEY';
  const isNetworkError = code === 'NETWORK_ERROR';

  const Icon = isAuthError ? KeyRound : isNetworkError ? WifiOff : AlertTriangle;

  return (
    <div
      role="alert"
      className={`rounded-2xl border border-amber-500/25 bg-amber-500/8 ${
        compact ? 'p-4' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 text-amber-300">
            <Icon className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-base font-semibold text-zinc-100">
              {code === 'MISSING_KEY'
                ? 'OMDb API key not configured'
                : code === 'INVALID_KEY'
                  ? 'OMDb API key rejected'
                  : code === 'RATE_LIMIT'
                    ? 'API request limit reached'
                    : code === 'TOO_MANY_RESULTS'
                      ? 'Search term is too broad'
                      : 'Unable to load titles'}
            </h3>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-300">{error.message}</p>
            {isAuthError && (
              <p className="pt-1 text-xs text-zinc-400">
                Create a <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">.env</code> file
                from <code className="rounded bg-white/10 px-1.5 py-0.5">.env.example</code> and set{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">VITE_OMDB_API_KEY</code>,
                then restart the Vite dev server.
              </p>
            )}
          </div>
        </div>

        {onRetry && !isAuthError && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2 text-sm font-medium text-amber-200 transition-colors hover:bg-amber-400/25"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
