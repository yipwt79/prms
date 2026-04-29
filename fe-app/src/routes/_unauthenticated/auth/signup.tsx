import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_unauthenticated/auth/signup')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_unauthenticated/auth/signup"!</div>
}
