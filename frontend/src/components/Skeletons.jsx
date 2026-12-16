export function WardrobeCardSkeleton() {
  return (
    <div className="card overflow-hidden animate-pulse" aria-hidden="true">
      <div className="aspect-square w-full bg-rose-soft" />
      <div className="p-4 space-y-2.5">
        <div className="h-4 w-2/3 rounded bg-rose-muted" />
        <div className="h-3 w-1/2 rounded bg-rose-soft" />
        <div className="flex gap-1.5 pt-1">
          <div className="h-5 w-14 rounded-full bg-ivory" />
          <div className="h-5 w-16 rounded-full bg-ivory" />
        </div>
      </div>
    </div>
  );
}

export function OutfitCardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-5 md:grid-cols-3" aria-label="Loading outfit suggestions">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card p-5 space-y-4 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-5 w-20 rounded-full bg-rose-soft" />
            <div className="h-8 w-8 rounded-lg bg-rose-soft" />
          </div>
          <div className="h-6 w-3/4 rounded bg-rose-muted" />
          <div className="grid grid-cols-3 gap-2">
            <div className="aspect-square rounded-xl bg-ivory" />
            <div className="aspect-square rounded-xl bg-ivory" />
            <div className="aspect-square rounded-xl bg-ivory" />
          </div>
          <div className="h-16 w-full rounded-xl bg-sage-soft" />
          <div className="h-14 w-full rounded-xl bg-rose-soft" />
        </div>
      ))}
    </div>
  );
}

export function FestivalGridSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 animate-pulse" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div key={idx} className="card p-4 space-y-2.5">
          <div className="h-5 w-2/3 rounded bg-rose-muted" />
          <div className="h-3 w-1/2 rounded bg-rose-soft" />
          <div className="h-3 w-full rounded bg-ivory" />
        </div>
      ))}
    </div>
  );
}
