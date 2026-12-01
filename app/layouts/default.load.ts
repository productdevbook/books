import type { Load } from "hamur/app";
import { countBooks } from "#server";

export const searchKeys = [];

export const load = (async () => ({ catalogSize: await countBooks({}) })) satisfies Load;
