'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { PlayCircle } from 'lucide-react'

export default function ContinueOffloadingButton({
  containerId,
}: {
  containerId: string
}) {
  const router = useRouter()

  const handleContinue = () => {
    // Navigate to offload page - it will auto-scroll to first unassigned item
    router.push(`/dashboard/containers/${containerId}/offload`)
  }

  return (
    <Button onClick={handleContinue} variant="default">
      <PlayCircle className="mr-2 h-4 w-4" />
      Continue Offloading
    </Button>
  )
}