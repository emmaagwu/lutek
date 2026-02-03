import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth/session'
import DashboardNav from '@/components/dashboard/nav'

// Force dynamic rendering for all dashboard pages (requires auth/cookies)
export const dynamic = 'force-dynamic'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Fetch the current user session
  const session = await getCurrentUser()

  console.log('Logged in user: ', session)

  // If not logged in, redirect to login
  if (!session) {
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    cookieStore.delete('lutek_session')
    redirect('/login')
  }

  // If user must change password, redirect to change-password page
  if (session.user.mustChangePassword) {
    redirect('/change-password')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardNav
        user={{
          email: session.user.email,
          role: session.user.role,
          branchCode: session.user.branchCode,
        }}
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}



