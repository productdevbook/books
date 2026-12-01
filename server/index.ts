import { defineServer } from "hamur/server";
import { limitHandlers } from "./limits.ts";

export { countBooks, getBook, listBooks } from "./books.ts";

export default defineServer({ handlerMiddleware: [limitHandlers] });
