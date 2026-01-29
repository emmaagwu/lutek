import { Button } from '@/components/ui/button'
import { FileText, Plus } from 'lucide-react'

export default function ReleasesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Goods Releases
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Process customer pickups and manage releases
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Release
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
        <div className="text-center">
          <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Goods Release System
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            Document customer pickups, capture pickup person details, generate release receipts, and maintain complete release history.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Coming in Sprint 5
          </p>
        </div>
      </div>
    </div>
  )
}
