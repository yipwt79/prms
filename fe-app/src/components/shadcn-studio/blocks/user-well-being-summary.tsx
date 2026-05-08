import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader } from '#/components/ui/card'
import { cn } from '#/lib/utils'

type UserWellBeingSummaryCardProps = {
  icon: ReactNode
  data: any[]
  className?: string
}

const UserWellBeingSummaryCard = ({
  icon,
  data, 
  className,
}: UserWellBeingSummaryCardProps ) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex items-center'>
        <div className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md'>
          {icon}
        </div>
        <span className='text-2xl'>{`User well-being`}</span>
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
                <span className='text-sm'>Last used:</span>
                <span className='text-muted-foreground text-sm'>{item?.info?.lastUsed ? item?.info?.lastUsed : 'N/A'}</span>
              </p>
              <p className='space-x-2'>
                <span className='text-sm'>duration:</span>
                <span className='text-muted-foreground text-sm'>{item?.info?.duration ? item?.info?.duration : 'N/A'}</span>
              </p>
            </li>
          )
        })}
        </ul>
      </CardContent>
    </Card>
  )
}

export default UserWellBeingSummaryCard;