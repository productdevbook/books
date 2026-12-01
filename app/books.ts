import { type BookSearch, readBookSearch } from "#shared/book-search.ts"

export const EMPTY_IMAGE_URL =
  "https://s.gr-assets.com/assets/nophoto/book/111x148-bcc042a9c91a29c1d680899eff700a03.png"

export function getLargeBookImageUrl(url: string): string {
  return url.replace(/^(https:\/\/images\.gr-assets\.com\/books\/\d+)m(\/\d+\.jpg)$/, "$1l$2")
}

export const YEAR_FILTER_VALUES = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2023] as const
export const RATING_FILTER_VALUES = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const
export const PAGE_FILTER_VALUES = [1, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000] as const

export const LANGUAGES = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "spa" },
  { label: "Italian", value: "ita" },
  { label: "Arabic", value: "ara" },
  { label: "French", value: "fre" },
  { label: "German", value: "ger" },
  { label: "Indonesian", value: "ind" },
  { label: "Portuguese", value: "por" },
]

export function getLanguageLabel(code: string | null): string {
  if (!code) return "Unknown"
  const normalized = code.toLowerCase()
  const language = LANGUAGES.find(
    (lang) =>
      lang.value === normalized ||
      (lang.value === "en" && ["en-gb", "en-us", "eng"].includes(normalized)),
  )
  return language ? language.label : "Unknown"
}

export function formatCount(n: number): string {
  if (n < 1000) return `${n}`
  if (n < 10_000) return `${(n / 1000).toFixed(1)}K`
  if (n < 1_000_000) return `${Math.floor(n / 1000)}K`
  return `${(n / 1_000_000).toFixed(1)}M`
}

export const DEFAULT_SEARCH = readBookSearch({})

// The shelf links also leave the book page, where Hamur's query trimming (page on screen only) does not reach.
export function shelfHref(search: BookSearch, path = "/"): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(search)) {
    if (value !== DEFAULT_SEARCH[key as keyof BookSearch]) params.set(key, String(value))
  }
  const query = params.toString()
  return query ? `${path}?${query}` : path
}
