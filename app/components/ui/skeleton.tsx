import type { CSSProperties } from "react";
import { cn } from "~/utils.ts";

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={cn("skeleton-animation block", className)} style={style} />;
}
