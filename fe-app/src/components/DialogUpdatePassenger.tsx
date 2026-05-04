// src/components/DialogUpdatePassenger.tsx
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

// Form related imports
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitHandler } from "react-hook-form";
import { type inferredUpdateUserSchema, updateUserSchema } from "@/types/update-user";
import { useUpdateUser } from "@/hooks/react-query/update-user";
import { PassengerLevel } from '#/common/enums/passengerLevel.enum'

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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from '@/components/ui/button'
// import {
//     Plus,
// } from 'lucide-react'
import { Field, FieldGroup, FieldDescription } from "@/components/ui/field"
import { Input } from '@/components/ui/input'
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

export function DialogUpdatePassenger({
  open, 
  setOpen,
  userData
}: {
  open: boolean,
  setOpen: (val: boolean) => void,
  userData: Partial<inferredUpdateUserSchema>
}) {
  console.log('DialogUpdatePassenger - open:', open);
  console.log('DialogUpdatePassenger - userData:', userData);

  // pass in row data
  // const [open, setOpen] = useState(true);
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient()
  const { mutate: updateUser } = useUpdateUser();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      id: userData.id,
      fullName: userData.fullName,
      username: userData.username,
      email: userData.email,
      password: "",
      isActive: userData.isActive,
      passengerLevel: userData.passengerLevel
    },
    resolver: zodResolver(updateUserSchema),
  });

  useEffect(() => {
    reset({
      id: userData.id,
      fullName: userData.fullName,
      username: userData.username,
      email: userData.email,
      password: "",
      isActive: userData.isActive,
      passengerLevel: userData.passengerLevel,
    });
  }, [userData, reset]);

  const onSubmit: SubmitHandler<inferredUpdateUserSchema> = (data) => {
    console.log('DialogUpdatePassenger - onSubmit')
    updateUser(data, {
      onSuccess: async (data) => {
        console.log('updateUser OK:', data);
        await queryClient.invalidateQueries({ queryKey: ['passengers'] })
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
      {/* <DialogTrigger asChild>
        <Button variant="default" size="sm">
          <Plus className="mr-2 h-4 w-4" />Update Passenger
        </Button>
      </DialogTrigger> */}
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Update passenger</DialogTitle>
            <DialogDescription className="pb-4">
              Enter passenger details
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="pb-4">
            <Field>
              <Label htmlFor="fullName-1">Full Name</Label>
              <Input id="fullName-1" {...register("fullName")} />
              {errors.fullName && (
                <p className="text-red-500 text-sm">{errors.fullName.message}</p>
              )}
            </Field>
            <Field>
              <Label htmlFor="username-1">Username</Label>
              <Input id="username-1" {...register("username")} />
              {errors.username && (
                <p className="text-red-500 text-sm">{errors.username.message}</p>
              )}
            </Field>
            <Field>
              <Label htmlFor="email-1">Email</Label>
              <Input id="email-1" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </Field>
            <Field>
              <Label htmlFor="password-1">Password</Label>
              <Input id="password-1" type="password" {...register("password")} />
              <FieldDescription>
                Enter only if password needs updating
              </FieldDescription>
              {errors.password && (
                <p className="text-red-500 text-sm">{errors.password.message}</p>
              )}
            </Field>            
            <Field orientation="horizontal">
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="isActive-1"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
              <Label htmlFor="isActive-1">Active</Label>
              {errors.isActive && (
                <p className="text-red-500 text-sm">{errors.isActive.message}</p>
              )}
            </Field>
            <Field>
              <Label htmlFor="passengerLevel-1">Passenger Level</Label>
              <Controller
                name="passengerLevel"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="passengerLevel-1">
                      <SelectValue placeholder="Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="PassengerLevelSilver">Silver</SelectItem>
                        <SelectItem value="PassengerLevelGold">Gold</SelectItem>
                        <SelectItem value="PassengerLevelPlatinum">Platinum</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.passengerLevel && (
                <p className="text-red-500 text-sm">{errors.passengerLevel.message}</p>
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