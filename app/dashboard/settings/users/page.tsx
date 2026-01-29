import { getCurrentUser } from '@/lib/auth/session'
import UsersPageClient from './users-page-client'

export default async function UsersPage() {
  const session = await getCurrentUser()

  if (!session) {
    // optional: redirect already handled by layout
    return null
  }

  return (
    <UsersPageClient
      currentUserRole={session.user.role}
      currentUserBranchId={session.user.branchId}
    />
  )
}