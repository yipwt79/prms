import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full " />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full " />
        {/* <p className="island-kicker mb-3">TanStack Start Base Template</p> */}
        <h1 className=" mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Passenger Resource Management System
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Earth → Mars | Settlement Mission
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/auth/login"><Button variant='outline' size="lg">Login</Button></Link>
        </div>
      </section>
    </main>
  )
}
