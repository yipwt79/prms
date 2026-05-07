// src/components/DialogAddAdmin.tsx
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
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
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from '@/components/ui/input'
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { getUsers, type User } from '#/data/users'
import { useCreateAdminUsers } from '#/hooks/react-query/create-admin-users';
import { isAxiosError } from 'axios';

type SearchForm = {
  search: string
}

export function DialogAddAdmin() {
  const queryClient = useQueryClient()
  
  const [serverError, setServerError] = useState<string | null>(null);
  const [open, setOpen] = useState(false)
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([])
  const { mutate: createAdminUsers } = useCreateAdminUsers();
  const { register, watch, handleSubmit, reset, formState: { errors } } = useForm<SearchForm>({
    defaultValues: { search: '' },
  })

  const searchValue = watch('search')

  const { data, isLoading } = useQuery({
    queryKey: ['search-users', searchValue],
    queryFn: () => getUsers({
      data: {
        page: 1,
        pageSize: 10,
        sortBy: 'fullName',
        sortOrder: 'asc',
        filters: {
          fullName: searchValue || undefined,
        },
      },
    }),
  })

  const users: User[] = data?.users ?? []

  const toggleUser = (userId: number) => {
    setSelectedUserIds(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const onSubmit = () => {
    console.log('Selected admin user IDs:', selectedUserIds)
    // TODO: call API to promote selected users to admin
    const data = {
      userIds: selectedUserIds,
    }
    createAdminUsers(data, {
      onSuccess: async (data) => {
        await queryClient.invalidateQueries({ queryKey: ['admins'] })
        reset()
        setSelectedUserIds([])
        setOpen(false)
      },
      onError: (error) => {
        const backendMessage = isAxiosError(error) ? error.response?.data?.message : undefined;
        const message = (Array.isArray(backendMessage) ? backendMessage.join(', ') : backendMessage)
          ?? (error instanceof Error ? error.message : 'Unknown error');
        setServerError(message);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setServerError(null); }}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm">
          <Plus className="mr-2 h-4 w-4" />Add Admin
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Add admin users</DialogTitle>
            <DialogDescription className="pb-4">
              Search and select users
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="pb-4">
            <Field orientation="horizontal">
              {/* <Label htmlFor="search-1">Search</Label> */}
              <Input id="search-1" placeholder="Search by name..." {...register("search")} />
              {errors.search && (
                <p className="text-red-500 text-sm">{errors.search.message}</p>
              )}
            </Field>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {users.map(user => (
                  <div key={user.id} className="flex items-center gap-2">
                    <Checkbox
                      id={`user-${user.id}`}
                      checked={selectedUserIds.includes(user.id)}
                      onCheckedChange={() => toggleUser(user.id)}
                    />
                    <Label htmlFor={`user-${user.id}`} className="font-normal cursor-pointer">
                      {user.fullName}
                    </Label>
                  </div>
                ))}
                {users.length === 0 && (
                  <p className="text-sm text-muted-foreground">No users found.</p>
                )}
              </div>
            )}
          </FieldGroup>
          {serverError && (
            <p className="text-red-500 text-sm pb-4">{serverError}</p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={selectedUserIds.length === 0}>Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
