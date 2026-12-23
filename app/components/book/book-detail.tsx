import { BookOpen, Building2, CalendarDays, Globe, Hash } from "lucide-react"
import type { ReactNode } from "react"
import { formatCount, getLanguageLabel } from "#app/books.ts"
import { BookCover, BookCoverSkeleton } from "#app/components/book/book-cover.tsx"
import { Skeleton } from "#app/components/ui/skeleton.tsx"
import { StarRating } from "#app/components/ui/star-rating.tsx"
import type { getBook } from "#server"

const DETAIL_SIZES = "(min-width: 768px) 18rem, 60vw"

export function BookDetail({ book }: { book: Awaited<ReturnType<typeof getBook>> }) {
  const rating = book.average_rating

  return (
    <article className="flex flex-col gap-8 md:flex-row md:gap-10">
      <div className="mx-auto w-40 shrink-0 sm:w-48 md:mx-0 md:w-72">
        <BookCover
          className="shadow-soft ring-divider/70 dark:ring-divider-dark/70 ring-1"
          priority="high"
          sizes={DETAIL_SIZES}
          src={book.image_url}
          title={book.title}
        />
      </div>

      <div className="min-w-0 flex-1">
        <h1>{book.title}</h1>
        {book.authors.length > 0 ? (
          <p className="text-muted mt-2 text-base sm:text-lg">{book.authors.join(", ")}</p>
        ) : null}

        {rating !== null ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <StarRating rating={rating} />
            <span className="text-sm font-semibold tabular-nums">{rating.toFixed(1)}</span>
            {book.ratings_count ? (
              <span className="text-muted text-sm tabular-nums">
                {formatCount(book.ratings_count)} ratings
              </span>
            ) : null}
          </div>
        ) : null}

        {book.description ? (
          <p className="text-muted mt-6 max-w-prose text-sm leading-7">{book.description}</p>
        ) : null}

        <dl className="border-divider dark:border-divider-dark mt-8 grid grid-cols-1 gap-x-8 gap-y-4 border-t pt-6 sm:grid-cols-2">
          <Fact icon={<BookOpen aria-hidden className="size-4" />} label="Pages">
            {book.num_pages ? book.num_pages.toLocaleString("en-US") : "Unknown"}
          </Fact>
          <Fact icon={<Globe aria-hidden className="size-4" />} label="Language">
            {getLanguageLabel(book.language_code)}
          </Fact>
          <Fact icon={<CalendarDays aria-hidden className="size-4" />} label="Published">
            {book.publication_year ?? "Unknown"}
          </Fact>
          <Fact icon={<Building2 aria-hidden className="size-4" />} label="Publisher">
            {book.publisher ?? "Unknown"}
          </Fact>
          <Fact icon={<Hash aria-hidden className="size-4" />} label="ISBN">
            <span className="font-mono text-xs">{book.isbn ?? "None"}</span>
          </Fact>
        </dl>
      </div>
    </article>
  )
}

function Fact({ children, icon, label }: { children: ReactNode; icon: ReactNode; label: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted flex items-center gap-3 text-xs font-semibold tracking-wide uppercase">
        <span className="shrink-0">{icon}</span>
        {label}
      </dt>
      <dd className="mt-0.5 truncate pl-7 text-sm">{children}</dd>
    </div>
  )
}

export function BookDetailSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-8 md:flex-row md:gap-10">
      <div className="mx-auto w-40 shrink-0 sm:w-48 md:mx-0 md:w-72">
        <BookCoverSkeleton />
      </div>
      <div className="min-w-0 flex-1">
        <Skeleton className="skeleton-subtle h-8 w-3/4 max-w-md" />
        <Skeleton className="skeleton-subtle mt-3 h-5 w-40" />
        <Skeleton className="skeleton-subtle mt-5 h-4 w-56" />
        <div className="mt-6 flex flex-col gap-2.5">
          <Skeleton className="skeleton-subtle h-3.5 w-full max-w-prose" />
          <Skeleton className="skeleton-subtle h-3.5 w-full max-w-prose" />
          <Skeleton className="skeleton-subtle h-3.5 w-4/5 max-w-prose" />
        </div>
        <div className="border-divider dark:border-divider-dark mt-8 grid grid-cols-1 gap-x-8 gap-y-4 border-t pt-6 sm:grid-cols-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="flex items-start gap-3" key={index}>
              <Skeleton className="skeleton-subtle mt-0.5 size-4 rounded" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className="skeleton-subtle h-3 w-16" />
                <Skeleton className="skeleton-subtle h-4 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
