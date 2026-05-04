// src/components/DialogUpdateResource.tsx

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

// Form related imports
import { 
  useForm, 
  // Controller 
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitHandler } from "react-hook-form";
import { type inferredUpdateResourceSchema, updateResourceSchema } from "@/types/update-resource";
import { useUpdateResource } from "@/hooks/react-query/update-resource";
// import { PassengerLevel } from '#/common/enums/passengerLevel.enum'

// UI related imports
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  // DialogTrigger,
} from "@/components/ui/dialog"
// import {
//   Select,
//   SelectContent,
//   SelectGroup,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select"
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldDescription } from "@/components/ui/field"
import { Input } from '@/components/ui/input'
import { Label } from "@/components/ui/label"
// import { Checkbox } from "@/components/ui/checkbox"


export function DialogUpdateResource({
  open, 
  setOpen,
  resourceData
}: {
  open: boolean,
  setOpen: (val: boolean) => void,
  resourceData: Partial<inferredUpdateResourceSchema>
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient()
  const { mutate: updateResource } = useUpdateResource();
  const {
    register,
    handleSubmit,
    // control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      id: resourceData.id,
      name: resourceData.name,
      description: resourceData.description,
      initialQty: resourceData.initialQty,
      currentQty: resourceData.currentQty,
    },
    resolver: zodResolver(updateResourceSchema),
  });

  useEffect(() => {
    reset({
      id: resourceData.id,
      name: resourceData.name,
      description: resourceData.description,
      initialQty: resourceData.initialQty,
      currentQty: resourceData.currentQty,
    });
  }, [resourceData, reset]);

  const onSubmit: SubmitHandler<inferredUpdateResourceSchema> = (data) => {
    console.log('DialogUpdateResource - onSubmit')
    updateResource(data, {
      onSuccess: async (data) => {
        console.log('updateResource OK:', data);
        await queryClient.invalidateQueries({ queryKey: ['resources'] })
        setServerError(null)
        reset()
        setOpen(false)
      },
      onError: (error) => {
        setServerError(error.message);
      }
    });
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Update resource</DialogTitle>
            <DialogDescription className="pb-4">
              Enter resource details
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="pb-4">
            <Field>
              <Label htmlFor="name-1">Name</Label>
              <Input id="name-1" {...register("name")} />
              {errors.name && (
                <p className="text-red-500 text-sm">{errors.name.message}</p>
              )}
            </Field>
            <Field>
              <Label htmlFor="description-1">Description</Label>
              <Input id="description-1" {...register("description")} />
              {errors.description && (
                <p className="text-red-500 text-sm">{errors.description.message}</p>
              )}
            </Field>
            <Field>
              <Label htmlFor="initialQty-1">Initial Qty</Label>
              <Input id="initialQty-1" type="number" {...register("initialQty")} />
              {errors.initialQty && (
                <p className="text-red-500 text-sm">{errors.initialQty.message}</p>
              )}
            </Field>
            <Field>
              <Label htmlFor="currentQty-1">Current Qty</Label>
              <Input id="currentQty-1" type="number" {...register("currentQty")} />
              <FieldDescription>
                Current qty must be less than or equal to initial qty
              </FieldDescription>
              {errors.currentQty && (
                <p className="text-red-500 text-sm">{errors.currentQty.message}</p>
              )}
            </Field>
          </FieldGroup>
          {serverError && (
            <p className="text-red-500 text-sm pb-4">{serverError}</p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}