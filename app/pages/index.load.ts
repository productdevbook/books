import { countBooks, listBooks } from "#server";
import type { Route } from "./+types/index";

export const load = (async ({ search }) => {
  const [books, total] = await Promise.all([listBooks(search), countBooks(search)]);
  return { books, total };
}) satisfies Route.Load;
