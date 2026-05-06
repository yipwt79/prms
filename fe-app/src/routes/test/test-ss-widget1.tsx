import { createFileRoute } from '@tanstack/react-router';
// import ProductInsightsCard from '@/components/shadcn-studio/blocks/widget-product-insights'
import PassengerResourceCard from '@/components/shadcn-studio/blocks/widget-passenger-resource'

export const Route = createFileRoute('/test/test-ss-widget1')({
  component: RouteComponent,
})

const arrList = [1,2,3,4,5,6];

function RouteComponent() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 p-4">
      {arrList.map((i) => (
        <PassengerResourceCard key={i} />
      ))}
    </div>
  )
}
