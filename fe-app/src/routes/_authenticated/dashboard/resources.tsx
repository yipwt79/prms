// src/routes/_authenticated/dashboard/resources.tsx

import { useQuery } from '@tanstack/react-query'

import { createFileRoute, Link } from '@tanstack/react-router'
import PassengerResourceCard from '@/components/shadcn-studio/blocks/widget-passenger-resource'
import { getPassengerResources, getPassengerResourceTrackings, type Resource } from '#/data/resource'

export const Route = createFileRoute('/_authenticated/dashboard/resources')({
  component: RouteComponent,
})

function RouteComponent() {
  const { 
    data: dataResources, 
    isLoading : isLoadingResources
  } = useQuery({
      queryKey: ['passenger-resources'],
      queryFn: () => getPassengerResources({
          data: {}
      }),
  })

  const resources = dataResources?.resources;

  const { 
    data: dataResourceTrackings, 
    isLoading : isLoadingResourceTrackings,
    isSuccess: isSuccessResourceTrackings
  } = useQuery({
      queryKey: ['passenger-resource-trackings'],
      queryFn: () => getPassengerResourceTrackings({
          data: {
            status: 'in_use'
          }
      }),
      enabled: !!resources, 
  })

  if (isSuccessResourceTrackings) {
    // console.log('resources:', resources);
    // console.log('dataResourceTrackings:', dataResourceTrackings);
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Your Resources</h2>
      </div>

      {/* { isLoadingResources || isLoadingResourceTrackings ? (
        <div>Loading resources...</div>
      )}  */}
      
      {isSuccessResourceTrackings && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {dataResources.resources.map((resource: Resource, i: number) => {
            const result = dataResourceTrackings.resourceTrackings.find((elem: any) => {
              return resource.id === elem.resourceId
            });
            // console.log('result:',result);

            return (
              <PassengerResourceCard 
                key={i} 
                resource={resource}
                resourceTrackingStatus={ result ? 'in_use' :  undefined }
              />
            );
          })}
        </div>
      )}
    </div>
  )
}
