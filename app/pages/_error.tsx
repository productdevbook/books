import { clearError } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"
import { ErrorState } from "#app/components/ui/error-state.tsx"

export default function PageError() {
  return (
    <ErrorState body="We couldn't load this page. Please try again." title="Something went wrong">
      <Button className="mt-1" onClick={() => void clearError()} size="sm" variant="secondary">
        Try again
      </Button>
    </ErrorState>
  )
}
