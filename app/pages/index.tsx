import { read, searchParam, useData, useRoute, useSiteConfig } from "@hamur/adapter-react"
import { useSchemaOrg } from "@hamur/seo/react"
import { defineWebSite } from "@hamur/seo/schema"
import { bookSearch } from "#shared/book-search.ts"
import { BookGrid } from "#app/components/book/book-grid.tsx"
import { BookPagination } from "#app/components/book/book-pagination.tsx"
import { countBooks, listBooks } from "#server"
import type { Route } from "./+types/index"

export const search = bookSearch

export const reads = {
  books: read(listBooks, {
    search: searchParam("search"),
    year: searchParam("year"),
    rating: searchParam("rating"),
    pages: searchParam("pages"),
    language: searchParam("language"),
    list: searchParam("list"),
    page: searchParam("page"),
  }),
  total: read(countBooks, {
    search: searchParam("search"),
    year: searchParam("year"),
    rating: searchParam("rating"),
    pages: searchParam("pages"),
    language: searchParam("language"),
    list: searchParam("list"),
  }),
}

export default function Page() {
  const { books, total } = useData(reads)
  const route = useRoute<Route.Name>()
  const site = useSiteConfig()

  useSchemaOrg(
    defineWebSite({
      potentialAction: {
        "@type": "SearchAction",
        target: `${site.url}/?search={query}`,
        "query-input": "required name=query",
      },
    }),
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 px-4 py-5 transition-opacity duration-200 ease-out group-has-[[data-filtering]]:opacity-60 sm:px-6">
        <BookGrid books={books} search={route.search} />
      </div>
      <footer className="border-divider dark:border-divider-dark mt-auto border-t px-4 py-3 sm:px-6">
        <BookPagination search={route.search} totalResults={total} />
      </footer>
    </div>
  )
}
