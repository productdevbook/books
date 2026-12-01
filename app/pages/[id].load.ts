import type { Load, LoadHead } from "hamur/app";
import { getBook } from "#server";
import { getLargeBookImageUrl } from "#shared/book-constants.ts";

export const searchKeys = [];

export const load = (async ({ params }) => ({ book: await getBook({ id: String(params.id) }) })) satisfies Load;

export const head = (({ data }) => ({
  title: data.book.title,
  seo: {
    description: data.book.description ?? undefined,
    ogTitle: data.book.title,
    ogDescription: data.book.description ?? undefined,
    ogImage: getLargeBookImageUrl(data.book.image_url),
  },
})) satisfies LoadHead<typeof load>;
