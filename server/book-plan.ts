import { COUNT_CAP, MAX_PAGES, MIN_YEAR } from "#shared/book-constants.ts"
import type { BookSearch } from "#shared/book-search.ts"

// Row counts of the seeded catalog, to choose which index a query walks. Without them SQLite plans the same for every filter value.
export const CATALOG_SIZE = 1_054_553
// Books published up to MIN_YEAR + index.
const YEAR_AT_MOST = [
  304, 590, 889, 1235, 1564, 1945, 2396, 2869, 3382, 3957, 4592, 5346, 6121, 6982, 7870, 8817, 9840,
  10932, 12157, 13396, 14683, 16084, 17576, 19148, 20764, 22411, 24189, 26141, 28142, 30283, 32480,
  34846, 37364, 40032, 42950, 46013, 49185, 52612, 56405, 60527, 64937, 69461, 74320, 79570, 84922,
  90602, 96562, 103153, 110568, 118709, 128463, 139444, 151820, 166095, 182074, 200513, 221157,
  246396, 276447, 312824, 360041, 426336, 544078, 677009, 802349, 909307, 1002961, 1053481, 1054534,
  1054544, 1054546, 1054553, 1054553, 1054553,
]
// Books rated at least index / 10.
const RATING_AT_LEAST = [
  1054553, 1052420, 1052420, 1052420, 1052420, 1052420, 1052420, 1052420, 1052420, 1052420, 1052420,
  1050764, 1050761, 1050729, 1050645, 1050615, 1050236, 1050054, 1049922, 1049767, 1049711, 1045104,
  1044755, 1043925, 1042664, 1041689, 1037905, 1034299, 1030410, 1024892, 1020074, 993939, 979195,
  955380, 922119, 880028, 816722, 737095, 642774, 535490, 437898, 311683, 225373, 155212, 106740,
  78695, 52072, 37269, 29474, 24254, 23426,
]
// Books with at most 1, then 25 × index pages.
const PAGES_AT_MOST = [
  709, 33636, 91610, 122703, 163912, 204210, 260568, 313349, 392558, 469208, 532402, 607361, 674352,
  750803, 800571, 854419, 904781, 931547, 958326, 973823, 991012, 1002079, 1012293, 1018878,
  1025848, 1031041, 1034849, 1038422, 1040867, 1043320, 1045065, 1046859, 1048533, 1049448, 1050538,
  1051372, 1052275, 1052859, 1053479, 1053993, 1054553,
]
const LANGUAGE_SIZE: Record<string, number> = {
  eng: 362308,
  "en-US": 38741,
  ita: 37385,
  spa: 34972,
  "en-GB": 28889,
  ara: 24021,
  fre: 21862,
  ger: 20019,
  por: 17148,
  ind: 16029,
  nl: 12929,
  tur: 11966,
}
const ENGLISH_SIZE = 430_000
// High ratings are rare among the low ids, so a walk that filters on them costs about 6 times what independence says (measured on the catalog).
const HIGH_RATING = 4.5
const HIGH_RATING_SCAN_FACTOR = 6

export type Driver = "scan" | "search" | "isbn" | "language" | "year" | "rating" | "pages"

const at = (table: number[], index: number) =>
  table[Math.min(table.length - 1, Math.max(0, index))]!

// The driver is the one index range that is read whole; `scan` walks the primary key and stops after COUNT_CAP + 1 matches.
// It wins when the filters let enough rows through, assuming they are independent.
export function pickDriver(
  { year, rating, pages, language, list }: Omit<BookSearch, "page" | "search">,
  terms: string,
): Driver {
  if (terms) return "search"
  if (list) return "isbn"
  const ranges: Array<[Driver, number]> = []
  if (language && language !== "en") ranges.push(["language", LANGUAGE_SIZE[language] ?? 10_000])
  if (rating > 0) ranges.push(["rating", at(RATING_AT_LEAST, Math.floor(rating * 10 + 1e-9))])
  if (year - MIN_YEAR < YEAR_AT_MOST.length - 1)
    ranges.push(["year", at(YEAR_AT_MOST, year - MIN_YEAR)])
  if (pages < MAX_PAGES)
    ranges.push(["pages", at(PAGES_AT_MOST, pages <= 1 ? 0 : Math.ceil(pages / 25))])
  let share = language === "en" ? ENGLISH_SIZE / CATALOG_SIZE : 1
  let best: [Driver, number] | undefined
  for (const range of ranges) {
    share *= range[1] / CATALOG_SIZE
    if (!best || range[1] < best[1]) best = range
  }
  const scanCost =
    Math.min(CATALOG_SIZE, (COUNT_CAP + 1) / share) *
    (rating >= HIGH_RATING ? HIGH_RATING_SCAN_FACTOR : 1)
  return best && best[1] * 2 < scanCost ? best[0] : "scan"
}
