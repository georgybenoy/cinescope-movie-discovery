import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onClear,
  onSubmit,
  placeholder = 'Search movies, series, or episodes...',
  size = 'standard',
  autoFocus = false,
  submitLabel = 'Search',
  showSubmitButton = false,
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  const isHero = size === 'hero';

  return (
    <form onSubmit={handleFormSubmit} className="relative w-full" role="search">
      <div
        className={`group flex items-center rounded-2xl border border-white/12 bg-[#121318]/90 backdrop-blur-xl transition-all duration-200 focus-within:border-amber-400/60 focus-within:bg-[#15171e] focus-within:shadow-[0_0_0_4px_rgba(229,169,60,0.12)] ${
          isHero ? 'p-1.5 pl-4 sm:p-2 sm:pl-5' : 'px-3.5 py-2.5'
        }`}
      >
        <Search
          className={`shrink-0 text-zinc-400 transition-colors group-focus-within:text-amber-400 ${
            isHero ? 'h-5 w-5' : 'h-4 w-4'
          }`}
        />

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-label={placeholder}
          className={`w-full bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none ${
            isHero ? 'px-3.5 py-2.5 text-base sm:text-lg' : 'px-3 py-1 text-sm sm:text-base'
          }`}
        />

        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {showSubmitButton && (
          <button
            type="submit"
            className={`shrink-0 rounded-xl bg-amber-400 font-semibold text-zinc-950 transition-all hover:bg-amber-300 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              isHero ? 'px-5 py-2.5 text-sm sm:px-6 sm:text-base' : 'px-4 py-2 text-sm'
            }`}
          >
            {submitLabel}
          </button>
        )}
      </div>
    </form>
  );
}
