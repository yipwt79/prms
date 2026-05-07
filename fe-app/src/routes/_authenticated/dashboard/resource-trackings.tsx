import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import {
    type Column,
    type ColumnDef,
    type ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    getFacetedUniqueValues,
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
    Search,
    SearchIcon
} from 'lucide-react'
import { useId, useState, useMemo } from 'react'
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
import { Label } from '@/components/ui/label'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { getResourceTrackings, type ResourceTracking } from '#/data/resource';
import { ResourceTrackingStatus } from '#/common/enums/resource.enum'

import {
  useAuthStore,
} from "#/zustand-stores/auth";

export const Route = createFileRoute(
  '/_authenticated/dashboard/resource-trackings',
)({
  component: RouteComponent,
})

export const columns: ColumnDef<ResourceTracking>[] = [
    // {
    //     accessorKey: 'id',
    //     header: 'ID',
    //     cell: ({ row }) => <div>{row.getValue('id')}</div>,
    // },
    {
        accessorKey: 'resourceId',
        header: 'Res ID',
        cell: ({ row }) => <div>{row.getValue('resourceId')}</div>,
    },
    {
        id: 'resource.name',
        header: 'Resource',
        cell: ({ row }) => <div>{row.original.resource?.name}</div>,
    },
    {
        accessorKey: 'userId',
        header: 'User ID',
        cell: ({ row }) => <div>{row.getValue('userId')}</div>,
    },
    {
        id: 'user.fullName',
        header: 'User',
        cell: ({ row }) => <div>{row.original.user?.fullName}</div>,
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <div>{(row.getValue('status') as string)?.replace(/_/g, ' ')}</div>,
    },
    {
        accessorKey: 'createdAt',
        header: ({ column }) => {
          return (
              <Button
                  variant="ghost"
                  onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Created
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
          )
        },
        cell: ({ row }) => <div>{row.getValue('createdAt')}</div>,
    },
    {
        accessorKey: 'updatedAt',
        header: ({ column }) => {
          return (
              <Button
                  variant="ghost"
                  onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Updated
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
          )
        },
        cell: ({ row }) => <div>{row.getValue('updatedAt')}</div>,
    },
]

function RouteComponent() {
  const currentUser = useAuthStore.getState().currentUser;
  console.log('currentUser:', currentUser);
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    resourceId: true,
    userId: false,
    'user.fullName': false,
  })
  const [rowSelection, setRowSelection] = useState({})
  const [pagination, setPagination] = useState({
      pageIndex: 0,
      pageSize: 10,
  })

  const { data, isLoading } = useQuery({
      queryKey: ['resource-trackings', pagination, sorting, columnFilters],
      queryFn: () => getResourceTrackings({
          data: {
              page: pagination.pageIndex + 1,
              pageSize: pagination.pageSize,
              sortBy: sorting[0]?.id,
              sortOrder: sorting[0]?.desc ? 'desc' : 'asc',
              filters: {
                  resourceId: (columnFilters.find((f) => f.id === 'resourceId')?.value as number) || undefined,
                  userId: currentUser?.id ? Number(currentUser.id) : undefined,
                  status: (columnFilters.find((f) => f.id === 'status')?.value as ResourceTrackingStatus) || undefined,
              }
          }
      }),
  })

  const resourceTrackings = data?.resourceTrackings || []
  const totalPages = data?.pagination.totalPages || 0
  const totalCount = data?.pagination.totalCount || 0

  const table = useReactTable({
      data: resourceTrackings,
      columns,
      pageCount: totalPages,
      manualPagination: true,
      manualSorting: true,
      manualFiltering: true,
      meta: {
        // handleUpdateResource: (data: any) => handleUpdateResource(data)
      },
      onSortingChange: setSorting,
      onColumnFiltersChange: setColumnFilters,
      getCoreRowModel: getCoreRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      getSortedRowModel: getSortedRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      getFacetedUniqueValues: getFacetedUniqueValues(),
      onColumnVisibilityChange: setColumnVisibility,
      onRowSelectionChange: setRowSelection,
      onPaginationChange: setPagination,
      initialState: {
        columnVisibility: {
          resourceId: false,
        },
      },
      state: {
          sorting,
          columnFilters,
          columnVisibility,
          rowSelection,
          pagination,
      },
  })

  // const handleUpdateResource = (data) => {
  //   // console.log('handleUpdateUser:', data);
  //   setShowUpdateResource(true);
  //   setResourceData(data);
  // }

  return (
      <div className="w-full space-y-4">
          <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight">Resource Trackings</h2>
              <div className="flex items-center gap-2">
              </div>
          </div>

          <Card>
              <CardHeader>
                  <CardTitle>Your Resource Trackings</CardTitle>
                  <CardDescription>
                    Your resource tracking logs
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <div className="flex items-center py-4 gap-2">
                    <div className='w-46'>
                      <div className="relative flex-1">
                          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                              placeholder="Filter by resource ID..."
                              value={(table.getColumn("resourceId")?.getFilterValue() as string) ?? ""}
                              onChange={(event) =>
                                  table.getColumn("resourceId")?.setFilterValue(event.target.value)
                              }
                              className="pl-8 max-w-48"
                          />
                      </div>
                    </div>
                    {/* <div className='w-44'>
                      <div className="relative flex-1">
                          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                              placeholder="Filter by user ID..."
                              value={(table.getColumn("userId")?.getFilterValue() as string) ?? ""}
                              onChange={(event) =>
                                  table.getColumn("userId")?.setFilterValue(event.target.value)
                              }
                              className="pl-8 max-w-48"
                          />
                      </div>
                    </div> */}
                    <Select
                        value={(table.getColumn("status")?.getFilterValue() as string) ?? "all"}
                        onValueChange={(value) =>
                            table.getColumn("status")?.setFilterValue(value === "all" ? undefined : value)
                        }
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue placeholder="Filter by status..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            {Object.values(ResourceTrackingStatus).map((status) => (
                                <SelectItem key={status} value={status}>
                                    {status.replace(/_/g, ' ')}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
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
                                              <span>Loading resource trackings...</span>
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
      </div>);
}
