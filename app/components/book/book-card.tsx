import { Link } from "@hamur/adapter-react"
import type { BookSearch } from "#shared/book-search.ts"
import { shelfHref } from "#app/books.ts"
import { BookCover, BookCoverSkeleton } from "#app/components/book/book-cover.tsx"
import type { listBooks } from "#server"

const GRID_SIZES =
  "(min-width: 1280px) 14vw, (min-width: 1024px) 16vw, (min-width: 768px) 20vw, (min-width: 640px) 25vw, 33vw"

type Props = {
  book: Awaited<ReturnType<typeof listBooks>>[number]
  priority?: "high" | "eager"
  search: BookSearch
}

export function BookCard({ book, priority, search }: Props) {
  const href = shelfHref(search, `/${book.id}`)

  return (
    <Link
      className="focus-visible:ring-action focus-visible:ring-offset-surface dark:focus-visible:ring-offset-surface-dark group relative block rounded-md transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      to={href}
    >
      <BookCover
        className="group-hover:shadow-soft transition-shadow"
        priority={priority}
        sizes={GRID_SIZES}
        src={book.image_url}
        title={book.title}
      />
    </Link>
  )
}

export function BookCardSkeleton() {
  return <BookCoverSkeleton />
}
