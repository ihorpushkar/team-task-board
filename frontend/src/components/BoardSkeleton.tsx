export function BoardsListSkeleton() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="skeleton h-32" />
      ))}
    </div>
  );
}

export function BoardDetailSkeleton() {
  return (
    <div>
      <div className="space-y-3">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-8 w-64" />
      </div>
      <div className="kanban-track mt-8">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="skeleton h-[420px] w-[min(100%,20rem)] shrink-0" />
        ))}
      </div>
    </div>
  );
}
