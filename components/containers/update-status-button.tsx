'use client'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ContainerStatus } from '@/app/generated/prisma/client'
import { updateContainerStatus } from '@/features/containers/actions'
import { useRouter } from 'next/navigation'

export default function UpdateStatusButton({
  containerId,
  currentStatus,
}: {
  containerId: string
  currentStatus: ContainerStatus
}) {
  const router = useRouter()

  const handleStatusChange = async (newStatus: string) => {
    await updateContainerStatus(containerId, newStatus as ContainerStatus)
    router.refresh()
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Update Status</label>
      <Select value={currentStatus} onValueChange={handleStatusChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="PENDING">Pending</SelectItem>
          <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
          <SelectItem value="ARRIVED">Arrived</SelectItem>
          <SelectItem value="OFFLOADING">Offloading</SelectItem>
          <SelectItem value="COMPLETED">Completed</SelectItem>
          <SelectItem value="CANCELLED">Cancelled</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}