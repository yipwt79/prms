import { useQuery } from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router'
import { toast } from "sonner"
import {
    type ColumnDef,
    type ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    type SortingState,
    useReactTable,
    type VisibilityState,
} from '@tanstack/react-table'
import {
    ArrowUpDown,
    ChevronDown,
    // Filter,
    Loader2,
    MoreHorizontal,
    // Plus,
    Search
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    // DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { getUsers, type User } from '#/data/users'
import { DialogAddAdmin } from '#/components/DialogAddAdmin';
import { useRemoveAdminUsers } from '#/hooks/react-query/remove-admin-users';
import { isAxiosError } from 'axios';

export const Route = createFileRoute('/_authenticated/admin/admins')({
  component: RouteComponent,
})

export const columns: ColumnDef<User>[] = [
    {
        accessorKey: 'fullName',
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Full Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => (
          <div>{row.getValue('fullName')}</div>
        ),
    },
    {
        accessorKey: 'username',
        header: 'Username',
        cell: ({ row }) => <div>{row.getValue('username')}</div>,
    },
    {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => <div>{row.getValue('email')}</div>,
    },
    {
        accessorKey: 'isActive',
        header: () => <div className="text-left">Active</div>,
        cell: ({ row }) => {
          // console.log('row:', row);
          const active = row.getValue('isActive');
          return (
              <Badge variant={ active ? 'default' : 'secondary' }>
                  {active ? 'Active' : 'Inactive' }
              </Badge>
          )
        },
    },
    {
        accessorKey: 'roles',
        header: () => <div className="text-left">Roles</div>,
        cell: ({ row }) => {
            const roles = row.getValue('roles') as string[]
            return <div>{roles.join(", ")}</div>
        },
    },
    {
        accessorKey: 'passengerLevel',
        header: 'Level',
        cell: ({ row }) => {
          const passengerLevel = row.getValue('passengerLevel')
          return (
            <Badge variant="ghost">
              {
                passengerLevel === 'PassengerLevelSilver' ? 'Silver' : 
                passengerLevel === 'PassengerLevelGold' ? 'Gold' :
                passengerLevel === 'PassengerLevelPlatinum' ? 'Platinum' : 'NA'
              }
            </Badge>
          )
        }
    },
    {
        id: 'actions',
        enableHiding: false,
        cell: ({ row, table }) => {
            const user = row.original
            // console.log('user:', user)

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={(e) => {
                          e.preventDefault();
                          table.options.meta?.handleUpdateUser(user);
                        }}>Remove User</DropdownMenuItem>
                        {/* <DropdownMenuItem>View Details</DropdownMenuItem> */}
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]

function RouteComponent() {
  // const [showUpdatePassenger, setShowUpdatePassenger] = useState<boolean>(false);
  // const [userData, setUserData] = useState({});
  
  const queryClient = useQueryClient()
  const { mutate: removeAdminUsers } = useRemoveAdminUsers();

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [pagination, setPagination] = useState({
      pageIndex: 0,
      pageSize: 5,
  })

  const { data, isLoading } = useQuery({
      queryKey: ['admins', pagination, sorting, columnFilters],
      queryFn: () => getUsers({
          data: {
              page: pagination.pageIndex + 1,
              pageSize: pagination.pageSize,
              sortBy: sorting[0]?.id,
              sortOrder: sorting[0]?.desc ? 'desc' : 'asc',
              filters: {
                  fullName: (columnFilters.find((f) => f.id === 'fullName')?.value as string) || undefined,
                  // passengerLevel: (columnFilters.find((f) => f.id === 'passengerLevel')?.value as string) || undefined,
                  role: 'admin'
              }
          }
      }),
  })

  const users = data?.users || []
  const totalPages = data?.pagination.totalPages || 0
  const totalCount = data?.pagination.totalCount || 0

  const table = useReactTable({
      data: users,
      columns,
      pageCount: totalPages,
      manualPagination: true,
      manualSorting: true,
      manualFiltering: true,
      meta: {
        handleUpdateUser: (data: any) => handleUpdateUser(data)
      },
      onSortingChange: setSorting,
      onColumnFiltersChange: setColumnFilters,
      getCoreRowModel: getCoreRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      getSortedRowModel: getSortedRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      onColumnVisibilityChange: setColumnVisibility,
      onRowSelectionChange: setRowSelection,
      onPaginationChange: setPagination,
      state: {
          sorting,
          columnFilters,
          columnVisibility,
          rowSelection,
          pagination,
      },
  })

  const handleUpdateUser = (data) => {
    console.log('handleUpdateUser:', data);

    const removeData = {
      userIdsRemove: [data.id]
    }
    console.log('removeData:', removeData);

    removeAdminUsers(removeData, {
      onSuccess: async (data) => {
        await queryClient.invalidateQueries({ queryKey: ['admins'] });
        toast.info(data.message, { position: "top-center" });
      },
      onError: (error) => {
        const backendMessage = isAxiosError(error) ? error.response?.data?.message : undefined;
        const message = (Array.isArray(backendMessage) ? backendMessage.join(', ') : backendMessage)
          ?? (error instanceof Error ? error.message : 'Unknown error');
        
        toast.info(message, { position: "top-center" });
      }
    });
  }

  return (
      <div className="w-full space-y-4">
          <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight">Admins</h2>
              <div className="flex items-center gap-2">
                  {/* <Button variant="outline" size="sm">
                      <Filter className="mr-2 h-4 w-4" />
                      Filter
                  </Button> */}
                  {/* <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Passenger
                  </Button> */}
                  {/* {showUpdatePassenger && <DialogUpdatePassenger 
                    open={showUpdatePassenger}
                    setOpen={setShowUpdatePassenger}
                    userData={userData}

                  />} */}
                  {/* <DialogAddPassenger 
                    open={showUpdatePassenger}
                    setOpen={setShowUpdatePassenger}
                    userData={userData}
                  /> */}
                  <DialogAddAdmin />
              </div>
          </div>

          <Card>
              <CardHeader>
                  <CardTitle>Admins Management</CardTitle>
                  <CardDescription>
                      Manage admins list
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <div className="flex items-center py-4 gap-2">
                      <div className="relative flex-1">
                          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                              placeholder="Filter full names..."
                              value={(table.getColumn("fullName")?.getFilterValue() as string) ?? ""}
                              onChange={(event) =>
                                  table.getColumn("fullName")?.setFilterValue(event.target.value)
                              }
                              className="pl-8 max-w-sm"
                          />
                      </div>
                      <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                              <Button variant="outline" className="ml-auto">
                                  Columns <ChevronDown className="ml-2 h-4 w-4" />
                              </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                              {table
                                  .getAllColumns()
                                  .filter((column) => column.getCanHide())
                                  .map((column) => {
                                      return (
                                          <DropdownMenuCheckboxItem
                                              key={column.id}
                                              className="capitalize"
                                              checked={column.getIsVisible()}
                                              onCheckedChange={(value) =>
                                                  column.toggleVisibility(!!value)
                                              }
                                          >
                                              {column.id}
                                          </DropdownMenuCheckboxItem>
                                      )
                                  })}
                          </DropdownMenuContent>
                      </DropdownMenu>
                  </div>
                  <div className="rounded-md border">
                      <Table>
                          <TableHeader>
                              {table.getHeaderGroups().map((headerGroup) => (
                                  <TableRow key={headerGroup.id}>
                                      {headerGroup.headers.map((header) => {
                                          return (
                                              <TableHead key={header.id}>
                                                  {header.isPlaceholder
                                                      ? null
                                                      : flexRender(
                                                          header.column.columnDef.header,
                                                          header.getContext()
                                                      )}
                                              </TableHead>
                                          )
                                      })}
                                  </TableRow>
                              ))}
                          </TableHeader>
                          <TableBody>
                              {isLoading ? (
                                  <TableRow>
                                      <TableCell colSpan={columns.length} className="h-24 text-center">
                                          <div className="flex items-center justify-center gap-2">
                                              <Loader2 className="h-6 w-6 animate-spin" />
                                              <span>Loading admins...</span>
                                          </div>
                                      </TableCell>
                                  </TableRow>
                              ) : table.getRowModel().rows?.length ? (
                                  table.getRowModel().rows.map((row) => (
                                      <TableRow
                                          key={row.id}
                                          data-state={row.getIsSelected() && "selected"}
                                      >
                                          {row.getVisibleCells().map((cell) => (
                                              <TableCell key={cell.id}>
                                                  {flexRender(
                                                      cell.column.columnDef.cell,
                                                      cell.getContext()
                                                  )}
                                              </TableCell>
                                          ))}
                                      </TableRow>
                                  ))
                              ) : (
                                  <TableRow>
                                      <TableCell
                                          colSpan={columns.length}
                                          className="h-24 text-center"
                                      >
                                          No results.
                                      </TableCell>
                                  </TableRow>
                              )}
                          </TableBody>
                      </Table>
                  </div>
                  <div className="flex items-center justify-end space-x-2 py-4">
                      <div className="flex-1 text-sm text-muted-foreground">
                          {table.getFilteredSelectedRowModel().rows.length} of{" "}
                          {totalCount} row(s) selected.
                      </div>
                      <div className="space-x-2">
                          <Button
                              variant="outline"
                              size="sm"
                              onClick={() => table.previousPage()}
                              disabled={!table.getCanPreviousPage()}
                          >
                              Previous
                          </Button>
                          <Button
                              variant="outline"
                              size="sm"
                              onClick={() => table.nextPage()}
                              disabled={!table.getCanNextPage()}
                          >
                              Next
                          </Button>
                      </div>
                  </div>
              </CardContent>
          </Card>
      </div>
  )
}
