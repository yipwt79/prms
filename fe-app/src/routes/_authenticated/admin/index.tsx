import { createFileRoute, Link } from '@tanstack/react-router'
import AdminPassengerLevelSummaryCard from '@/components/shadcn-studio/blocks/admin-passenger-level-summary';
import AdminResourceSummaryCard from '@/components/shadcn-studio/blocks/admin-resourece-summary';
import { useQuery } from '@tanstack/react-query';
import { getAdminPassengerLevelSummary, getAdminResourceSummary } from '#/data/analytics';
import { Resource as ResourceEnum} from '#/common/enums/resource.enum';

import {
    CalendarX2Icon,
    TriangleAlertIcon,
    TruckIcon,
    AwardIcon,
    TrophyIcon,
    GemIcon, 
    Blocks,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/')({
    component: RouteComponent,
})

function RouteComponent() {
  const { 
    data: adminPassengerLevelSummaryData, 
    isLoading : isLoadingAdminPassengerLevelSummary,
  } = useQuery({
      queryKey: ['admin-passenger-level-summary'],
      queryFn: () => getAdminPassengerLevelSummary({
          data: {}
      }),
  })
  
  if (adminPassengerLevelSummaryData) {
    // add the icons
    adminPassengerLevelSummaryData[0].icon = <AwardIcon className='h-4 w-4' />;
    adminPassengerLevelSummaryData[1].icon = <TrophyIcon className='h-4 w-4' />;
    adminPassengerLevelSummaryData[2].icon = <GemIcon className='h-4 w-4' />;
  }

  const resourceValues = Object.values(ResourceEnum);

  return (
    <div className='grid grid-cols-2 gap-6 lg:grid-cols-3'>
      <div className='col-span-full grid gap-6 sm:grid-cols-3 md:max-lg:grid-cols-1'>
          {!isLoadingAdminPassengerLevelSummary && adminPassengerLevelSummaryData.map((item, index) => (
              <AdminPassengerLevelSummaryCard
                  key={index}
                  icon={item.icon}
                  title={`Summary`}
                  passengerLevelName={item.passengerLevelMetadata.name}
                  totalUsers={item.totalUsers.toString()}
                  resources={item.passengerLevelMetadata.resourcesDisplay}
              />
          ))}
      </div>
      
      {resourceValues.map((resourceCode, index) => {
        // return (<div>{resourceCode}</div>);
        const { 
          data: adminResourceSummaryData, 
          isLoading : isLoadingAdminResourceSummary,
        } = useQuery({
            queryKey: ['admin-resource-summary', resourceCode],
            queryFn: () => getAdminResourceSummary({
                data: {
                  code: resourceCode
                }
            }),
        })

        if (isLoadingAdminResourceSummary) return (<span>loading...</span>);
        return <AdminResourceSummaryCard icon={<Blocks className='h-4 w-4' />} key={index} className="" resourceSummary={adminResourceSummaryData} />;

      })}
    </div>
  )
}