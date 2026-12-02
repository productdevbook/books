import { clearError } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"
import { ErrorState } from "#app/components/ui/error-state.tsx"

export default function BookError() {
  return (
    <ErrorState
      body="We couldn't load this book's details. Please try again."
      title="Can't load book"
    >
      <Button className="mt-1" onClick={() => void clearError()} size="sm" variant="secondary">
        Try again
      </Button>
    </ErrorState>
  )
}
