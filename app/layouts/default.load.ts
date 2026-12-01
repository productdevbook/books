import type { Load } from "hamur/app";
import { countBooks } from "#server";
import { DEFAULT_SEARCH } from "~/books.ts";

export const searchKeys = [];

export const load = (async () => ({ catalogSize: await countBooks(DEFAULT_SEARCH) })) satisfies Load;
