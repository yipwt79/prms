import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/no-access')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4">
      {/* <p className="text-muted-foreground text-sm">404</p> */}
      <h1 className="text-2xl font-semibold tracking-tight">Access denied</h1>
      <p className="text-muted-foreground text-sm">
        Sorry, you do not have access.
      </p>
      <Link
        to="/dashboard"
        className="text-sm underline underline-offset-4"
      >
        Go to dashboard
      </Link>
    </div>
  )
}
