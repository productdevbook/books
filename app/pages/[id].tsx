import { useData } from "@hamur/adapter-react";
import { BackToBooksLink } from "~/components/book/back-to-books-link.tsx";
import { BookDetail } from "~/components/book/book-detail.tsx";
import type { BookDetails } from "#shared/books.ts";

export default function Page() {
  const { book } = useData<{ book: BookDetails }>();

  return (
    <div className="flex flex-1 flex-col px-4 py-5 sm:px-6">
      <BackToBooksLink className="mb-6" />
      <div>
        <BookDetail book={book} />
      </div>
    </div>
  );
}
