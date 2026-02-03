import { Suspense } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Package, Plus, Search, Loader2 } from 'lucide-react'
import { getContainers } from '@/features/containers/actions'
import { ContainerStatus } from '../../generated/prisma/client'

// Force dynamic rendering because this page uses authentication (cookies)
export const dynamic = 'force-dynamic'

export default async function ContainersPage({
  searchParams,
}: {
  searchParams: { status?: string; search?: string }
}) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Containers
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage container arrivals and offloading
          </p>
        </div>
        <Link href="/dashboard/containers/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Container
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <ContainerFilters />

      {/* Table */}
      <Suspense fallback={<LoadingTable />}>
        <ContainerTable
          status={searchParams.status as ContainerStatus | undefined}
          search={searchParams.search}
        />
      </Suspense>
    </div>
  )
}

async function ContainerTable({ status, search }: { status?: ContainerStatus; search?: string }) {
  const containers = await getContainers({ status, search })

  if (containers.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
        <div className="text-center">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            No containers found
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Get started by creating a new container.
          </p>
          <div className="mt-6">
            <Link href="/dashboard/containers/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Container
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Container No.</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Line Items</TableHead>
            <TableHead>Total Cartons</TableHead>
            <TableHead>Total CBM</TableHead>
            <TableHead>Arrival Date</TableHead>
            <TableHead>In-Warder</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {containers.map((container) => (
            <TableRow key={container.id}>
              <TableCell className="font-medium">
                {container.containerNumber}
              </TableCell>
              <TableCell>
                <ContainerStatusBadge status={container.status} />
              </TableCell>
              <TableCell>{container._count.lineItems}</TableCell>
              <TableCell>{container.totalCartons}</TableCell>
              <TableCell>{container.totalCBM.toFixed(2)}</TableCell>
              <TableCell>
                {container.arrivalDate
                  ? new Date(container.arrivalDate).toLocaleDateString()
                  : '—'}
              </TableCell>
              <TableCell>{container.inWarder?.name || '—'}</TableCell>
              <TableCell className="text-right">
                <Link href={`/dashboard/containers/${container.id}`}>
                  <Button variant="ghost" size="sm">
                    View
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function ContainerFilters() {
  return (
    <form method="GET" className="flex gap-4 items-end">
      <div className="flex-1">
        <Label htmlFor="search">Search</Label>
        <div className="relative mt-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="search"
            name="search"
            placeholder="Search by container number..."
            className="pl-10"
          />
        </div>
      </div>
      <div className="w-48">
        <Label htmlFor="status">Status</Label>
        <Select name="status">
          <SelectTrigger id="status" className="mt-1">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
            <SelectItem value="ARRIVED">Arrived</SelectItem>
            <SelectItem value="OFFLOADING">Offloading</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit">Filter</Button>
    </form>
  )
}

function ContainerStatusBadge({ status }: { status: ContainerStatus }) {
  const colors = {
    PENDING: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
    IN_TRANSIT: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    ARRIVED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    OFFLOADING: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    COMPLETED: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  }

  return (
    <Badge className={colors[status]}>
      {status.replace(/_/g, ' ')}
    </Badge>
  )
}

function LoadingTable() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
      <div className="flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    </div>
  )
}