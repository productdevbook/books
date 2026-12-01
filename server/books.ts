import { useDatabase, type Row } from "@hamur/db/server";
import { defineCachedFunction, defineHandler, notFound } from "hamur/server";
import { COUNT_CAP, ITEMS_PER_PAGE, LISTS, MIN_YEAR } from "#shared/book-constants.ts";
import { bookSearch, readBookSearch, type BookSearch } from "#shared/book-search.ts";
import { schema } from "#shared/schema.ts";
import { pickDriver } from "./book-plan.ts";

type Shelf = Omit<BookSearch, "page">;

const DEFAULT_SEARCH = readBookSearch({});

const ENGLISH = ["en", "eng", "en-US", "en-GB"];

const idInput = schema<{ id: string }>((value) => {
  const id = (value as { id?: unknown } | undefined)?.id;
  return typeof id === "string" ? { value: { id } } : { issues: [{ message: "A book id is required", path: ["id"] }] };
});

function searchTerms(search: string): string {
  return search
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((term) => `"${term}"`)
    .join(" ");
}

function filterValues(shelf: Shelf) {
  const { year, rating, pages, language, list } = shelf;
  const isbns = LISTS.find((entry) => entry.slug === list)?.isbns;
  const terms = searchTerms(shelf.search);
  const languages = language === "en" ? ENGLISH : language ? [language] : [];
  return { year, rating, pages, languages: JSON.stringify(languages), isbns: JSON.stringify(isbns ? isbns.split(",") : []), terms, driver: pickDriver(shelf, terms) };
}

// pickDriver (book-plan.ts) names the one way a shelf is read; a query answers only its own driver, and the arms of the others are cut by a constant `${driver}` test before they read a row. The driver's range is bare so the planner walks its index; `+` keeps it from choosing any other.
const queryBooks = defineCachedFunction(
  async function queryBooks(query: BookSearch) {
    const { year, rating, pages, languages, isbns, terms, driver } = filterValues(query);
    if (query.search && !terms) return [];
    const offset = (query.page - 1) * ITEMS_PER_PAGE;
    const db = useDatabase();
    type Card = Pick<Row<"books">, "id" | "title" | "image_url">;
    if (driver === "scan") {
      return db.sql<Card>`
        select id, title, image_url from books not indexed
        where +publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and +num_pages <= ${pages}
          and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
        order by id limit ${ITEMS_PER_PAGE} offset ${offset}`;
    }
    if (driver === "search") {
      return db.sql<Card>`
        select books.id, books.title, books.image_url from books_fts join books on books.id = books_fts.rowid
        where books_fts match ${terms}
          and +publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and +num_pages <= ${pages}
          and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
          and (${isbns} = '[]' or isbn in (select value from json_each(${isbns})))
        order by books_fts.rowid limit ${ITEMS_PER_PAGE} offset ${offset}`;
    }
    return db.sql<Card>`
      with hit as not materialized (
          select id from books where ${driver} = 'year'
            and publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and +num_pages <= ${pages}
            and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
          union all
          select id from books where ${driver} = 'rating'
            and average_rating >= ${rating}
            and +publication_year between ${MIN_YEAR} and ${year}
            and +num_pages <= ${pages}
            and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
          union all
          select id from books where ${driver} = 'pages'
            and num_pages <= ${pages}
            and +publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
          union all
          select id from books where ${driver} = 'language'
            and language_code in (select value from json_each(${languages}))
            and +publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and +num_pages <= ${pages}
          union all
          select id from books where ${driver} = 'isbn'
            and isbn in (select value from json_each(${isbns}))
            and +publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and +num_pages <= ${pages}
            and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
      )
      select id, title, image_url from books
      where id in (select id from hit order by id limit ${ITEMS_PER_PAGE} offset ${offset})
      order by id`;
  },
  { maxAge: 3600, swr: true },
);

const isDefaultShelf = (shelf: Shelf) =>
  !shelf.search && !shelf.language && !shelf.list && shelf.year === DEFAULT_SEARCH.year && shelf.rating === DEFAULT_SEARCH.rating && shelf.pages === DEFAULT_SEARCH.pages;

// Counts stop at COUNT_CAP + 1: a larger result shows as "COUNT_CAP+" and the pages stop at MAX_PAGE. The unfiltered catalog is read from catalog_stats.
const countMatches = defineCachedFunction(
  async function countMatches(shelf: Shelf): Promise<number> {
    const { year, rating, pages, languages, isbns, terms, driver } = filterValues(shelf);
    if (shelf.search && !terms) return 0;
    if (isDefaultShelf(shelf)) {
      const stats = await useDatabase().first<{ books: number }>`select books from catalog_stats`;
      if (stats?.books) return stats.books;
    }
    const db = useDatabase();
    if (driver === "isbn") {
      const row = await db.first<{ total: number }>`
        select count(*) as total from books where isbn in (select value from json_each(${isbns}))
          and +publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and +num_pages <= ${pages}
          and (${languages} = '[]' or language_code in (select value from json_each(${languages})))`;
      return row?.total ?? 0;
    }
    if (driver === "search") {
      const row = await db.first<{ total: number }>`
        select count(*) as total from (
          select 1 from books_fts join books on books.id = books_fts.rowid
          where books_fts match ${terms}
            and +publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and +num_pages <= ${pages}
            and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
            and (${isbns} = '[]' or isbn in (select value from json_each(${isbns})))
          limit ${COUNT_CAP + 1})`;
      return row?.total ?? 0;
    }
    const row = await db.first<{ total: number }>`
      with hit as not materialized (
        select id from books not indexed where ${driver} = 'scan'
          and +publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and +num_pages <= ${pages}
          and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
        union all
        select id from books where ${driver} = 'year'
          and publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and +num_pages <= ${pages}
          and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
        union all
        select id from books where ${driver} = 'rating'
          and average_rating >= ${rating}
          and +publication_year between ${MIN_YEAR} and ${year}
          and +num_pages <= ${pages}
          and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
        union all
        select id from books where ${driver} = 'pages'
          and num_pages <= ${pages}
          and +publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and (${languages} = '[]' or language_code in (select value from json_each(${languages})))
        union all
        select id from books where ${driver} = 'language'
          and language_code in (select value from json_each(${languages}))
          and +publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and +num_pages <= ${pages}
      )
      select count(*) as total from (select id from hit limit ${COUNT_CAP + 1})`;
    return row?.total ?? 0;
  },
  { maxAge: 3600, swr: true },
);

const findBook = defineCachedFunction(
  async function findBook(id: number) {
    const row = await useDatabase().first<Row<"books">>`select * from books where id = ${id}`;
    if (!row) return null;
    const { authors, ...book } = row;
    return { ...book, authors: JSON.parse(authors) as string[] };
  },
  { maxAge: 3600, swr: true },
);

export const listBooks = defineHandler({
  method: "GET",
  input: bookSearch,
  cache: { maxAge: 3600, swr: true },
  handler: (search) => queryBooks(search),
});

export const countBooks = defineHandler({
  method: "GET",
  input: bookSearch,
  cache: { maxAge: 3600, swr: true },
  handler: ({ page, ...shelf }) => countMatches(shelf),
});

export const getBook = defineHandler({
  method: "GET",
  input: idInput,
  cache: { maxAge: 3600, swr: true },
  async handler({ id }) {
    const bookId = Number(id);
    if (!Number.isInteger(bookId) || bookId < 1) notFound("Book not found");
    const book = await findBook(bookId);
    if (!book) notFound("Book not found");
    return book;
  },
});
