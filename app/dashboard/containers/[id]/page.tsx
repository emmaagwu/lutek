// export const runtime = 'nodejs'


// import { Suspense } from 'react'
// import Link from 'next/link'
// import { notFound } from 'next/navigation'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table'
// import {
//   ArrowLeft,
//   Upload,
//   Play,
//   CheckCircle,
//   AlertTriangle,
//   Package,
//   Loader2,
// } from 'lucide-react'
// import { getContainer } from '@/features/containers/actions'
// import { ContainerStatus, LineItemStatus } from '@/app/generated/prisma/client'
// import UploadManifestButton from '@/components/containers/upload-manifest-button'
// import StartOffloadingButton from '@/components/containers/start-offloading-button'
// import UpdateStatusButton from '@/components/containers/update-status-button'

// export default async function ContainerDetailPage({
//   params,
// }: {
//   params:Promise<{ id: string }>
// }) {

//   const { id } = await params
//   const container = await getContainer(id)

//   if (!container) {
//     notFound()
//   }

//   const hasLineItems = container.lineItems.length > 0
//   const canStartOffloading =
//     (container.status === ContainerStatus.ARRIVED ||
//       container.status === ContainerStatus.IN_TRANSIT) &&
//     hasLineItems

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div>
//         <Link href="/dashboard/containers">
//           <Button variant="ghost" size="sm" className="mb-4">
//             <ArrowLeft className="mr-2 h-4 w-4" />
//             Back to Containers
//           </Button>
//         </Link>
//         <div className="flex items-start justify-between">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
//               Container {container.containerNumber}
//             </h1>
//             <p className="text-gray-600 dark:text-gray-400 mt-1">
//               Created on {new Date(container.createdAt).toLocaleDateString()}
//             </p>
//           </div>
//           <div className="flex items-center gap-3">
//             <ContainerStatusBadge status={container.status} />
//             {canStartOffloading && (
//               <Link href={`/dashboard/containers/${container.id}/offload`}>
//                 <Button>
//                   <Play className="mr-2 h-4 w-4" />
//                   Start Offloading
//                 </Button>
//               </Link>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Summary Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
//         <SummaryCard
//           title="Line Items"
//           value={container.totalLineItems.toString()}
//           icon={Package}
//         />
//         <SummaryCard
//           title="Total Cartons"
//           value={container.totalCartons.toString()}
//           icon={Package}
//         />
//         <SummaryCard
//           title="Total CBM"
//           value={container.totalCBM.toFixed(2)}
//           icon={Package}
//         />
//         <SummaryCard
//           title="Total Freight"
//           value={`$${container.totalFreightUSD.toLocaleString()}`}
//           icon={Package}
//         />
//       </div>

//       {/* Container Information */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
//           <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
//             Container Information
//           </h2>
//           <dl className="space-y-3">
//             <InfoRow label="Container Number" value={container.containerNumber} />
//             <InfoRow
//               label="Status"
//               value={<ContainerStatusBadge status={container.status} />}
//             />
//             <InfoRow
//               label="Departure Date"
//               value={
//                 container.departureDate
//                   ? new Date(container.departureDate).toLocaleDateString()
//                   : '—'
//               }
//             />
//             <InfoRow
//               label="Arrival Date"
//               value={
//                 container.arrivalDate
//                   ? new Date(container.arrivalDate).toLocaleDateString()
//                   : '—'
//               }
//             />
//             <InfoRow
//               label="Clearance Date"
//               value={
//                 container.clearanceDate
//                   ? new Date(container.clearanceDate).toLocaleDateString()
//                   : '—'
//               }
//             />
//             <InfoRow
//               label="Warehouse Arrival"
//               value={
//                 container.warehouseArrival
//                   ? new Date(container.warehouseArrival).toLocaleDateString()
//                   : '—'
//               }
//             />
//             <InfoRow label="In-Warder" value={container.inWarder?.name || '—'} />
//           </dl>
//         </div>

//         <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
//           <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
//             Actions
//           </h2>
//           <div className="space-y-3">
//             <UploadManifestButton
//               containerId={container.id}
//               hasManifest={!!container.manifestUrl}
//             />

//             {container.manifestUrl && (
//               <a
//                 href={container.manifestUrl}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="block"
//               >
//                 <Button variant="outline" className="w-full">
//                   View Manifest
//                 </Button>
//               </a>
//             )}

//             <UpdateStatusButton
//               containerId={container.id}
//               currentStatus={container.status}
//             />

//             {canStartOffloading && (
//               <Link href={`/dashboard/containers/${container.id}/offload`}>
//                 <Button className="w-full">
//                   <Play className="mr-2 h-4 w-4" />
//                   Start Offloading
//                 </Button>
//               </Link>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Line Items */}
//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
//         <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
//           <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
//             Line Items ({container.lineItems.length})
//           </h2>
//           {!hasLineItems && (
//             <UploadManifestButton
//               containerId={container.id}
//               hasManifest={!!container.manifestUrl}
//             />
//           )}
//         </div>

//         {hasLineItems ? (
//           <div className="overflow-x-auto">
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>#</TableHead>
//                   <TableHead>Customer</TableHead>
//                   <TableHead>Branch</TableHead>
//                   <TableHead>Items</TableHead>
//                   <TableHead>Expected</TableHead>
//                   <TableHead>Actual</TableHead>
//                   <TableHead>Status</TableHead>
//                   <TableHead>Location</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {container.lineItems.map((item) => (
//                   <TableRow key={item.id}>
//                     <TableCell className="font-medium">{item.itemNumber}</TableCell>
//                     <TableCell>
//                       <div>
//                         <p className="font-medium">{item.customer.name}</p>
//                         <p className="text-xs text-gray-500">{item.customer.phone}</p>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <Badge variant="outline">{item.destinationBranch}</Badge>
//                     </TableCell>
//                     <TableCell>
//                       <div className="max-w-xs">
//                         <p className="text-sm truncate">{item.itemDescription}</p>
//                         {item.requiresForklift && (
//                           <Badge className="mt-1 text-xs bg-orange-100 text-orange-800">
//                             FORKLIFT
//                           </Badge>
//                         )}
//                       </div>
//                     </TableCell>
//                     <TableCell>{item.expectedCartons}</TableCell>
//                     <TableCell>
//                       {item.actualCartons !== null ? (
//                         <span
//                           className={
//                             item.hasDiscrepancy ? 'text-red-600 font-medium' : ''
//                           }
//                         >
//                           {item.actualCartons}
//                         </span>
//                       ) : (
//                         '—'
//                       )}
//                     </TableCell>
//                     <TableCell>
//                       <LineItemStatusBadge status={item.status} />
//                       {item.hasDiscrepancy && (
//                         <AlertTriangle className="inline-block ml-2 h-4 w-4 text-red-600" />
//                       )}
//                     </TableCell>
//                     <TableCell>
//                       {item.assignedLocation ? (
//                         <div className="text-sm">
//                           <p className="font-medium">
//                             {item.assignedLocation.code}
//                           </p>
//                           <p className="text-xs text-gray-500">
//                             {item.assignedLocation.branch.name}
//                           </p>
//                         </div>
//                       ) : (
//                         '—'
//                       )}
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </div>
//         ) : (
//           <div className="p-12 text-center">
//             <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
//             <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
//               No Line Items
//             </h3>
//             <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
//               Upload a manifest to create line items for this container.
//             </p>
//             <UploadManifestButton
//               containerId={container.id}
//               hasManifest={!!container.manifestUrl}
//             />
//           </div>
//         )}
//       </div>

//       {/* Notes */}
//       {container.notes && (
//         <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
//           <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
//             Notes
//           </h2>
//           <p className="text-gray-600 dark:text-gray-400">{container.notes}</p>
//         </div>
//       )}
//     </div>
//   )
// }

// function SummaryCard({
//   title,
//   value,
//   icon: Icon,
// }: {
//   title: string
//   value: string
//   icon: any
// }) {
//   return (
//     <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
//       <div className="flex items-center gap-3">
//         <div className="p-2 rounded-lg bg-primary/10">
//           <Icon className="h-5 w-5 text-primary" />
//         </div>
//         <div>
//           <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
//           <p className="text-2xl font-bold text-gray-900 dark:text-white">
//             {value}
//           </p>
//         </div>
//       </div>
//     </div>
//   )
// }

// function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
//   return (
//     <div className="flex justify-between">
//       <dt className="text-sm text-gray-600 dark:text-gray-400">{label}</dt>
//       <dd className="text-sm font-medium text-gray-900 dark:text-white">{value}</dd>
//     </div>
//   )
// }

// function ContainerStatusBadge({ status }: { status: ContainerStatus }) {
//   const colors = {
//     PENDING: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
//     IN_TRANSIT: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
//     ARRIVED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
//     OFFLOADING: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
//     COMPLETED: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
//     CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
//   }

//   return (
//     <Badge className={colors[status]}>
//       {status.replace(/_/g, ' ')}
//     </Badge>
//   )
// }

// function LineItemStatusBadge({ status }: { status: LineItemStatus }) {
//   const colors = {
//     PENDING: 'bg-gray-100 text-gray-800',
//     OFFLOADING: 'bg-blue-100 text-blue-800',
//     VERIFIED: 'bg-green-100 text-green-800',
//     DISCREPANCY: 'bg-red-100 text-red-800',
//     ASSIGNED: 'bg-orange-100 text-orange-800',
//     STORED: 'bg-purple-100 text-purple-800',
//     RELEASED: 'bg-green-100 text-green-800',
//   }

//   return (
//     <Badge className={colors[status]} variant="outline">
//       {status.replace(/_/g, ' ')}
//     </Badge>
//   )
// }


export const runtime = 'nodejs'

import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ArrowLeft,
  Upload,
  Play,
  CheckCircle,
  AlertTriangle,
  Package,
  Loader2,
} from 'lucide-react'
import { getContainer } from '@/features/containers/actions'
import { ContainerStatus, LineItemStatus } from '@/app/generated/prisma/client'
import UploadManifestButton from '@/components/containers/upload-manifest-button'
import StartOffloadingButton from '@/components/containers/start-offloading-button'
import ContinueOffloadingButton from '@/components/containers/continue-offloading-button'
import UpdateStatusButton from '@/components/containers/update-status-button'

export default async function ContainerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const container = await getContainer(id)

  if (!container) {
    notFound()
  }

  const hasLineItems = container.lineItems.length > 0

  // Start Offloading: Only show when status is ARRIVED and has line items
  const canStartOffloading =
    container.status === ContainerStatus.ARRIVED && hasLineItems

  // Continue Offloading: Show when status is OFFLOADING
  const canContinueOffloading = container.status === ContainerStatus.OFFLOADING

  console.log('the container"s current status is: ', container.status)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link href="/dashboard/containers">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Containers
          </Button>
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Container {container.containerNumber}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Created on {new Date(container.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ContainerStatusBadge status={container.status} />
            {canStartOffloading && (
              <StartOffloadingButton containerId={container.id} />
            )}
            {canContinueOffloading && (
              <ContinueOffloadingButton containerId={container.id} />
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <SummaryCard
          title="Line Items"
          value={container.totalLineItems.toString()}
          icon={Package}
        />
        <SummaryCard
          title="Total Cartons"
          value={container.totalCartons.toString()}
          icon={Package}
        />
        <SummaryCard
          title="Total CBM"
          value={container.totalCBM.toFixed(2)}
          icon={Package}
        />
        <SummaryCard
          title="Total Freight"
          value={`$${container.totalFreightUSD.toLocaleString()}`}
          icon={Package}
        />
      </div>

      {/* Container Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Container Information
          </h2>
          <dl className="space-y-3">
            <InfoRow label="Container Number" value={container.containerNumber} />
            <InfoRow
              label="Status"
              value={<ContainerStatusBadge status={container.status} />}
            />
            <InfoRow
              label="Departure Date"
              value={
                container.departureDate
                  ? new Date(container.departureDate).toLocaleDateString()
                  : '—'
              }
            />
            <InfoRow
              label="Arrival Date"
              value={
                container.arrivalDate
                  ? new Date(container.arrivalDate).toLocaleDateString()
                  : '—'
              }
            />
            <InfoRow
              label="Clearance Date"
              value={
                container.clearanceDate
                  ? new Date(container.clearanceDate).toLocaleDateString()
                  : '—'
              }
            />
            <InfoRow
              label="Warehouse Arrival"
              value={
                container.warehouseArrival
                  ? new Date(container.warehouseArrival).toLocaleDateString()
                  : '—'
              }
            />
            <InfoRow label="In-Warder" value={container.inWarder?.name || '—'} />
          </dl>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Actions
          </h2>
          <div className="space-y-3">
            <UploadManifestButton
              containerId={container.id}
              hasManifest={!!container.manifestUrl}
            />

            {container.manifestUrl && (
              <a
                href={container.manifestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="outline" className="w-full">
                  View Manifest
                </Button>
              </a>
            )}

            <UpdateStatusButton
              containerId={container.id}
              currentStatus={container.status}
            />

            {canStartOffloading && (
              <StartOffloadingButton containerId={container.id} />
            )}

            {canContinueOffloading && (
              <ContinueOffloadingButton containerId={container.id} />
            )}
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Line Items ({container.lineItems.length})
          </h2>
          {!hasLineItems && (
            <UploadManifestButton
              containerId={container.id}
              hasManifest={!!container.manifestUrl}
            />
          )}
        </div>

        {hasLineItems ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Expected</TableHead>
                  <TableHead>Actual</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Location</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {container.lineItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.itemNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.customer.name}</p>
                        <p className="text-xs text-gray-500">{item.customer.phone}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.destinationBranch}</Badge>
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
                      {item.actualCartons !== null ? (
                        <span
                          className={
                            item.hasDiscrepancy ? 'text-red-600 font-medium' : ''
                          }
                        >
                          {item.actualCartons}
                        </span>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>
                      <LineItemStatusBadge status={item.status} />
                      {item.hasDiscrepancy && (
                        <AlertTriangle className="inline-block ml-2 h-4 w-4 text-red-600" />
                      )}
                    </TableCell>
                    <TableCell>
                      {item.assignedLocation ? (
                        <div className="text-sm">
                          <p className="font-medium">
                            {item.assignedLocation.code}
                          </p>
                          <p className="text-xs text-gray-500">
                            {item.assignedLocation.branch.name}
                          </p>
                        </div>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Line Items
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Upload a manifest to create line items for this container.
            </p>
            <UploadManifestButton
              containerId={container.id}
              hasManifest={!!container.manifestUrl}
            />
          </div>
        )}
      </div>

      {/* Notes */}
      {container.notes && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Notes
          </h2>
          <p className="text-gray-600 dark:text-gray-400">{container.notes}</p>
        </div>
      )}
    </div>
  )
}

function SummaryCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: string
  icon: any
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <dt className="text-sm text-gray-600 dark:text-gray-400">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 dark:text-white">{value}</dd>
    </div>
  )
}

function ContainerStatusBadge({ status }: { status: ContainerStatus }) {
  const colors = {
    PENDING: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
    IN_TRANSIT: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    ARRIVED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    OFFLOADING:
      'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    COMPLETED:
      'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  }

  return <Badge className={colors[status]}>{status.replace(/_/g, ' ')}</Badge>
}

function LineItemStatusBadge({ status }: { status: LineItemStatus }) {
  const colors = {
    PENDING: 'bg-gray-100 text-gray-800',
    OFFLOADING: 'bg-blue-100 text-blue-800',
    VERIFIED: 'bg-green-100 text-green-800',
    DISCREPANCY: 'bg-red-100 text-red-800',
    ASSIGNED: 'bg-orange-100 text-orange-800',
    STORED: 'bg-purple-100 text-purple-800',
    RELEASED: 'bg-green-100 text-green-800',
  }

  return (
    <Badge className={colors[status]} variant="outline">
      {status.replace(/_/g, ' ')}
    </Badge>
  )
}