import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query';
import UserWellBeingSummaryCard from '#/components/shadcn-studio/blocks/user-well-being-summary'
import UserO2NutritionSummaryCard from '#/components/shadcn-studio/blocks/user-O2-nutrition-summary'
import UserLevelCard from '#/components/shadcn-studio/blocks/user-level-card'
import { getUserWellBeingSummary, getUserO2NutritionSummary } from '#/data/analytics';
import {
  useAuthStore,
} from "#/zustand-stores/auth";

import {
    Info,
    HeartPlus 
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/dashboard/')({
  component: RouteComponent,
})

function RouteComponent() {
  const currentUser = useAuthStore.getState().currentUser;

  const { 
    data: userWellBeingSummaryData, 
    isLoading : isLoadingUserWellBeingSummary,
  } = useQuery({
      queryKey: ['user-well-being-summary'],
      queryFn: () => getUserWellBeingSummary({
          data: {}
      }),
  })

  const { 
    data: userO2NutritionSummaryData, 
    isLoading : isLoadingUserO2NutritionSummary,
  } = useQuery({
      queryKey: ['user-O2-nutrition-summary'],
      queryFn: () => getUserO2NutritionSummary({
          data: {}
      }),
  })
  
  return (
    <div className='grid grid-cols-2 gap-6 lg:grid-cols-2'>
      {currentUser && <UserLevelCard 
        icon={<Info className='h-4 w-4' />} 
        currentUser={currentUser} 
        className='col-span-full'
      />}
      {!isLoadingUserWellBeingSummary && <UserWellBeingSummaryCard icon={<HeartPlus className='h-4 w-4' />} data={userWellBeingSummaryData}/>}
      {!isLoadingUserO2NutritionSummary && <UserO2NutritionSummaryCard icon={<HeartPlus className='h-4 w-4' />} data={userO2NutritionSummaryData}/>}
    </div>
  )
}
