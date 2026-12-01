import { useData, useRoute } from "@hamur/adapter-react";
import { BookGrid } from "~/components/book/book-grid.tsx";
import { BookPagination } from "~/components/book/book-pagination.tsx";
import { bookSearch } from "#shared/book-search.ts";
import type { Route } from "./+types/index";

export const search = bookSearch;

export default function Page() {
  const { books, total } = useData<Route.Name>();
  const route = useRoute<Route.Name>();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 px-4 py-5 transition-opacity duration-200 ease-out group-has-[[data-filtering]]:opacity-60 sm:px-6">
        <BookGrid books={books} search={route.search} />
      </div>
      <footer className="border-divider dark:border-divider-dark mt-auto border-t px-4 py-3 sm:px-6">
        <BookPagination search={route.search} totalResults={total} />
      </footer>
    </div>
  );
}
