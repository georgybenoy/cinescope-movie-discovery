export default function MovieCardSkeleton({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col overflow-hidden rounded-2xl border border-white/6 bg-[#121318]"
          aria-hidden="true"
        >
          <div className="aspect-[2/3] w-full animate-pulse bg-zinc-800/80" />
          <div className="space-y-2.5 p-4">
            <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-800/80" />
            <div className="flex justify-between">
              <div className="h-3 w-1/3 animate-pulse rounded bg-zinc-800/60" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-zinc-800/60" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
