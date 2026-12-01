import type { Load } from "hamur/app";
import { countBooks, listBooks } from "#server";
import { parseSearchParams } from "#shared/url-state.ts";

export const load = (async ({ query }) => {
  const searchParams = parseSearchParams(query);
  const [books, total] = await Promise.all([listBooks(searchParams), countBooks(searchParams)]);
  return { books, total, searchParams };
}) satisfies Load;
