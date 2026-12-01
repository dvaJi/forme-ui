import { Skeleton } from "./skeleton";

export function SkeletonDemo() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex w-full max-w-sm flex-col gap-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-2/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      </div>
      <Skeleton className="h-32 w-full rounded-2xl" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-4/6" />
      </div>
    </div>
  );
}
