import { Button } from '@/components/ui/button'
import { MapPin, Plus } from 'lucide-react'

export default function LocationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Warehouse Locations
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage storage locations and capacity
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Location
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
        <div className="text-center">
          <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <MapPin className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Location Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            Set up pillar locations (A-01, A-02, etc.) and track capacity utilization.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Coming in Sprint 2
          </p>
        </div>
      </div>
    </div>
  )
}