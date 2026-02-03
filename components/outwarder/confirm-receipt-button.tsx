'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle, Loader2, AlertCircle, AlertTriangle } from 'lucide-react'
import { confirmLineItemReceipt } from '@/features/outwarder/actions'

export default function ConfirmReceiptButton({ lineItem }: { lineItem: any }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async () => {
    setIsLoading(true)
    setError('')

    try {
      const result = await confirmLineItemReceipt(lineItem.id)

      if (result.error) {
        setError(result.error)
        return
      }

      setOpen(false)
      router.refresh()
    } catch (err) {
      setError('An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const matches = lineItem.actualCartons === lineItem.expectedCartons

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Confirm Receipt
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Receipt of Goods</DialogTitle>
          <DialogDescription>
            Cross-check the details below with the manifest before confirming.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Container:</span>
              <span className="font-medium">{lineItem.container.containerNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Item #:</span>
              <span className="font-medium">#{lineItem.itemNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Customer:</span>
              <span className="font-medium">{lineItem.customer.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Description:</span>
              <span className="font-medium text-sm">{lineItem.itemDescription}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Expected:</span>
              <span className="font-medium">{lineItem.expectedCartons} cartons</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Actual (In-warder count):</span>
              <span className={`font-medium ${!matches ? 'text-red-600' : ''}`}>
                {lineItem.actualCartons || lineItem.expectedCartons} cartons
              </span>
            </div>
            {!matches && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Discrepancy detected: {lineItem.discrepancyType?.replace('_', ' ')}
                  {lineItem.discrepancyNotes && (
                    <p className="mt-1 text-sm">{lineItem.discrepancyNotes}</p>
                  )}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <p className="text-sm text-blue-900 dark:text-blue-300">
              <strong>Cross-check complete?</strong> By confirming, you acknowledge that:
            </p>
            <ul className="text-sm text-blue-800 dark:text-blue-400 mt-2 space-y-1 list-disc list-inside">
              <li>You have verified the item details against the manifest</li>
              <li>The quantity matches the In-warder's count</li>
              <li>The goods are now under your responsibility</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Confirming...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Confirm Receipt
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}