import { Link, useHead } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"
import { EmptyState } from "#app/components/ui/empty-state.tsx"

export default function NotFound() {
  useHead({ title: "Page not found" })

  return (
    <EmptyState body="That page isn't in the catalog." title="Page not found">
      <Button className="mt-1" render={<Link to="/" />} variant="secondary">
        Back to the shelf
      </Button>
    </EmptyState>
  )
}
