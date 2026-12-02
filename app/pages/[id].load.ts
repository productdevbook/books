import type { LoadHead } from "hamur/app"
import { getBook } from "#server"
import { getLargeBookImageUrl } from "#app/books.ts"
import type { Route } from "./+types/[id]"

export const searchKeys = []

export const load = (async ({ params }) => ({
  book: await getBook({ id: params.id }),
})) satisfies Route.Load

// The Goodreads cover is a small portrait image, which a large card would crop.
export const head = (({ data: { book } }) => ({
  title: book.title,
  seo: {
    description: book.description ?? undefined,
    ogType: "book",
    ogTitle: book.title,
    ogDescription: book.description ?? undefined,
    ogImage: { url: getLargeBookImageUrl(book.image_url), alt: `Cover of ${book.title}` },
    twitterCard: "summary",
  },
  meta: [
    ...book.authors.map((author) => ({ property: "book:author", content: author })),
    ...(book.isbn ? [{ property: "book:isbn", content: book.isbn }] : []),
  ],
})) satisfies LoadHead<typeof load>
