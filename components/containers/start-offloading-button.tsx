// 'use client'

// import { useState } from 'react'
// import { useRouter } from 'next/navigation'
// import { Button } from '@/components/ui/button'
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogTrigger,
// } from '@/components/ui/alert-dialog'
// import { Play, Loader2 } from 'lucide-react'
// import { startOffloading } from '@/features/containers/actions'

// export default function StartOffloadingButton({ containerId }: { containerId: string }) {
//   const router = useRouter()
//   const [isLoading, setIsLoading] = useState(false)

//   const handleStart = async () => {
//     setIsLoading(true)
//     try {
//       const result = await startOffloading(containerId)
//       if (result.success) {
//         router.push(`/dashboard/containers/${containerId}/offload`)
//       }
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <AlertDialog>
//       <AlertDialogTrigger asChild>
//         <Button>
//           <Play className="mr-2 h-4 w-4" />
//           Start Offloading
//         </Button>
//       </AlertDialogTrigger>
//       <AlertDialogContent>
//         <AlertDialogHeader>
//           <AlertDialogTitle>Start Offloading?</AlertDialogTitle>
//           <AlertDialogDescription>
//             This will begin the offloading process. You&pos;ll be taken to the offloading
//             interface where you can verify and assign each line item.
//           </AlertDialogDescription>
//         </AlertDialogHeader>
//         <AlertDialogFooter>
//           <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
//           <AlertDialogAction onClick={handleStart} disabled={isLoading}>
//             {isLoading ? (
//               <>
//                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                 Starting...
//               </>
//             ) : (
//               'Start Offloading'
//             )}
//           </AlertDialogAction>
//         </AlertDialogFooter>
//       </AlertDialogContent>
//     </AlertDialog>
//   )
// }


// ============================================
// FILE: src/components/containers/start-offloading-button.tsx (NEW)
// ============================================

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Play, Loader2 } from 'lucide-react'
import { startOffloading } from '@/features/containers/actions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle } from 'lucide-react'

export default function StartOffloadingButton({
  containerId,
}: {
  containerId: string
}) {
  const router = useRouter()
  const [isStarting, setIsStarting] = useState(false)
  const [error, setError] = useState('')

  const handleStartOffloading = async () => {
    setIsStarting(true)
    setError('')

    try {
      const result = await startOffloading(containerId)

      if (result.error) {
        setError(result.error)
        setIsStarting(false)
        return
      }

      // Navigate to offloading page after successful status update
      router.push(`/dashboard/containers/${containerId}/offload`)
    } catch (err) {
      setError('Failed to start offloading')
      setIsStarting(false)
    }
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleStartOffloading}
        disabled={isStarting}
        className="w-full"
      >
        {isStarting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Starting...
          </>
        ) : (
          <>
            <Play className="mr-2 h-4 w-4" />
            Start Offloading
          </>
        )}
      </Button>

      {error && (
        <Alert variant="destructive" className="mt-2">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}