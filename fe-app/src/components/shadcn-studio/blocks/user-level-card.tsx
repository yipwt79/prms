import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader } from '#/components/ui/card'
import { cn } from '#/lib/utils'
import type { currentUser } from '#/types/current-user'
import { PassengerLevel } from '#/common/enums/passengerLevel.enum'

type UserWellBeingSummaryCardProps = {
  icon: ReactNode
  currentUser: currentUser
  className?: string
}

const UserLevelCard = ({
  icon,
  currentUser, 
  className,
}: UserWellBeingSummaryCardProps ) => {
  console.log('currentUser:', currentUser);
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex items-center'>
        <div className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md'>
          {icon}
        </div>
        <span className='text-2xl'>{`Your info `}</span>
      </CardHeader>
      <CardContent className='flex flex-col gap-2'>
        <span className='font-semibold'>{`Details`}</span>
        <p className='space-x-2'>
          <span className='text-sm'>{`Full name`}</span>
          <span className='text-muted-foreground text-sm'>
            { currentUser.fullName }
          </span>
        </p>
        <p className='space-x-2'>
          <span className='text-sm'>{`Email`}</span>
          <span className='text-muted-foreground text-sm'>
            { currentUser.email }
          </span>
        </p>
        <p className='space-x-2'>
          <span className='text-sm'>{`Level`}</span>
          <span className='text-muted-foreground text-sm'>
            { currentUser.passengerLevel === PassengerLevel.Silver ? 'Silver' 
              : currentUser.passengerLevel === PassengerLevel.Gold ? 'Gold'
              : currentUser.passengerLevel === PassengerLevel.Platinum ? 'Platinum' : '-' }
          </span>
        </p>
        
      </CardContent>
    </Card>
  )
}

export default UserLevelCard;