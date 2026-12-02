import { Link, useHead } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"
import { EmptyState } from "#app/components/ui/empty-state.tsx"

export default function NotFound() {
  useHead({ title: "Book not found" })

  return (
    <EmptyState body="We couldn't find a book with that id." title="Book not found">
      <Button className="mt-1" render={<Link to="/" />} variant="secondary">
        Back to the shelf
      </Button>
    </EmptyState>
  )
}
