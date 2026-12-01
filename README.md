<p align="center"><img src="public/hamur.svg" width="72" height="72" alt="Hamur"></p>

<h1 align="center">Hamur Books</h1>

<p align="center">
  <a href="https://github.com/nextjs/next-books">NextBooks</a>, rebuilt on <a href="https://hamur.dev">Hamur</a> with React.
</p>

<p align="center">
  <a href="https://hamur-books.srvrun.workers.dev"><b>Live demo</b></a> &nbsp;·&nbsp;
  <a href="https://hamur.dev"><b>Hamur docs</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/nextjs/next-books"><b>Original</b></a>
</p>

A Goodreads catalog: a grid of covers, search as you type, filters for year, rating, length, language and book lists, all kept in the URL, pagination, and a page per book. Same app as the original, every page server-rendered, running on a Cloudflare Worker with the catalog in D1.

## The data

111,577 books from the [UCSD Book Graph](https://mengtingwan.github.io/data/goodreads.html) (Mengting Wan and Julian McAuley): the `young_adult` and `children` genre files (217,480 records), joined with `goodreads_book_authors.json.gz` for the author names. `scripts/seed.ts` keeps a book when it has a title, a cover that is not Goodreads' `nophoto` placeholder, a publication year from 1950 to 2023 and 1 to 1,000 pages, the range the original's filters always apply, so every row it keeps can be shown. The cover URLs are the ones the dataset gives (`images.gr-assets.com`).

Search runs on an FTS5 index of the titles (`porter unicode61 remove_diacritics 2`): the words must all match, stemmed and without accents, as Postgres' `to_tsvector` with `unaccent` did in the original.

## Run

Hamur is not on npm yet, so the app links it from a framework checkout in `../cati`.

```sh
bun run setup        # link Hamur and install
bunx hamur db migrate   # create .data/db.sqlite, the local database @hamur/db uses by default
```

Download the dataset files, write the SQL batches and load them:

```sh
B=https://mcauleylab.ucsd.edu/public_datasets/gdrive/goodreads
curl -LO $B/goodreads_book_authors.json.gz
curl -LO $B/byGenre/goodreads_books_young_adult.json.gz
curl -LO $B/byGenre/goodreads_books_children.json.gz
bun scripts/seed.ts build goodreads_book_authors.json.gz goodreads_books_young_adult.json.gz goodreads_books_children.json.gz
bun scripts/seed.ts local
```

```sh
bun run dev          # http://localhost:3000
bun run build && bun run start
```

## Deploy

```sh
bunx wrangler d1 create hamur-books          # put its id in wrangler.json
bunx hamur build --mode cloudflare
bunx wrangler d1 migrations apply hamur-books --remote --config .output/wrangler.json
for f in .data/seed/*.sql; do bunx wrangler d1 execute hamur-books --remote --config .output/wrangler.json --yes --file "$f"; done
bunx wrangler deploy --config .output/wrangler.json
```

Each seed file is under 8 MB and each `INSERT` under 90 KB, inside D1's statement limit.

## From Next to Hamur

| NextBooks | Hamur Books |
|---|---|
| `next.config.ts` | `hamur.config.ts`; `$env.cloudflare` is the Worker build |
| `app/layout.tsx` | `app/layouts/default.tsx`, with `app.head` in the config for `<html>` and `<body>` |
| `app/page.tsx`, async Server Components in `Suspense` | `app/pages/index.tsx`, its data from `index.load.ts`, read with `useData()` |
| `app/[id]/page.tsx`, `generateMetadata` | `app/pages/[id].tsx`, and `head` exported from `[id].load.ts` |
| `app/[id]/not-found.tsx`, `error.tsx`, `app/not-found.tsx` | `[id].not-found.tsx`, `[id].error.tsx`, `_not-found.tsx`, `_error.tsx` |
| `'use cache'`, `cacheLife('hours')` | `defineCachedFunction` and `cache` on `GET` handlers, one hour |
| Drizzle over Neon Postgres, `unaccent`, `to_tsvector` | `@hamur/db` over D1 (SQLite locally), FTS5 with `remove_diacritics` |
| `next/image` | `<img>` with the Goodreads URL; transforms of remote images at run time do not run on Workers |
| `next/font/google` (Geist) | `@hamur/fonts`, files served from the app's origin |
| `@tailwindcss/postcss` | `bun-plugin-tailwind` in `build.plugins` |
| `useRouter`, `useSearchParams`, `useTransition`, `useOptimistic` | `useRouter().replace`, `useRoute().query`, local pending state |
| `useLinkStatus` from `next/link` | `useLinkStatus` from `@hamur/adapter-react` |
| `@fast-link/next`, `prefetch={true}` | `Link`, which prefetches the page and its data on hover and focus |
| `next-themes` | a script in `app.head` and `localStorage` |
| `@ariakit/react` dialog | a `<dialog>` element |
| `useOffline` from `next/offline` | `useOnline` from `@hamur/adapter-react` |
| `@vercel/analytics`, `@vercel/speed-insights` | removed |

The Classics and Sci-Fi & Fantasy lists name ISBNs of adult editions, which the two genre files do not hold, so they show no books here; Popular does.

## License

MIT. Original © the nextjs/next-books authors. The dataset is from the UCSD Book Graph; cite Mengting Wan and Julian McAuley, "Item Recommendation on Monotonic Behavior Chains" (RecSys 2018), when you use it.
