import { ITEMS_PER_PAGE } from "#shared/book-constants.ts"
import type { BookSearch } from "#shared/book-search.ts"
import { BookCard, BookCardSkeleton } from "#app/components/book/book-card.tsx"
import { EmptyState } from "#app/components/ui/empty-state.tsx"
import type { listBooks } from "#server"

const gridClass =
  "grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7"

export function BookGrid({
  books,
  search,
}: {
  books: Awaited<ReturnType<typeof listBooks>>
  search: BookSearch
}) {
  if (books.length === 0) {
    return (
      <EmptyState
        body="Nothing matched these filters. Try widening the year range or clearing the search."
        title="No books found"
      />
    )
  }

  return (
    <div className={gridClass}>
      {books.map((book, index) => (
        <BookCard
          book={book}
          key={book.id}
          priority={index < 3 ? "high" : index < 10 ? "eager" : undefined}
          search={search}
        />
      ))}
    </div>
  )
}

export function BookGridSkeleton({ count = ITEMS_PER_PAGE }: { count?: number }) {
  return (
    <div aria-hidden className={gridClass}>
      {Array.from({ length: count }).map((_, index) => (
        <BookCardSkeleton key={index} />
      ))}
    </div>
  )
}
