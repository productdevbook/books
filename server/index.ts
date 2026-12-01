import { defineServer } from "hamur/server";
import { limitHandlers } from "./limits.ts";

export { countBooks, getBook, listBooks } from "./books.ts";
export { sitemapBooks } from "./sitemap.ts";

export default defineServer({ handlerMiddleware: [limitHandlers] });
