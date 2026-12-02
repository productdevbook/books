import { Link, useLinkStatus } from "@hamur/adapter-react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ReactNode } from "react"
import { COUNT_CAP, ITEMS_PER_PAGE, MAX_PAGE } from "#shared/book-constants.ts"
import type { BookSearch } from "#shared/book-search.ts"
import { shelfHref } from "#app/books.ts"
import { Spinner } from "#app/components/ui/spinner.tsx"
import { cn } from "#app/utils.ts"

const stepClass =
  "text-muted hover:bg-card dark:hover:bg-card-dark focus-visible:ring-action/40 inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors hover:text-black focus-visible:ring-2 focus-visible:outline-none dark:hover:text-white"

function LinkStatus({ children, hint = "end" }: { children: ReactNode; hint?: "end" | "start" }) {
  const { pending } = useLinkStatus()

  const slot = (
    <span
      aria-hidden
      className="pending-hint inline-flex size-3.5 shrink-0 items-center justify-center"
      data-pending={pending ? "" : undefined}
    >
      {pending ? <Spinner className="size-3.5" /> : null}
    </span>
  )

  return (
    <span className="inline-flex items-center gap-2">
      {hint === "start" ? slot : null}
      {children}
      {hint === "end" ? slot : null}
    </span>
  )
}

export function BookPagination({
  search,
  totalResults,
}: {
  search: BookSearch
  totalResults: number
}) {
  const totalPages = Math.min(MAX_PAGE, Math.max(1, Math.ceil(totalResults / ITEMS_PER_PAGE)))
  const capped = totalResults === COUNT_CAP + 1
  const currentPage = Math.min(search.page, totalPages)
  const hasPrevious = currentPage > 1
  const hasNext = currentPage < totalPages

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
      {hasPrevious ? (
        <Link
          aria-label="Previous page"
          className={stepClass}
          to={shelfHref({ ...search, page: currentPage - 1 })}
        >
          <LinkStatus>
            <ChevronLeft aria-hidden className="size-4" />
            Previous
          </LinkStatus>
        </Link>
      ) : (
        <span aria-disabled className={cn(stepClass, "pointer-events-none opacity-40")}>
          <ChevronLeft aria-hidden className="size-4" />
          Previous
        </span>
      )}

      <p className="text-muted flex items-center gap-2 text-xs tabular-nums sm:text-sm">
        <span className="hidden sm:inline">
          <span className="font-medium text-black dark:text-white">
            {capped
              ? `${COUNT_CAP.toLocaleString("en-US")}+`
              : totalResults.toLocaleString("en-US")}
          </span>{" "}
          books
        </span>
        <span aria-hidden className="bg-divider dark:bg-divider-dark hidden h-3 w-px sm:block" />
        <span>
          Page {currentPage.toLocaleString("en-US")} of {totalPages.toLocaleString("en-US")}
        </span>
      </p>

      {hasNext ? (
        <Link
          aria-label="Next page"
          className={stepClass}
          to={shelfHref({ ...search, page: currentPage + 1 })}
        >
          <LinkStatus hint="start">
            Next
            <ChevronRight aria-hidden className="size-4" />
          </LinkStatus>
        </Link>
      ) : (
        <span aria-disabled className={cn(stepClass, "pointer-events-none opacity-40")}>
          Next
          <ChevronRight aria-hidden className="size-4" />
        </span>
      )}
    </nav>
  )
}
