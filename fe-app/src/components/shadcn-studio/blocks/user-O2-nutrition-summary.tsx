import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader } from '#/components/ui/card'
import { cn } from '#/lib/utils'
import { PeriodChartHourly } from '#/components/period-chart-hourly'

type UserO2NutritionSummaryCardProps = {
  icon: ReactNode
  data: any[]
  className?: string
}

const UserO2NutritionSummaryCard = ({
  icon,
  data, 
  className,
}: UserO2NutritionSummaryCardProps ) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex items-center'>
        <div className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md'>
          {icon}
        </div>
        <span className='text-2xl'>{`User O2 & nutrition`}</span>
      </CardHeader>
      <CardContent className='flex flex-col gap-2'>
        {/* <span className='font-semibold'>{title}</span> */}
        {/* <p className='space-x-2'>
          <span className='text-sm'>{changePercentage}</span>
          <span className='text-muted-foreground text-sm'>than last week</span>
        </p>
          */}
        <ul className="ml-6">
        {data.map((item, index) => {
          return (
            <li className="list-disc" key={index}>
              <span className='font-semibold'>{item.resource.name}</span>
              <p className='space-x-2'>
                <span className='text-sm'>Last intake at:</span>
                <span className='text-muted-foreground text-sm'>{item.info.lastIntakeAt}</span>
              </p>
              <p className='space-x-2'>
                <span className='text-sm'>Number of intakes today:</span>
                <span className='text-muted-foreground text-sm'>{item.info.numOfIntakesToday}</span>
              </p>
              <div className='max-w-full mt-2 mx-2'>
                <PeriodChartHourly chartData={item.info.last24hours} />
              </div>
            </li>
          )
        })}
        </ul>
      </CardContent>
    </Card>
  )
}

export default UserO2NutritionSummaryCard;