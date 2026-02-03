import { UserRole, Branch } from '../../app/generated/prisma/client'

export const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ['*'], // All permissions
  ADMIN: [
    'branch:read',
    'branch:manage:own',
    'users:read:branch',
    'users:create:branch',
    'users:update:branch',
    'users:delete:branch',
    'users:reset-password:branch',
    'containers:*:branch',
    'inventory:*:branch',
    'customers:*:branch',
    'releases:*:branch',
    'locations:*:branch',
    'reports:*:branch',
    'audit:read:branch',
  ],
  IN_WARDER: [
    'branch:read',
    'containers:create',
    'containers:read:branch',
    'containers:upload',
    'containers:offload',
    'containers:assign',
    'customers:read',
    'customers:create',
    'locations:read:branch',
  ],
  OUT_WARDER: [
    'branch:read',
    'inventory:read:assigned',
    'inventory:receive',
    'inventory:move:assigned',
    'customers:read',
    'customers:create',
    'releases:create',
    'releases:complete',
    'locations:read:assigned',
  ],
  CUSTOMER_SERVICE: [
    'branch:read',
    'customers:*',
    'inventory:read:branch',
    'containers:read:branch',
    'releases:create',
    'releases:complete',
    'reports:read:branch',
  ],
  VIEWER: [
    'branch:read',
    'containers:read:branch',
    'inventory:read:branch',
    'customers:read',
    'releases:read:branch',
    'reports:read:branch',
  ],
} as const

/**
 * Check if a user role has a specific permission
 */
export function hasPermission(
  userRole: UserRole,
  permission: string,
  context?: { branchId?: string; locationId?: string }
): boolean {
  const permissions = ROLE_PERMISSIONS[userRole] as readonly string[]

  // Super admin has all permissions
  if (permissions.includes('*')) return true

  // Check exact match
  if (permissions.includes(permission)) return true

  // Check wildcard match (e.g., 'containers:*:branch' matches 'containers:read:branch')
  return permissions.some((p) => {
    const pattern = p.replace(/\*/g, '.*')
    return new RegExp(`^${pattern}$`).test(permission)
  })
}

/**
 * Check if user can manage other users
 */
export function canManageUsers(role: UserRole): boolean {
  return hasPermission(role, 'users:create:branch')
}

/**
 * Check if user can reset passwords
 */
export function canResetPasswords(role: UserRole): boolean {
  return hasPermission(role, 'users:reset-password:branch')
}


// lib/auth/permissions.ts

export function canAccessBranch(
  userRole: UserRole,
  userBranchId: string,
  targetBranchId: string
): boolean {
  // SUPER_ADMIN can access all branches
  if (userRole === UserRole.SUPER_ADMIN) {
    return true
  }
  
  // Other roles can only access their own branch
  return userBranchId === targetBranchId
}

export function getAccessibleBranches(
  userRole: UserRole,
  userBranchId: string,
  allBranches: Branch[]
): Branch[] {
  // SUPER_ADMIN sees all OPERATIONAL branches (not SYSTEM)
  if (userRole === UserRole.SUPER_ADMIN) {
    return allBranches.filter(b => b.type === 'OPERATIONAL' && b.isActive)
  }
  
  // Other roles only see their own branch
  return allBranches.filter(b => b.id === userBranchId && b.isActive)
}