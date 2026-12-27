export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2.5 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="grid grid-cols-12 gap-3">
          <div className="cc-skeleton col-span-1 h-9 rounded-lg" />
          <div className="cc-skeleton col-span-3 h-9 rounded-lg" />
          <div className="cc-skeleton col-span-3 h-9 rounded-lg" />
          <div className="cc-skeleton col-span-2 h-9 rounded-lg" />
          <div className="cc-skeleton col-span-3 h-9 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="cc-skeleton h-28 rounded-xl" />
      ))}
    </div>
  );
}
