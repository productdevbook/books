import { useRoute } from "@hamur/adapter-react"
import { SlidersHorizontal, X } from "lucide-react"
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from "react"
import { Button } from "#app/components/ui/button.tsx"

const MobileBookSidebarContext = createContext<(() => void) | null>(null)

export function MobileBookSidebar({
  children,
  sidebar,
}: {
  children: ReactNode
  sidebar: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const { path } = useRoute()

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  useEffect(() => setOpen(false), [path])

  return (
    <MobileBookSidebarContext.Provider value={() => setOpen(true)}>
      {children}
      <dialog
        aria-labelledby="mobile-book-sidebar-heading"
        className="border-divider bg-surface dark:border-divider-dark dark:bg-surface-dark fixed inset-y-0 left-0 z-50 m-0 flex h-dvh max-h-none w-[min(20rem,calc(100vw-3rem))] max-w-full touch-pan-y flex-col overflow-x-hidden border-r pt-[max(1rem,env(safe-area-inset-top))] pr-4 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-black shadow-2xl outline-none not-open:hidden backdrop:bg-black/45 backdrop:backdrop-blur-[2px] md:hidden dark:text-white"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const outside =
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          if (
            (event.target === event.currentTarget && outside) ||
            (event.target as HTMLElement).closest("a[href]")
          )
            setOpen(false)
        }}
        onClose={() => setOpen(false)}
        ref={dialog}
      >
        <h2 className="sr-only" id="mobile-book-sidebar-heading">
          Book filters
        </h2>
        <button
          aria-label="Close filters"
          className="text-muted hover:bg-card focus-visible:ring-accent dark:hover:bg-card-dark absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 grid size-9 place-items-center rounded-md hover:text-black focus-visible:ring-2 focus-visible:outline-none dark:hover:text-white"
          onClick={() => setOpen(false)}
          type="button"
        >
          <X className="size-5" />
        </button>
        {open ? sidebar : null}
      </dialog>
    </MobileBookSidebarContext.Provider>
  )
}

export function MobileBookSidebarTrigger() {
  const show = useContext(MobileBookSidebarContext)
  if (!show) return null

  return (
    <Button
      aria-label="Open filters"
      className="md:hidden"
      onClick={show}
      size="icon"
      variant="ghost"
    >
      <SlidersHorizontal className="size-4" />
    </Button>
  )
}
