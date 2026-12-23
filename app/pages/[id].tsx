import { param, read, useData, useHead, useSeoMeta } from "@hamur/adapter-react"
import { useSchemaOrg } from "@hamur/seo/react"
import {
  defineAggregateRating,
  defineBook,
  defineOrganization,
  definePerson,
} from "@hamur/seo/schema"
import { getLargeBookImageUrl } from "#app/books.ts"
import { BackToBooksLink } from "#app/components/book/back-to-books-link.tsx"
import { BookDetail } from "#app/components/book/book-detail.tsx"
import { getBook } from "#server"

export const reads = { book: read(getBook, { id: param("id") }) }

export default function Page() {
  const { book } = useData(reads)

  useHead({
    title: book.title,
    meta: [
      ...book.authors.map((author) => ({ property: "book:author", content: author })),
      ...(book.isbn ? [{ property: "book:isbn", content: book.isbn }] : []),
    ],
  })
  // The Goodreads cover is a small portrait image, which a large card would crop.
  useSeoMeta({
    description: book.description ?? undefined,
    ogType: "book",
    ogTitle: book.title,
    ogDescription: book.description ?? undefined,
    ogImage: { url: getLargeBookImageUrl(book.image_url), alt: `Cover of ${book.title}` },
    twitterCard: "summary",
  })

  useSchemaOrg({
    ...defineBook({
      name: book.title,
      author: book.authors.map((name) => definePerson({ name })),
      image: getLargeBookImageUrl(book.image_url),
      ...(book.description ? { description: book.description } : {}),
      ...(book.isbn ? { isbn: book.isbn } : {}),
      ...(book.num_pages ? { numberOfPages: book.num_pages } : {}),
      ...(book.publication_year ? { datePublished: String(book.publication_year) } : {}),
      ...(book.publisher ? { publisher: defineOrganization({ name: book.publisher }) } : {}),
      ...(book.language_code ? { inLanguage: book.language_code } : {}),
    }),
    // schema.org Book takes aggregateRating, but @hamur/seo's BookInput does not list it.
    ...(book.average_rating && book.ratings_count
      ? {
          aggregateRating: defineAggregateRating({
            ratingValue: book.average_rating,
            ratingCount: book.ratings_count,
            bestRating: 5,
            worstRating: 1,
          }),
        }
      : {}),
  })

  return (
    <div className="flex flex-1 flex-col px-4 py-5 sm:px-6">
      <BackToBooksLink className="mb-6" />
      <div>
        <BookDetail book={book} />
      </div>
    </div>
  )
}
