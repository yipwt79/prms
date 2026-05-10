// src/components/DialogAddPassenger.tsx

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitHandler } from "react-hook-form";
import { type inferredCreateUserSchema, createUserSchema } from "@/types/create-user";
import { useCreateUser } from "@/hooks/react-query/create-user";
import { PassengerLevel } from '#/common/enums/passengerLevel.enum'
import { isAxiosError } from 'axios';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
    Plus,
} from 'lucide-react'
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from '@/components/ui/input'
import { Label } from "@/components/ui/label"

export function DialogAddPassenger() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { mutate: createUser } = useCreateUser();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: "",
      username: "",
      email: "",
      password: "",
      passengerLevel: PassengerLevel.Silver,
    },
    resolver: zodResolver(createUserSchema),
  });

  const onSubmit: SubmitHandler<inferredCreateUserSchema> = (data) => {
    console.log('DialogAddPassenger - onSubmit')
    createUser(data, {
      onSuccess: async (data) => {
        console.log('createUser OK:', data);
        await queryClient.invalidateQueries({ queryKey: ['passengers'] })
        reset()
        setOpen(false)
      },
      onError: (error) => {
        const backendMessage = isAxiosError(error) ? error.response?.data?.message : undefined;
        const message = (Array.isArray(backendMessage) ? backendMessage.join(', ') : backendMessage)
          ?? (error instanceof Error ? error.message : 'Unknown error');
        setServerError(message);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm">
          <Plus className="mr-2 h-4 w-4" />Add Passenger
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Add passenger</DialogTitle>
            <DialogDescription>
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
              {errors.password && (
                <p className="text-red-500 text-sm">{errors.password.message}</p>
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