export function BoardsListSkeleton() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100"
        />
      ))}
    </div>
  );
}

export function BoardDetailSkeleton() {
  return (
    <div>
      <div className="mb-6 space-y-3">
        <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
        <div className="h-8 w-64 animate-pulse rounded bg-zinc-200" />
      </div>
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-[420px] w-72 shrink-0 animate-pulse rounded-xl bg-zinc-100"
          />
        ))}
      </div>
    </div>
  );
}
