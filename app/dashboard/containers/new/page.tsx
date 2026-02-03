'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { createContainer } from '@/features/containers/actions'

export default function NewContainerPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    containerNumber: '',
    departureDate: '',
    arrivalDate: '',
    clearanceDate: '',
    warehouseArrival: '',
    notes: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const result = await createContainer(formData)

      if (result.error) {
        setError(result.error)
        return
      }

      if (!result.data) {
        setError('No data returned from server')
        return
      }

      setSuccess(true)

      // Redirect to container detail page
      setTimeout(() => {
        router.push(`/dashboard/containers/${result.data.id}`)
      }, 1000)
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <Link href="/dashboard/containers">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Containers
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Create New Container
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Enter container details to start tracking
        </p>
      </div>

      {/* Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50 dark:bg-green-900/20">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-600 dark:text-green-400">
              Container created successfully! Redirecting...
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Container Number */}
          <div className="space-y-2">
            <Label htmlFor="containerNumber">
              Container Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="containerNumber"
              value={formData.containerNumber}
              onChange={(e) =>
                setFormData({ ...formData, containerNumber: e.target.value.toUpperCase() })
              }
              placeholder="CY631"
              required
              disabled={isLoading || success}
              autoFocus
            />
            <p className="text-xs text-gray-500">
              Unique identifier for this container
            </p>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="departureDate">Departure Date</Label>
              <Input
                id="departureDate"
                type="date"
                value={formData.departureDate}
                onChange={(e) =>
                  setFormData({ ...formData, departureDate: e.target.value })
                }
                disabled={isLoading || success}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="arrivalDate">Arrival Date</Label>
              <Input
                id="arrivalDate"
                type="date"
                value={formData.arrivalDate}
                onChange={(e) =>
                  setFormData({ ...formData, arrivalDate: e.target.value })
                }
                disabled={isLoading || success}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clearanceDate">Clearance Date</Label>
              <Input
                id="clearanceDate"
                type="date"
                value={formData.clearanceDate}
                onChange={(e) =>
                  setFormData({ ...formData, clearanceDate: e.target.value })
                }
                disabled={isLoading || success}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="warehouseArrival">Warehouse Arrival</Label>
              <Input
                id="warehouseArrival"
                type="date"
                value={formData.warehouseArrival}
                onChange={(e) =>
                  setFormData({ ...formData, warehouseArrival: e.target.value })
                }
                disabled={isLoading || success}
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional information about this container..."
              rows={4}
              disabled={isLoading || success}
            />
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={isLoading || success}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : success ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Created!
                </>
              ) : (
                'Create Container'
              )}
            </Button>
            <Link href="/dashboard/containers">
              <Button type="button" variant="outline" disabled={isLoading}>
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>

      {/* Next Steps */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">
          Next Steps
        </h3>
        <ol className="text-sm text-blue-800 dark:text-blue-400 space-y-1 list-decimal list-inside">
          <li>Upload the container manifest (Excel or PDF)</li>
          <li>Review and verify line items</li>
          <li>Start offloading process when container arrives</li>
          <li>Assign goods to warehouse locations</li>
        </ol>
      </div>
    </div>
  )
}