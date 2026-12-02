import { BackToBooksLink } from "#app/components/book/back-to-books-link.tsx"
import { BookDetailSkeleton } from "#app/components/book/book-detail.tsx"

export default function Pending() {
  return (
    <div className="flex flex-1 flex-col px-4 py-5 sm:px-6">
      <BackToBooksLink className="mb-6" />
      <div>
        <BookDetailSkeleton />
      </div>
    </div>
  )
}
