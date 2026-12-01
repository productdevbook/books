import { useDatabase, type Row } from "@hamur/db/server";
import { defineCachedFunction, defineHandler, notFound } from "hamur/server";
import { ITEMS_PER_PAGE, LISTS, MIN_YEAR } from "#shared/book-constants.ts";
import { bookSearch, type BookSearch } from "#shared/book-search.ts";
import { schema } from "#shared/schema.ts";

type Shelf = Omit<BookSearch, "page">;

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

function filterValues({ search, year, rating, pages, language, list }: Shelf) {
  const isbns = LISTS.find((entry) => entry.slug === list)?.isbns;
  return { year, rating, pages, language, isbns: isbns ? `,${isbns},` : "", terms: searchTerms(search) };
}

// Each union arm is cut by its constant `${terms}` test before it reads a row, so a search keeps the FTS rowid lookup.
const queryBooks = defineCachedFunction(
  async function queryBooks(query: BookSearch) {
    const { year, rating, pages, language, isbns, terms } = filterValues(query);
    if (query.search && !terms) return [];
    const offset = (query.page - 1) * ITEMS_PER_PAGE;
    return useDatabase().sql<Pick<Row<"books">, "id" | "title" | "image_url">>`
      with shelf as not materialized (
        select id, title, image_url from books
        where publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and num_pages <= ${pages}
          and (${language} = '' or language_code = ${language} or (${language} = 'en' and language_code in ('eng', 'en-US', 'en-GB')))
          and (${isbns} = '' or instr(${isbns}, ',' || isbn || ',') > 0)
      )
      select id, title, image_url from shelf where ${terms} = ''
      union all
      select id, title, image_url from shelf where ${terms} <> '' and id in (select rowid from books_fts where books_fts match ${terms})
      order by id limit ${ITEMS_PER_PAGE} offset ${offset}`;
  },
  { maxAge: 3600, swr: true },
);

const countMatches = defineCachedFunction(
  async function countMatches(shelf: Shelf): Promise<number> {
    const { year, rating, pages, language, isbns, terms } = filterValues(shelf);
    if (shelf.search && !terms) return 0;
    const row = await useDatabase().first<{ total: number }>`
      with shelf as not materialized (
        select id from books
        where publication_year between ${MIN_YEAR} and ${year}
          and (${rating} = 0 or average_rating >= ${rating})
          and num_pages <= ${pages}
          and (${language} = '' or language_code = ${language} or (${language} = 'en' and language_code in ('eng', 'en-US', 'en-GB')))
          and (${isbns} = '' or instr(${isbns}, ',' || isbn || ',') > 0)
      )
      select (select count(*) from shelf where ${terms} = '')
        + (select count(*) from shelf where ${terms} <> '' and id in (select rowid from books_fts where books_fts match ${terms})) as total`;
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
