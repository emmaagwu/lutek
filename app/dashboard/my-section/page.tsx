import { getCurrentUser } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Package, CheckCircle, AlertTriangle, Clock } from 'lucide-react'
import Link from 'next/link'
import ConfirmReceiptButton from '@/components/outwarder/confirm-receipt-button'

export default async function MySectionPage() {
  const session = await getCurrentUser()

  if (!session || session.user.role !== 'OUT_WARDER') {
    redirect('/dashboard')
  }

  // Get user's assigned branch
  const userBranch = session.user.branchCode

  if (!userBranch) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Section</h1>
        <p className="text-red-600">You are not assigned to any branch. Contact administrator.</p>
      </div>
    )
  }

  // Get warehouse location for this branch
  const location = await db.warehouseLocation.findFirst({
    where: {
      branch: { code: userBranch },
      isActive: true,
    },
    include: { branch: true },
  })

  if (!location) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Section</h1>
        <p className="text-red-600">No warehouse location found for your branch.</p>
      </div>
    )
  }

  // Get pending items (assigned to this location but not yet confirmed by out-warder)
  const pendingItems = await db.containerLineItem.findMany({
    where: {
      assignedLocationId: location.id,
      status: 'ASSIGNED', // In-warder assigned, but out-warder hasn't confirmed
    },
    include: {
      container: true,
      customer: true,
      assignedLocation: true,
    },
    orderBy: { container: { offloadingEnd: 'desc' } },
  })

  // Get confirmed items (out-warder has confirmed receipt)
  const confirmedItems = await db.inventory.findMany({
    where: {
      locationId: location.id,
      status: 'IN_STOCK',
    },
    include: {
      lineItem: {
        include: {
          container: true,
          customer: true,
        },
      },
      location: true,
    },
    orderBy: { receivedAt: 'desc' },
  })

  // Calculate statistics
  const stats = {
    pendingCount: pendingItems.length,
    pendingCartons: pendingItems.reduce((sum, item) => sum + (item.actualCartons || item.expectedCartons), 0),
    confirmedCount: confirmedItems.length,
    confirmedCartons: confirmedItems.reduce((sum, item) => sum + item.quantity, 0),
    totalCBM: confirmedItems.reduce((sum, item) => sum + item.lineItem.cbm, 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          My Section: {location.name}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage goods assigned to {userBranch} section
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <SummaryCard
          title="Pending Receipt"
          value={stats.pendingCount.toString()}
          subtitle={`${stats.pendingCartons} cartons`}
          icon={Clock}
          color="orange"
        />
        <SummaryCard
          title="In Stock"
          value={stats.confirmedCount.toString()}
          subtitle={`${stats.confirmedCartons} cartons`}
          icon={Package}
          color="blue"
        />
        <SummaryCard
          title="Total CBM"
          value={stats.totalCBM.toFixed(2)}
          subtitle="Cubic meters"
          icon={Package}
          color="green"
        />
        <SummaryCard
          title="Location Capacity"
          value={`${((stats.totalCBM / (location.capacity || 1)) * 100).toFixed(0)}%`}
          subtitle={`${stats.totalCBM.toFixed(1)} / ${location.capacity} CBM`}
          icon={Package}
          color="purple"
        />
      </div>

      {/* Pending Items - Cross-check with Manifest */}
      {pendingItems.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Pending Receipt - Cross-check Required
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Verify these items match the manifest before confirming receipt
              </p>
            </div>
            <Badge className="bg-orange-100 text-orange-800 text-lg px-4 py-2">
              {pendingItems.length} items
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Container</TableHead>
                  <TableHead>Item #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Expected</TableHead>
                  <TableHead>Actual</TableHead>
                  <TableHead>Match?</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingItems.map((item) => {
                  const matches = item.actualCartons === item.expectedCartons
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/dashboard/containers/${item.container.id}`}
                          className="text-primary hover:underline"
                        >
                          {item.container.containerNumber}
                        </Link>
                      </TableCell>
                      <TableCell>#{item.itemNumber}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.customer.name}</p>
                          <p className="text-xs text-gray-500">{item.customer.phone}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="text-sm truncate">{item.itemDescription}</p>
                          {item.requiresForklift && (
                            <Badge className="mt-1 text-xs bg-orange-100 text-orange-800">
                              FORKLIFT
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{item.expectedCartons}</TableCell>
                      <TableCell>
                        <span className={item.hasDiscrepancy ? 'text-red-600 font-medium' : ''}>
                          {item.actualCartons || '—'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {matches ? (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            <span className="text-sm">Match</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-red-600">
                            <AlertTriangle className="h-4 w-4" />
                            <span className="text-sm">Discrepancy</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-orange-50">
                          Awaiting Confirmation
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <ConfirmReceiptButton lineItem={item} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* No Pending Items */}
      {pendingItems.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
          <div className="text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              All Caught Up!
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No pending items to confirm. All goods have been received.
            </p>
          </div>
        </div>
      )}

      {/* Confirmed Items - In Stock */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            In Stock ({confirmedItems.length} items)
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Confirmed and ready for shipment or pickup
          </p>
        </div>

        {confirmedItems.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Container</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>CBM</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {confirmedItems.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">
                      {inv.lineItem.container.containerNumber}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{inv.lineItem.customer.name}</p>
                        <p className="text-xs text-gray-500">{inv.lineItem.customer.phone}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm max-w-xs truncate">
                        {inv.lineItem.itemDescription}
                      </p>
                    </TableCell>
                    <TableCell>{inv.quantity} cartons</TableCell>
                    <TableCell>{inv.lineItem.cbm.toFixed(2)}</TableCell>
                    <TableCell>
                      {new Date(inv.receivedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        {inv.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-500">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p>No items in stock yet</p>
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string
  value: string
  subtitle: string
  icon: any
  color: 'blue' | 'green' | 'orange' | 'purple'
}) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
      </div>
    </div>
  )
}


