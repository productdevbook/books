import { useDatabase } from "@hamur/db/server"
import type { SitemapEntry } from "@hamur/seo"
import { defineHandler } from "hamur/server"

// @hamur/seo reads a source whole before it splits the sitemap, so the source answers one sitemap's worth: the home page and the most rated books.
const SITEMAP_BOOKS = 49_999

export const sitemapBooks = defineHandler({
  route: "/_sitemap/books",
  method: "GET",
  cache: { maxAge: 86_400, swr: true },
  async handler() {
    const rows = await useDatabase().sql<{
      id: number
    }>`select id from books order by ratings_count desc limit ${SITEMAP_BOOKS}`
    return rows.map((row): SitemapEntry => ({ loc: `/${row.id}` }))
  },
})
