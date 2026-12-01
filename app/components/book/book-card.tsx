import { Link } from "@hamur/adapter-react";
import { BookCover, BookCoverSkeleton } from "~/components/book/book-cover.tsx";
import type { BookSummary } from "#shared/books.ts";
import { buildHref, type SearchParams } from "#shared/url-state.ts";

const GRID_SIZES = "(min-width: 1280px) 14vw, (min-width: 1024px) 16vw, (min-width: 768px) 20vw, (min-width: 640px) 25vw, 33vw";

type Props = {
  book: BookSummary;
  priority: boolean;
  searchParams: SearchParams;
};

export function BookCard({ book, priority, searchParams }: Props) {
  const back = buildHref(searchParams);
  const href = back === "/" ? `/${book.id}` : `/${book.id}?${back.slice(2)}`;

  return (
    <Link
      className="focus-visible:ring-action focus-visible:ring-offset-surface dark:focus-visible:ring-offset-surface-dark group relative block rounded-md transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      to={href}
    >
      <BookCover className="group-hover:shadow-soft transition-shadow" priority={priority} sizes={GRID_SIZES} src={book.image_url} title={book.title} />
      <span className="sr-only">{book.title}</span>
    </Link>
  );
}

export function BookCardSkeleton() {
  return <BookCoverSkeleton />;
}
