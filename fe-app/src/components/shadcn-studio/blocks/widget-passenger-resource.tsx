

import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader } from '#/components/ui/card'

import { Separator } from '#/components/ui/separator'
import { type Resource } from '#/data/resource'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitHandler } from "react-hook-form";

import {
  useInitiateAccessResource, useUpdateAccessResource } from '@/hooks/react-query/passengers-resources-manage-access';
import {
   type inferredInitiateAccessResourceSchema, 
   type inferredUpdateAccessResourceSchema,
   initiateAccessResourceSchema, 
   updateAccessResourceSchema
} from '@/types/passengers-resources-manage-access';
import { 
  useForm, 
  // Controller 
} from "react-hook-form";

const PassengerResourceCard = ({ 
  className,
  resource,
  resourceTrackingStatus = '',
}: { 
  className?: string
  resource: Resource,
  resourceTrackingStatus?: string
}) => {
  const queryClient = useQueryClient();

  const { mutate: initiateAccessResource } = useInitiateAccessResource();
  const {
      register,
      handleSubmit,
      // control,
      reset,
      formState: { errors },
    } = useForm<inferredInitiateAccessResourceSchema>({
      defaultValues: {
        id: resource.id,
        resourceTrackingStatus: resource.type === 'consumption' ?  'consumed' : 'in_use',
        eventType: "initiate-access",
        qty: 1,
      },
      resolver: zodResolver(initiateAccessResourceSchema),
    });

  const onSubmit: SubmitHandler<inferredInitiateAccessResourceSchema> = (data) => {
    
    initiateAccessResource(data, {
      onSuccess: async (data) => {
        console.log('initiateAccessResource OK:', data);
        await queryClient.invalidateQueries({ queryKey: ['passenger-resources'] })
        await queryClient.invalidateQueries({ queryKey: ['passenger-resource-trackings'] })
      },
      onError: (error) => {
        // setServerError(error.message);
      }
    });
  };

  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex justify-between'>
        <div className='flex flex-col gap-1 min-h-18'>
          <span className='text-xl font-semibold '>{resource.name}</span>
          <span className='text-muted-foreground text-sm'>{resource.description}</span>
        </div>

      </CardHeader>
      <CardContent className='space-y-4'>
        <Separator />

        <div className='flex items-center justify-between gap-1'>
          <div className='flex flex-col gap-1'>
            <span className='text-lg'>Type: {resource.type}</span>
            <span className='text-lg font-semibold'>Qty available: {resource.currentQty}</span>
          </div>
        </div>

        <div>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Button 
              type="submit"
              variant={resourceTrackingStatus === 'in_use' ? 'outline' : 'default'}
            >
              { resource.type === 'consumption' ? 'Consume' : 
                resourceTrackingStatus === 'in_use' ? 'Close Access' : 'Initiate Access' }
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}

export default PassengerResourceCard