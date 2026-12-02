import type { CSSProperties } from "react"
import { cn } from "#app/utils.ts"

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={cn("skeleton-animation block", className)} style={style} />
}
