import { Skeleton } from '@/components/ui/Skeleton';

/**
 * Loading skeletons matching `X02 • بارگذاری خانه.png`.
 */
export function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>

      <Skeleton className="h-44 w-full rounded-[var(--radius-md)]" />
      <Skeleton className="h-10 w-44" />
      <Skeleton className="h-32 w-full rounded-[var(--radius-md)]" />
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-40 w-full rounded-[var(--radius-md)]" />
    </div>
  );
}

export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-4"
        >
          <Skeleton className="h-36 w-full rounded-[var(--radius-sm)]" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

