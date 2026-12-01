import { Link } from "@hamur/adapter-react";
import { Button } from "~/components/ui/button.tsx";
import { EmptyState } from "~/components/ui/empty-state.tsx";

export default function NotFound() {
  return (
    <EmptyState body="We couldn't find a book with that id." title="Book not found">
      <Button className="mt-1" render={<Link to="/" />} variant="secondary">
        Back to the shelf
      </Button>
    </EmptyState>
  );
}
