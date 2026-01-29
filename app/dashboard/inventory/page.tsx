import { Warehouse } from 'lucide-react'

export default function InventoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Inventory
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          View and manage warehouse inventory
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
        <div className="text-center">
          <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Warehouse className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Inventory Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            Track inventory across all warehouse locations, manage stock movements, and view real-time availability.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Coming in Sprint 4
          </p>
        </div>
      </div>
    </div>
  )
}