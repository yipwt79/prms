

import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader } from '#/components/ui/card'
import { toast } from "sonner"
import { Separator } from '#/components/ui/separator'
import { type Resource } from '#/data/resource'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitHandler } from "react-hook-form";

import {
  useInitiateAccessResource, useUpdateAccessResource, useManageAccessResource
} from '@/hooks/react-query/passengers-resources-manage-access';
import {
   type inferredInitiateAccessResourceSchema, 
   type inferredUpdateAccessResourceSchema,
   type inferredManageAccessResourceSchema,
   initiateAccessResourceSchema, 
   updateAccessResourceSchema,
   manageAccessResourceSchema,
} from '@/types/passengers-resources-manage-access';
import {
  useForm,
  // Controller
} from "react-hook-form";
import { useEffect } from "react";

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

  const { mutate: manageAccessResource } = useManageAccessResource();
  const {
      register,
      handleSubmit,
      // control,
      reset,
      getValues,
      formState: { errors },
    } = useForm<inferredManageAccessResourceSchema>({
      defaultValues: {
        id: resource.id,
        resourceTrackingStatus: resource.type === 'consumption' ?  'consumed' : 
                                resourceTrackingStatus === 'in_use' ? 'usage_completed' : 'in_use',
        // eventType: "initiate-access",
        eventType: resource.type === 'consumption' ?  'initiate-access' : 
                                resourceTrackingStatus === 'in_use' ? 'update-access' : 'initiate-access',
        qty: 1,
      },
      resolver: zodResolver(manageAccessResourceSchema),
    });

  useEffect(() => {
    reset({
      id: resource.id,
      resourceTrackingStatus: resource.type === 'consumption' ? 'consumed' :
                              resourceTrackingStatus === 'in_use' ? 'usage_completed' : 'in_use',
      eventType: resource.type === 'consumption' ? 'initiate-access' :
                 resourceTrackingStatus === 'in_use' ? 'update-access' : 'initiate-access',
      qty: 1,
    });
  }, [resourceTrackingStatus, resource]);

  const onSubmit: SubmitHandler<inferredManageAccessResourceSchema> = (data) => {
    manageAccessResource(data, {
      onSuccess: async (data) => {
        console.log('manageAccessResource OK:', data);
        await queryClient.invalidateQueries({ queryKey: ['passenger-resources'] })
        await queryClient.invalidateQueries({ queryKey: ['passenger-resource-trackings'] })
        toast.info(data.message, { position: "top-center" });
        
      },
      onError: (error) => {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.log('manageAccessResource error:', message);
        toast.error(message, { position: "top-center" });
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
          {/* <Button onClick={() => {
              console.log(getValues());
            }} >Get values</Button> */}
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