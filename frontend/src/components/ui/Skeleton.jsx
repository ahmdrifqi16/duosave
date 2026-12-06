const Skeleton = ({ className = 'h-4 w-full' }) => {
  return <div className={`animate-pulse rounded-xl bg-line/70 ${className}`} aria-hidden="true" />;
};

const SkeletonCard = () => (
  <div className="rounded-2xl border border-line bg-surface p-5 shadow-card" aria-hidden="true">
    <div className="flex items-center gap-3">
      <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
    <Skeleton className="mt-4 h-2 w-full rounded-full" />
  </div>
);

const SkeletonRow = () => (
  <div className="flex items-center justify-between gap-3 py-3" aria-hidden="true">
    <div className="flex items-center gap-3">
      <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
    <Skeleton className="h-4 w-20" />
  </div>
);

Skeleton.Card = SkeletonCard;
Skeleton.Row = SkeletonRow;

export default Skeleton;
