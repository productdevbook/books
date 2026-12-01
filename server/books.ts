import { useDatabase, type Row } from "@hamur/db/server";
import { defineCachedFunction, defineHandler, notFound } from "hamur/server";
import type { StandardSchemaV1 } from "hamur/server";
import { ITEMS_PER_PAGE, MIN_YEAR } from "#shared/book-constants.ts";
import { searchTerms, toBookFilters, toBookQuery, type BookFilters, type BookQuery } from "#shared/book-utils.ts";
import type { BookDetails, BookSummary } from "#shared/books.ts";
import type { SearchParams } from "#shared/url-state.ts";

const SEARCH_KEYS = ["language", "list", "page", "pages", "rating", "search", "year"] as const;

const searchParamsInput: StandardSchemaV1<unknown, SearchParams> = {
  "~standard": {
    version: 1,
    vendor: "hamur-books",
    validate: (value) => {
      const given = (value ?? {}) as Record<string, unknown>;
      if (typeof given !== "object") return { issues: [{ message: "Expected the search params of the catalog" }] };
      const params: SearchParams = {};
      for (const key of SEARCH_KEYS) {
        const field = given[key];
        if (field === undefined) continue;
        if (typeof field !== "string") return { issues: [{ message: `${key} must be a string`, path: [key] }] };
        params[key] = field;
      }
      return { value: params };
    },
  },
};

const idInput: StandardSchemaV1<unknown, { id: string }> = {
  "~standard": {
    version: 1,
    vendor: "hamur-books",
    validate: (value) => {
      const id = (value as { id?: unknown } | undefined)?.id;
      return typeof id === "string" ? { value: { id } } : { issues: [{ message: "A book id is required", path: ["id"] }] };
    },
  },
};

function filterValues({ isbns, language, maxPages, rating, search, year }: BookFilters) {
  return {
    year,
    rating,
    maxPages,
    language,
    isbns: isbns ? `,${isbns},` : "",
    terms: searchTerms(search),
  };
}

const queryBooks = defineCachedFunction(
  async function queryBooks(query: BookQuery): Promise<BookSummary[]> {
    const db = useDatabase();
    const { year, rating, maxPages, language, isbns, terms } = filterValues(query);
    const offset = (query.page - 1) * ITEMS_PER_PAGE;
    if (query.search && !terms) return [];
    return terms
      ? db.sql<BookSummary>`
          select id, title, image_url from books
          where id in (select rowid from books_fts where books_fts match ${terms})
            and publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and num_pages <= ${maxPages}
            and (${language} = '' or language_code = ${language} or (${language} = 'en' and language_code in ('eng', 'en-US', 'en-GB')))
            and (${isbns} = '' or instr(${isbns}, ',' || isbn || ',') > 0)
          order by id limit ${ITEMS_PER_PAGE} offset ${offset}`
      : db.sql<BookSummary>`
          select id, title, image_url from books
          where publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and num_pages <= ${maxPages}
            and (${language} = '' or language_code = ${language} or (${language} = 'en' and language_code in ('eng', 'en-US', 'en-GB')))
            and (${isbns} = '' or instr(${isbns}, ',' || isbn || ',') > 0)
          order by id limit ${ITEMS_PER_PAGE} offset ${offset}`;
  },
  { maxAge: 3600, swr: true },
);

const countMatches = defineCachedFunction(
  async function countMatches(filters: BookFilters): Promise<number> {
    const db = useDatabase();
    const { year, rating, maxPages, language, isbns, terms } = filterValues(filters);
    if (filters.search && !terms) return 0;
    const row = terms
      ? await db.first<{ total: number }>`
          select count(*) as total from books
          where id in (select rowid from books_fts where books_fts match ${terms})
            and publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and num_pages <= ${maxPages}
            and (${language} = '' or language_code = ${language} or (${language} = 'en' and language_code in ('eng', 'en-US', 'en-GB')))
            and (${isbns} = '' or instr(${isbns}, ',' || isbn || ',') > 0)`
      : await db.first<{ total: number }>`
          select count(*) as total from books
          where publication_year between ${MIN_YEAR} and ${year}
            and (${rating} = 0 or average_rating >= ${rating})
            and num_pages <= ${maxPages}
            and (${language} = '' or language_code = ${language} or (${language} = 'en' and language_code in ('eng', 'en-US', 'en-GB')))
            and (${isbns} = '' or instr(${isbns}, ',' || isbn || ',') > 0)`;
    return row?.total ?? 0;
  },
  { maxAge: 3600, swr: true },
);

const findBook = defineCachedFunction(
  async function findBook(id: number): Promise<BookDetails | null> {
    const row = await useDatabase().first<Row<"books">>`select * from books where id = ${id}`;
    if (!row) return null;
    const { authors, ...book } = row;
    return { ...book, authors: JSON.parse(authors) as string[] };
  },
  { maxAge: 3600, swr: true },
);

export const listBooks = defineHandler({
  method: "GET",
  input: searchParamsInput,
  cache: { maxAge: 3600, swr: true },
  handler: (params): Promise<BookSummary[]> => queryBooks(toBookQuery(params)),
});

export const countBooks = defineHandler({
  method: "GET",
  input: searchParamsInput,
  cache: { maxAge: 3600, swr: true },
  handler: (params): Promise<number> => countMatches(toBookFilters(toBookQuery(params))),
});

export const getBook = defineHandler({
  method: "GET",
  input: idInput,
  cache: { maxAge: 3600, swr: true },
  async handler({ id }): Promise<BookDetails> {
    const bookId = Number(id);
    if (!Number.isInteger(bookId) || bookId < 1) notFound("Book not found");
    const book = await findBook(bookId);
    if (!book) notFound("Book not found");
    return book;
  },
});
