import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader } from '#/components/ui/card'
import { cn } from '#/lib/utils'
import type { Resource } from '#/data/resource'
import { PeriodChart } from '#/components/period-chart';

// Statistics card data type
type AdminResourceSummaryCardProps = {
  icon: ReactNode
  resourceSummary: {
    resource: Resource,
    last7Days: {date: string; qty: number}[]
  }
  className?: string
}

const AdminResourceSummaryCard = ({ 
  icon, 
  resourceSummary, 
  className, 
}: AdminResourceSummaryCardProps) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex items-center'>
        <div className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md'>
          {icon}
        </div>
        <span className='text-2xl'>{resourceSummary.resource.name}</span>
      </CardHeader>
      <CardContent className='flex flex-col gap-2'>
        <span className='font-semibold'>{`Last 7 days`}</span>
        
        {/* <p className='space-x-2'>
          <span className='text-sm'>Total users:</span>
          <span className='text-muted-foreground text-sm'>{totalUsers}</span>
        </p>
        <span className='font-semibold' >Resources:</span>
        <ul className="ml-6">
          {resources?.map((item) => <li className="list-disc" >{item}</li>)}
        </ul> */}
        <PeriodChart chartData={resourceSummary.last7Days}/>
      </CardContent>
    </Card>
  )
}

export default AdminResourceSummaryCard
