import { Skeleton } from "~/components/ui/skeleton.tsx";
import { cn } from "~/utils.ts";
import { EMPTY_IMAGE_URL, getLargeBookImageUrl } from "#shared/book-constants.ts";

type Props = {
  title: string;
  src: string | null;
  sizes: string;
  priority?: boolean;
  className?: string;
};

export function BookCover({ className, priority, sizes, src, title }: Props) {
  return (
    <div className={cn("bg-card dark:bg-card-dark relative aspect-[2/3] w-full overflow-hidden rounded-md", className)}>
      <img
        alt={title}
        className="absolute inset-0 size-full object-cover"
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? "eager" : "lazy"}
        sizes={sizes}
        src={getLargeBookImageUrl(src ?? EMPTY_IMAGE_URL)}
      />
    </div>
  );
}

export function BookCoverSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("skeleton-subtle aspect-[2/3] w-full rounded-md", className)} />;
}
