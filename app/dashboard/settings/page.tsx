import Link from 'next/link'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Users, 
  Building2, 
  MapPin, 
  User, 
  Settings as SettingsIcon,
  Shield,
  FileText,
} from 'lucide-react'

export default function SettingsPage() {
  const settingsSections = [
    {
      title: 'User Management',
      description: 'Manage user accounts, roles, and permissions',
      href: '/dashboard/settings/users',
      icon: Users,
    },
    {
      title: 'Branches',
      description: 'Configure branch locations and details',
      href: '/dashboard/settings/branches',
      icon: Building2,
    },
    {
      title: 'Warehouse Locations',
      description: 'Manage warehouse locations and capacity',
      href: '/dashboard/settings/locations',
      icon: MapPin,
    },
    {
      title: 'Profile Settings',
      description: 'Update your personal information',
      href: '/dashboard/settings/profile',
      icon: User,
    },
    {
      title: 'System Settings',
      description: 'Configure system-wide preferences',
      href: '/dashboard/settings/system',
      icon: SettingsIcon,
    },
    {
      title: 'Audit Logs',
      description: 'View system activity and audit trail',
      href: '/dashboard/settings/audit-logs',
      icon: Shield,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your system configuration and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {settingsSections.map((section) => {
          const Icon = section.icon
          return (
            <Link key={section.href} href={section.href}>
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer border border-transparent hover:border-primary">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {section.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {section.description}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
