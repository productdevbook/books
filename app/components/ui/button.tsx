import { type ButtonHTMLAttributes, cloneElement, type ReactElement, type ReactNode } from "react"
import { cn } from "#app/utils.ts"

type Variant = "ghost" | "primary" | "secondary"
type Size = "default" | "icon" | "sm"

type Props = {
  children: ReactNode
  variant?: Variant
  size?: Size
  render?: ReactElement<{ className?: string; children?: ReactNode }>
} & ButtonHTMLAttributes<HTMLButtonElement>

const base =
  "focus-visible:ring-action/40 inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"

const sizes: Record<Size, string> = {
  default: "h-9 px-4 text-sm",
  icon: "size-9",
  sm: "h-8 px-3 text-xs",
}

const variants: Record<Variant, string> = {
  ghost: "text-muted hover:bg-card hover:text-black dark:hover:bg-card-dark dark:hover:text-white",
  primary: "bg-action text-white hover:bg-action-hover",
  secondary:
    "border-divider hover:border-gray/40 hover:bg-card dark:border-divider-dark dark:hover:border-gray/30 dark:hover:bg-card-dark border bg-white text-black dark:bg-transparent dark:text-white",
}

export function Button({
  children,
  variant = "primary",
  size = "default",
  className,
  render,
  type = "button",
  ...props
}: Props) {
  const classes = cn(base, sizes[size], variants[variant], className)
  if (render)
    return cloneElement(
      render,
      { className: cn(classes, render.props.className), ...props },
      children,
    )
  return (
    <button className={classes} type={type} {...props}>
      {children}
    </button>
  )
}
