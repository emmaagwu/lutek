import { getCurrentUser } from '@/lib/auth/session'
import { 
  Package, 
  Warehouse, 
  Users, 
  FileText,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function DashboardPage() {
  const session = await getCurrentUser()

  if (!session) {
    return null
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {session.dbUser.name}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Here&apos;s what&apos;s happening with your warehouse today.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <Link href="/dashboard/containers">
            <Button>
              <Package className="mr-2 h-4 w-4" />
              New Container
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Active Containers"
          value="5"
          description="+2 from last week"
          icon={Package}
          trend="up"
          color="blue"
        />
        <SummaryCard
          title="Total Inventory"
          value="1,234"
          description="+45 items today"
          icon={Warehouse}
          trend="up"
          color="green"
        />
        <SummaryCard
          title="Pending Releases"
          value="12"
          description="Awaiting pickup"
          icon={FileText}
          trend="neutral"
          color="orange"
        />
        <SummaryCard
          title="Total Customers"
          value="342"
          description="+5 this month"
          icon={Users}
          trend="up"
          color="purple"
        />
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <QuickStatCard
          title="Offloading Today"
          value="3"
          subtitle="containers"
          icon={Clock}
          color="blue"
        />
        <QuickStatCard
          title="Releases Today"
          value="8"
          subtitle="completed"
          icon={CheckCircle}
          color="green"
        />
        <QuickStatCard
          title="Discrepancies"
          value="2"
          subtitle="requiring attention"
          icon={AlertCircle}
          color="red"
        />
      </div>

      {/* Recent Activity Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Activity
          </h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <ActivityItem
              time="2 minutes ago"
              user="John Obi"
              action="completed goods release"
              details="Customer: SIMONE GLOBAL PH, 9 cartons"
            />
            <ActivityItem
              time="15 minutes ago"
              user="Sarah Ahmed"
              action="started offloading"
              details="Container CY631, 21 line items"
            />
            <ActivityItem
              time="1 hour ago"
              user="Michael Eze"
              action="received goods"
              details="Location: Pillar C-14, 14 cartons"
            />
            <ActivityItem
              time="2 hours ago"
              user="Ada Nwosu"
              action="created new customer"
              details="LAY GLOBAL PH"
            />
          </div>

          <div className="mt-6 text-center">
            <Link href="/dashboard/settings/audit-logs">
              <Button variant="outline" size="sm">
                View All Activity
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickActionCard
          title="Create Container"
          description="Start tracking a new container"
          icon={Package}
          href="/dashboard/containers/new"
        />
        <QuickActionCard
          title="View Inventory"
          description="Check current stock levels"
          icon={Warehouse}
          href="/dashboard/inventory"
        />
        <QuickActionCard
          title="Release Goods"
          description="Process customer pickup"
          icon={FileText}
          href="/dashboard/releases/new"
        />
        <QuickActionCard
          title="Manage Users"
          description="Add or edit user accounts"
          icon={Users}
          href="/dashboard/settings/users"
        />
      </div>
    </div>
  )
}

// ============================================
// COMPONENT: Summary Card
// ============================================

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  color,
}: {
  title: string
  value: string
  description: string
  icon: any
  trend: 'up' | 'down' | 'neutral'
  color: 'blue' | 'green' | 'orange' | 'purple' | 'red'
}) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
        {trend !== 'neutral' && (
          <TrendingUp
            className={`h-4 w-4 ${
              trend === 'up' ? 'text-green-600' : 'text-red-600 rotate-180'
            }`}
          />
        )}
      </div>
      <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-4">
        {title}
      </h3>
      <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
        {value}
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        {description}
      </p>
    </div>
  )
}

// ============================================
// COMPONENT: Quick Stat Card
// ============================================

function QuickStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string
  value: string
  subtitle: string
  icon: any
  color: 'blue' | 'green' | 'red'
}) {
  const colorClasses = {
    blue: 'text-blue-600 dark:text-blue-400',
    green: 'text-green-600 dark:text-green-400',
    red: 'text-red-600 dark:text-red-400',
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 flex items-center gap-4">
      <div className={colorClasses[color]}>
        <Icon className="h-8 w-8" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
          {title}
        </p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
          <span className="text-sm font-normal text-gray-500 ml-1">
            {subtitle}
          </span>
        </p>
      </div>
    </div>
  )
}

// ============================================
// COMPONENT: Activity Item
// ============================================

function ActivityItem({
  time,
  user,
  action,
  details,
}: {
  time: string
  user: string
  action: string
  details: string
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <Users className="h-4 w-4 text-primary" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900 dark:text-white">
          <span className="font-medium">{user}</span> {action}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{details}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{time}</p>
      </div>
    </div>
  )
}

// ============================================
// COMPONENT: Quick Action Card
// ============================================

function QuickActionCard({
  title,
  description,
  icon: Icon,
  href,
}: {
  title: string
  description: string
  icon: any
  href: string
}) {
  return (
    <Link href={href}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer border border-transparent hover:border-primary">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {description}
            </p>
          </div>
        </div>
      </div>
    </Link>
  )
}