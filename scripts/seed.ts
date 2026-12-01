import { Database } from "bun:sqlite";
import { createReadStream } from "node:fs";
import { mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";
import { MAX_PAGES, MAX_YEAR, MIN_PAGES, MIN_YEAR } from "../shared/book-constants.ts";

const USAGE = `Usage:
  bun scripts/seed.ts build <authors.json.gz> <books.json.gz>...   write the SQL batches to .data/seed/
  bun scripts/seed.ts local [database]                             load .data/seed/ into .data/db.sqlite`;

const SEED_DIR = ".data/seed";
const STATEMENT_BYTES = 90_000;
const FILE_BYTES = 8_000_000;

type RawBook = {
  book_id: string;
  title: string;
  authors: { author_id: string }[];
  image_url: string;
  description: string;
  isbn: string;
  publisher: string;
  language_code: string;
  num_pages: string;
  publication_year: string;
  average_rating: string;
  ratings_count: string;
};

type Book = {
  id: number;
  title: string;
  authors: string[];
  image_url: string;
  description: string | null;
  isbn: string | null;
  publisher: string | null;
  language_code: string | null;
  num_pages: number;
  publication_year: number;
  average_rating: number | null;
  ratings_count: number | null;
};

async function* lines(file: string): AsyncGenerator<string> {
  const input = createReadStream(file).pipe(createGunzip());
  for await (const line of createInterface({ input, crlfDelay: Infinity })) if (line) yield line;
}

const text = (value: string | undefined): string | null => {
  const trimmed = value?.replaceAll("\u0000", "").trim();
  return trimmed ? trimmed : null;
};

const integer = (value: string | undefined): number | null => {
  const parsed = Number(value);
  return value && Number.isInteger(parsed) ? parsed : null;
};

function toBook(raw: RawBook, authorNames: Map<string, string>): Book | undefined {
  const id = integer(raw.book_id);
  const title = text(raw.title);
  const image = text(raw.image_url);
  const year = integer(raw.publication_year);
  const pages = integer(raw.num_pages);
  if (!id || !title || !image || image.includes("/nophoto/")) return undefined;
  if (year === null || year < MIN_YEAR || year > MAX_YEAR) return undefined;
  if (pages === null || pages < MIN_PAGES || pages > MAX_PAGES) return undefined;
  const rating = Number(raw.average_rating);
  const names = raw.authors.map(({ author_id }) => authorNames.get(author_id)).filter((name): name is string => Boolean(name));
  return {
    id,
    title,
    authors: [...new Set(names)],
    image_url: image,
    description: text(raw.description),
    isbn: text(raw.isbn),
    publisher: text(raw.publisher),
    language_code: text(raw.language_code),
    num_pages: pages,
    publication_year: year,
    average_rating: raw.average_rating && Number.isFinite(rating) ? rating : null,
    ratings_count: integer(raw.ratings_count),
  };
}

const sqlValue = (value: string | number | null): string => {
  if (value === null) return "NULL";
  if (typeof value === "number") return String(value);
  return `'${value.replaceAll("'", "''")}'`;
};

const bookRow = (book: Book): string =>
  `(${[
    book.id,
    book.title,
    JSON.stringify(book.authors),
    book.image_url,
    book.description,
    book.isbn,
    book.publisher,
    book.language_code,
    book.num_pages,
    book.publication_year,
    book.average_rating,
    book.ratings_count,
  ]
    .map(sqlValue)
    .join(", ")})`;

const BOOKS_INSERT =
  "INSERT INTO books (id, title, authors, image_url, description, isbn, publisher, language_code, num_pages, publication_year, average_rating, ratings_count) VALUES\n";
const FTS_INSERT = "INSERT INTO books_fts (rowid, title) VALUES\n";

function statements(head: string, rows: Iterable<string>): string[] {
  const out: string[] = [];
  let current: string[] = [];
  let size = head.length;
  for (const row of rows) {
    if (row.length + head.length + 2 > STATEMENT_BYTES) throw new Error(`A row is larger than one D1 statement: ${row.slice(0, 80)}…`);
    if (current.length && size + row.length + 2 > STATEMENT_BYTES) {
      out.push(`${head}${current.join(",\n")};\n`);
      current = [];
      size = head.length;
    }
    current.push(row);
    size += row.length + 2;
  }
  if (current.length) out.push(`${head}${current.join(",\n")};\n`);
  return out;
}

async function build(authorsFile: string, bookFiles: string[]) {
  const authorNames = new Map<string, string>();
  for await (const line of lines(authorsFile)) {
    const author = JSON.parse(line) as { author_id: string; name: string };
    const name = text(author.name);
    if (name) authorNames.set(author.author_id, name);
  }
  console.log(`Read ${authorNames.size.toLocaleString("en-US")} authors`);

  const books = new Map<number, Book>();
  let read = 0;
  for (const file of bookFiles) {
    for await (const line of lines(file)) {
      read++;
      const book = toBook(JSON.parse(line) as RawBook, authorNames);
      if (book) books.set(book.id, book);
    }
    console.log(`Read ${file}: ${read.toLocaleString("en-US")} records so far, ${books.size.toLocaleString("en-US")} kept`);
  }

  const sorted = [...books.values()].sort((a, b) => a.id - b.id);
  const all = [
    ...statements(BOOKS_INSERT, sorted.map(bookRow)),
    ...statements(
      FTS_INSERT,
      sorted.map((book) => `(${book.id}, ${sqlValue(book.title)})`),
    ),
  ];

  await rm(SEED_DIR, { recursive: true, force: true });
  await mkdir(SEED_DIR, { recursive: true });
  let file = 0;
  let chunk: string[] = [];
  let size = 0;
  const flush = async () => {
    if (!chunk.length) return;
    file++;
    await Bun.write(join(SEED_DIR, `${String(file).padStart(4, "0")}.sql`), chunk.join(""));
    chunk = [];
    size = 0;
  };
  for (const statement of all) {
    if (size + statement.length > FILE_BYTES) await flush();
    chunk.push(statement);
    size += statement.length;
  }
  await flush();
  console.log(`Wrote ${sorted.length.toLocaleString("en-US")} books in ${all.length} statements and ${file} files to ${SEED_DIR}/`);
}

async function local(path: string) {
  const files = (await readdir(SEED_DIR)).filter((name) => name.endsWith(".sql")).sort();
  if (!files.length) throw new Error(`No SQL files in ${SEED_DIR}/; run bun scripts/seed.ts build first`);
  const db = new Database(path);
  db.run("INSERT INTO books_fts (books_fts) VALUES ('delete-all')");
  db.run("DELETE FROM books");
  for (const name of files) {
    db.run("BEGIN");
    db.run(await Bun.file(join(SEED_DIR, name)).text());
    db.run("COMMIT");
    console.log(`Loaded ${name}`);
  }
  const { total } = db.query("SELECT count(*) AS total FROM books").get() as { total: number };
  console.log(`${path} holds ${total.toLocaleString("en-US")} books`);
  db.close();
}

const [command, ...args] = process.argv.slice(2);
if (command === "build" && args.length >= 2) await build(args[0]!, args.slice(1));
else if (command === "local") await local(args[0] ?? ".data/db.sqlite");
else {
  console.error(USAGE);
  process.exit(1);
}
