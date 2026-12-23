import {
  LISTS,
  MAX_PAGE,
  MAX_PAGES,
  MAX_RATING,
  MAX_YEAR,
  MIN_PAGES,
  MIN_RATING,
  MIN_YEAR,
} from "./book-constants.ts"
import { schema } from "./schema.ts"

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function readBookSearch(value: unknown) {
  const query = (typeof value === "object" && value !== null ? value : {}) as Record<
    string,
    unknown
  >
  const text = (key: string) => {
    const field = query[key]
    const first = Array.isArray(field) ? field[0] : field
    return typeof first === "string" || typeof first === "number" ? String(first) : ""
  }
  const num = (key: string, fallback: number) => {
    const raw = text(key)
    const parsed = Number(raw)
    return raw !== "" && !Number.isNaN(parsed) ? parsed : fallback
  }
  const list = text("list")

  return {
    search: text("search").trim(),
    year: clamp(num("year", MAX_YEAR), MIN_YEAR, MAX_YEAR),
    rating: clamp(num("rating", MIN_RATING), MIN_RATING, MAX_RATING),
    pages: clamp(num("pages", MAX_PAGES), MIN_PAGES, MAX_PAGES),
    language: text("language"),
    list: LISTS.some((entry) => entry.slug === list) ? list : "",
    page: clamp(Math.trunc(num("page", 1)), 1, MAX_PAGE),
  }
}

export type BookSearch = ReturnType<typeof readBookSearch>

type BookQuery = { readonly [K in keyof BookSearch]?: string | number }

export const bookSearch = schema<BookSearch, BookQuery | undefined>((value) => ({
  value: readBookSearch(value),
}))
