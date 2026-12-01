import { useData } from "@hamur/adapter-react";
import { BookGrid } from "~/components/book/book-grid.tsx";
import { BookPagination } from "~/components/book/book-pagination.tsx";
import type { BookSummary } from "#shared/books.ts";
import type { SearchParams } from "#shared/url-state.ts";

export default function Page() {
  const { books, total, searchParams } = useData<{ books: BookSummary[]; total: number; searchParams: SearchParams }>();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 px-4 py-5 transition-opacity duration-200 ease-out group-has-[[data-filtering]]:opacity-60 sm:px-6">
        <BookGrid books={books} searchParams={searchParams} />
      </div>
      <footer className="border-divider dark:border-divider-dark mt-auto border-t px-4 py-3 sm:px-6">
        <BookPagination searchParams={searchParams} totalResults={total} />
      </footer>
    </div>
  );
}
