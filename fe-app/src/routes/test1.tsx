import { createFileRoute } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'

export const Route = createFileRoute('/test1')({ component: App })

function App() {
  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <Button>My button</Button>
    </main>
  )
}
