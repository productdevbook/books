import { useHydrated } from "@hamur/adapter-react"
import { Monitor, Moon, Sun } from "lucide-react"
import { type ReactNode, useEffect, useState } from "react"
import { cn } from "#app/utils.ts"

type Theme = "dark" | "light" | "system"

const dark = () => matchMedia("(prefers-color-scheme: dark)")

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem("theme")
    return stored === "dark" || stored === "light" ? stored : "system"
  } catch {
    return "system"
  }
}

function applyTheme(theme: Theme) {
  const isDark = theme === "dark" || (theme === "system" && dark().matches)
  const root = document.documentElement
  root.classList.toggle("dark", isDark)
  root.style.colorScheme = isDark ? "dark" : "light"
}

export function ThemeToggle({ variant = "pill" }: { variant?: "inline" | "pill" }) {
  const hydrated = useHydrated()
  const [theme, setTheme] = useState<Theme>("system")

  useEffect(() => setTheme(readTheme()), [])

  useEffect(() => {
    if (theme !== "system") return
    const media = dark()
    const follow = () => applyTheme("system")
    media.addEventListener("change", follow)
    return () => media.removeEventListener("change", follow)
  }, [theme])

  function choose(next: Theme) {
    try {
      localStorage.setItem("theme", next)
    } catch {}
    applyTheme(next)
    setTheme(next)
  }

  const active = hydrated ? theme : undefined

  return (
    <div
      className={
        variant === "inline"
          ? "inline-flex items-center gap-0.5"
          : "border-divider dark:border-divider-dark inline-flex items-center rounded-full border p-0.5"
      }
    >
      <ToggleButton active={active === "light"} label="Light mode" onClick={() => choose("light")}>
        <Sun className="size-4" />
      </ToggleButton>
      <ToggleButton active={active === "dark"} label="Dark mode" onClick={() => choose("dark")}>
        <Moon className="size-4" />
      </ToggleButton>
      <ToggleButton
        active={active === "system"}
        label="System theme"
        onClick={() => choose("system")}
      >
        <Monitor className="size-4" />
      </ToggleButton>
    </div>
  )
}

function ToggleButton({
  active,
  children,
  label,
  onClick,
}: {
  active: boolean
  children: ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "rounded-full p-1.5 transition-colors",
        active
          ? "bg-card dark:bg-card-dark text-black dark:text-white"
          : "text-muted hover:text-black dark:hover:text-white",
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}
