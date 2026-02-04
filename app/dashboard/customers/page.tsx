// import { Button } from '@/components/ui/button'
// import { Users, Plus } from 'lucide-react'

// export default function CustomersPage() {
//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
//             Customers
//           </h1>
//           <p className="text-gray-600 dark:text-gray-400 mt-1">
//             Manage customer information and history
//           </p>
//         </div>
//         <Button>
//           <Plus className="mr-2 h-4 w-4" />
//           New Customer
//         </Button>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
//         <div className="text-center">
//           <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4">
//             <Users className="w-12 h-12 text-primary" />
//           </div>
//           <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
//             Customer Management
//           </h2>
//           <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
//             Create and manage customer profiles, view complete transaction history, and track customer activity.
//           </p>
//           <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
//             Coming in Sprint 3
//           </p>
//         </div>
//       </div>
//     </div>
//   )
// }


import { getCurrentUser } from '@/lib/auth/session'
import CustomersPageClient from './customers-page-client'

export default async function CustomersPage() {
  const session = await getCurrentUser()

  if (!session) {
    return null
  }

  return (
    <CustomersPageClient
      currentUserRole={session.user.role}
      currentUserBranchId={session.user.branchId}
    />
  )
}
