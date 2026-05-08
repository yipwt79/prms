import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader } from '#/components/ui/card'
import { cn } from '#/lib/utils'

type AdminPassengerLevelSummaryCardProps = {
  icon: ReactNode
  passengerLevelName: string
  title: string // Summary
  totalUsers: string
  className?: string
  resources?: string[]
}

const AdminPassengerLevelSummaryCard = ({ 
  icon, 
  passengerLevelName, 
  title, 
  totalUsers, 
  className, 
  resources 
}: AdminPassengerLevelSummaryCardProps) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex items-center'>
        <div className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md'>
          {icon}
        </div>
        <span className='text-2xl'>{passengerLevelName}</span>
      </CardHeader>
      <CardContent className='flex flex-col gap-2'>
        <span className='font-semibold'>{title}</span>
        {/* <p className='space-x-2'>
          <span className='text-sm'>{changePercentage}</span>
          <span className='text-muted-foreground text-sm'>than last week</span>
        </p>
          */}
         <p className='space-x-2'>
          <span className='text-sm'>Total users:</span>
          <span className='text-muted-foreground text-sm'>{totalUsers}</span>
        </p>
        <span className='font-semibold' >Resources:</span>
        <ul className="ml-6">
          {resources?.map((item) => <li className="list-disc" >{item}</li>)}
        </ul>
      </CardContent>
    </Card>
  )
}

export default AdminPassengerLevelSummaryCard
