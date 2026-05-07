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
// import { Badge } from '@/components/ui/badge'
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

import { getResources, type Resource } from '#/data/resource'

import { DialogUpdateResource } from '#/components/DialogUpdateResource';


export const Route = createFileRoute('/_authenticated/admin/resources')({
  component: RouteComponent,
})

export const columns: ColumnDef<Resource>[] = [
    {
        accessorKey: 'name',
        header: 'Name',
        // header: ({ column }) => {
        //     return (
        //         <Button
        //             variant="ghost"
        //             onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        //         >
        //             Name
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     )
        // },
        cell: ({ row }) => (
          <div>{row.getValue('name')}</div>
        )
    },
    {
        accessorKey: 'description',
        header: 'Description',
        cell: ({ row }) => <div>{row.getValue('description')}</div>,
    },
    {
        accessorKey: 'code',
        header: 'Code',
        cell: ({ row }) => <div>{row.getValue('code')}</div>,
    },
    {
        accessorKey: 'type',
        header: 'Type',
        cell: ({ row }) => <div>{row.getValue('type')}</div>,
        enableSorting: false,
        meta: {
          filterVariant: 'select'
        }
    },
    {
        accessorKey: 'initialQty',
        header: 'Initial Qty',
        cell: ({ row }) => <div>{row.getValue('initialQty')}</div>,
    },
    {
        accessorKey: 'currentQty',
        header: 'Current Qty',
        cell: ({ row }) => <div>{row.getValue('currentQty')}</div>,
    },
    // {
    //     accessorKey: 'isActive',
    //     header: () => <div className="text-left">Active</div>,
    //     cell: ({ row }) => {
    //       // console.log('row:', row);
    //       const active = row.getValue('isActive');
    //       return (
    //           <Badge variant={ active ? 'default' : 'secondary' }>
    //               {active ? 'Active' : 'Inactive' }
    //           </Badge>
    //       )
    //     },
    // },
    // {
    //     accessorKey: 'roles',
    //     header: () => <div className="text-left">Roles</div>,
    //     cell: ({ row }) => {
    //         const roles = row.getValue('roles') as string[]
    //         return <div>{roles.join(", ")}</div>
    //     },
    // },
    // {
    //     accessorKey: 'passengerLevel',
    //     header: 'Level',
    //     cell: ({ row }) => {
    //       const passengerLevel = row.getValue('passengerLevel')
    //       return (
    //         <Badge variant="ghost">
    //           {
    //             passengerLevel === 'PassengerLevelSilver' ? 'Silver' : 
    //             passengerLevel === 'PassengerLevelGold' ? 'Gold' :
    //             passengerLevel === 'PassengerLevelPlatinum' ? 'Platinum' : 'NA'
    //           }
    //         </Badge>
    //       )
    //     }
    // },
    {
        id: 'actions',
        enableHiding: false,
        cell: ({ row, table }) => {
            const resource = row.original
            console.log('resource:', resource)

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
                        {/* <DropdownMenuSeparator /> */}
                        <DropdownMenuItem onClick={(e) => {
                          e.preventDefault();
                          table.options.meta?.handleUpdateResource(resource);
                        }}>Edit Resource</DropdownMenuItem>
                        {/* <DropdownMenuItem>View Details</DropdownMenuItem> */}
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]

function RouteComponent() {
  const [showUpdateResource, setShowUpdateResource] = useState<boolean>(false);
  const [resourceData, setResourceData] = useState({});

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [pagination, setPagination] = useState({
      pageIndex: 0,
      pageSize: 10,
  })

  const { data, isLoading } = useQuery({
      queryKey: ['resources', pagination, sorting, columnFilters],
      queryFn: () => getResources({
          data: {
              page: pagination.pageIndex + 1,
              pageSize: pagination.pageSize,
              sortBy: sorting[0]?.id,
              sortOrder: sorting[0]?.desc ? 'desc' : 'asc',
              filters: {
                  name: (columnFilters.find((f) => f.id === 'name')?.value as string) || undefined,
                  type: (columnFilters.find((f) => f.id === 'type')?.value as string) || undefined,
                  code: (columnFilters.find((f) => f.id === 'code')?.value as string) || undefined,
              }
          }
      }),
  })

  const resources = data?.resources || []
  const totalPages = data?.pagination.totalPages || 0
  const totalCount = data?.pagination.totalCount || 0

  const table = useReactTable({
      data: resources,
      columns,
      pageCount: totalPages,
      manualPagination: true,
      manualSorting: true,
      manualFiltering: true,
      meta: {
        handleUpdateResource: (data: any) => handleUpdateResource(data)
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
      state: {
          sorting,
          columnFilters,
          columnVisibility,
          rowSelection,
          pagination,
      },
  })

  const handleUpdateResource = (data) => {
    // console.log('handleUpdateUser:', data);
    setShowUpdateResource(true);
    setResourceData(data);
  }

  return (
      <div className="w-full space-y-4">
          <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight">Resources</h2>
              <div className="flex items-center gap-2">
                  {/* <Button variant="outline" size="sm">
                      <Filter className="mr-2 h-4 w-4" />
                      Filter
                  </Button> */}
                  {/* <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Passenger
                  </Button> */}
                  {showUpdateResource && <DialogUpdateResource 
                    open={showUpdateResource}
                    setOpen={setShowUpdateResource}
                    resourceData={resourceData}
                  />}
                  {/* <DialogAddPassenger 
                    open={showUpdatePassenger}
                    setOpen={setShowUpdatePassenger}
                    userData={userData}
                  /> */}
                  {/* <DialogAddResource /> */}
              </div>
          </div>

          <Card>
              <CardHeader>
                  <CardTitle>Resources Management</CardTitle>
                  <CardDescription>
                      Manage resources list
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <div className="flex items-center py-4 gap-2">
                    <div className='w-96'>
                    <Filter column={table.getColumn('name')!} />
                  </div>
                  <div className='w-44'>
                    <Filter column={table.getColumn('type')!} />
                  </div>
                      {/* <div className="relative flex-1">
                          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                              placeholder="Filter by name..."
                              value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
                              onChange={(event) =>
                                  table.getColumn("name")?.setFilterValue(event.target.value)
                              }
                              className="pl-8 max-w-sm"
                          />
                      </div> */}
                    
                      {/* <DropdownMenu>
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
                      </DropdownMenu> */}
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
                                              <span>Loading resources...</span>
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

function Filter({ column }: { column: Column<any, unknown> }) {
  const id = useId()
  const columnFilterValue = column.getFilterValue()
  const { filterVariant } = column.columnDef.meta ?? {}
  const columnHeader = typeof column.columnDef.header === 'string' ? column.columnDef.header : ''

  const sortedUniqueValues = useMemo(() => {
    if (filterVariant === 'range') return []

    const values = Array.from(column.getFacetedUniqueValues().keys())

    const flattenedValues = values.reduce((acc: string[], curr) => {
      if (Array.isArray(curr)) {
        return [...acc, ...curr]
      }

      return [...acc, curr]
    }, [])

    return Array.from(new Set(flattenedValues)).sort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [column.getFacetedUniqueValues(), filterVariant])

  if (filterVariant === 'range') {
    return (
      <div className='*:not-first:mt-2'>
        <Label>{columnHeader}</Label>
        <div className='flex'>
          <Input
            id={`${id}-range-1`}
            className='flex-1 rounded-r-none [-moz-appearance:_textfield] focus:z-10 [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none'
            value={(columnFilterValue as [number, number])?.[0] ?? ''}
            onChange={e =>
              column.setFilterValue((old: [number, number]) => [
                e.target.value ? Number(e.target.value) : undefined,
                old?.[1]
              ])
            }
            placeholder='Min'
            type='number'
            aria-label={`${columnHeader} min`}
          />
          <Input
            id={`${id}-range-2`}
            className='-ms-px flex-1 rounded-l-none [-moz-appearance:_textfield] focus:z-10 [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none'
            value={(columnFilterValue as [number, number])?.[1] ?? ''}
            onChange={e =>
              column.setFilterValue((old: [number, number]) => [
                old?.[0],
                e.target.value ? Number(e.target.value) : undefined
              ])
            }
            placeholder='Max'
            type='number'
            aria-label={`${columnHeader} max`}
          />
        </div>
      </div>
    )
  }

  if (filterVariant === 'select') {
    return (
      <div className='*:not-first:mt-2'>
        <Label htmlFor={`${id}-select`}>{columnHeader}</Label>
        <Select
          value={columnFilterValue?.toString() ?? 'all'}
          onValueChange={value => {
            column.setFilterValue(value === 'all' ? undefined : value)
          }}
        >
          <SelectTrigger id={`${id}-select`} className='w-full'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All</SelectItem>
            {sortedUniqueValues.map(value => (
              <SelectItem key={String(value)} value={String(value)}>
                {String(value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    )
  }

  return (
    <div className='*:not-first:mt-2'>
      <Label htmlFor={`${id}-input`}>{columnHeader}</Label>
      <div className='relative'>
        <Input
          id={`${id}-input`}
          className='peer pl-9'
          value={(columnFilterValue ?? '') as string}
          onChange={e => column.setFilterValue(e.target.value)}
          placeholder={`Search ${columnHeader.toLowerCase()}`}
          type='text'
        />
        <div className='text-muted-foreground/80 pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3 peer-disabled:opacity-50'>
          <SearchIcon size={16} />
        </div>
      </div>
    </div>
  )
}