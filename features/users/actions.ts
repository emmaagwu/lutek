
"use server"

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth/session'
import { hashPassword, validatePasswordStrength } from '@/lib/auth/password'
import { hasPermission } from '@/lib/auth/permissions'
import { UserRole, UserStatus } from '../../app/generated/prisma/client'


// ============================================
// VALIDATION SCHEMAS
// ============================================

const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole),
  branchId: z.string().optional(),
  temporaryPassword: z.string().min(8, 'Password must be at least 8 characters'),
})

const updateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
  branchId: z.string().optional(),
  status: z.nativeEnum(UserStatus).optional(),
})

const resetPasswordSchema = z.object({
  userId: z.string(),
  newTemporaryPassword: z.string().min(8, 'Password must be at least 8 characters'),
})

// ============================================
// CREATE USER
// ============================================

export async function createUser(data: z.infer<typeof createUserSchema>) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!hasPermission(session.user.role, 'users:create:branch')) {
      return { error: 'Permission denied' }
    }

    // Validate input
    const validated = createUserSchema.parse(data)

    // Validate password strength
    const passwordValidation = validatePasswordStrength(validated.temporaryPassword)
    if (!passwordValidation.isValid) {
      return { error: 'Weak password', details: passwordValidation.errors }
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    })

    if (existingUser) {
      return { error: 'Email already exists' }
    }

    // If not super admin, ensure user is being assigned to current user's branch
    if (session.user.role !== UserRole.SUPER_ADMIN) {
      if (!validated.branchId || validated.branchId !== session.user.branchId) {
        return { error: 'You can only create users for your own branch' }
      }
    }

    // Validate branch exists
    if (validated.branchId) {
      const branch = await db.branch.findUnique({
        where: { id: validated.branchId },
      })
      if (!branch) {
        return { error: 'Invalid branch' }
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(validated.temporaryPassword)

    // Create user
    const user = await db.user.create({
      data: {
        email: validated.email.toLowerCase(),
        name: validated.name,
        phone: validated.phone,
        role: validated.role,
        branchId: validated.branchId,
        password: hashedPassword,
        mustChangePassword: true, // Force password change on first login
        status: UserStatus.ACTIVE,
        createdBy: session.user.userId,
      },
      include: {
        branch: true,
      },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'CREATE',
        entityType: 'User',
        entityId: user.id,
        newData: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          branchId: user.branchId,
        },
      },
    })

    revalidatePath('/dashboard/settings/users')

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        branchCode: user.branch?.code,
        temporaryPassword: validated.temporaryPassword, // Return for admin to share
      },
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input', details: error.issues }
    }
    console.error('Create user error:', error)
    return { error: 'Failed to create user' }
  }
}

// ============================================
// UPDATE USER
// ============================================

export async function updateUser(
  userId: string,
  data: z.infer<typeof updateUserSchema>
) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!hasPermission(session.user.role, 'users:update:branch')) {
      return { error: 'Permission denied' }
    }

    // Get existing user
    const existingUser = await db.user.findUnique({
      where: { id: userId },
      include: { branch: true },
    })

    if (!existingUser) {
      return { error: 'User not found' }
    }

    // If not super admin, ensure user is in same branch
    if (session.user.role !== UserRole.SUPER_ADMIN) {
      if (existingUser.branchId !== session.user.branchId) {
        return { error: 'You can only update users in your own branch' }
      }
    }

    // Validate input
    const validated = updateUserSchema.parse(data)

    // Prevent updating super admin by non-super admin
    if (
      existingUser.role === UserRole.SUPER_ADMIN &&
      session.user.role !== UserRole.SUPER_ADMIN
    ) {
      return { error: 'Cannot update super admin account' }
    }

    // Update user
    const updatedUser = await db.user.update({
      where: { id: userId },
      data: validated,
      include: { branch: true },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: userId,
        previousData: {
          name: existingUser.name,
          role: existingUser.role,
          branchId: existingUser.branchId,
          status: existingUser.status,
        },
        newData: {
          name: updatedUser.name,
          role: updatedUser.role,
          branchId: updatedUser.branchId,
          status: updatedUser.status,
        },
      },
    })

    revalidatePath('/dashboard/settings/users')
    revalidatePath(`/dashboard/settings/users/${userId}`)

    return { success: true, data: updatedUser }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input', details: error.issues }
    }
    console.error('Update user error:', error)
    return { error: 'Failed to update user' }
  }
}

// ============================================
// DELETE USER (Soft delete - change status to INACTIVE)
// ============================================

export async function deleteUser(userId: string) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!hasPermission(session.user.role, 'users:delete:branch')) {
      return { error: 'Permission denied' }
    }

    // Get existing user
    const existingUser = await db.user.findUnique({
      where: { id: userId },
    })

    if (!existingUser) {
      return { error: 'User not found' }
    }

    // If not super admin, ensure user is in same branch
    if (session.user.role !== UserRole.SUPER_ADMIN) {
      if (existingUser.branchId !== session.user.branchId) {
        return { error: 'You can only delete users in your own branch' }
      }
    }

    // Prevent deleting super admin
    if (existingUser.role === UserRole.SUPER_ADMIN) {
      return { error: 'Cannot delete super admin account' }
    }

    // Prevent deleting self
    if (userId === session.user.userId) {
      return { error: 'Cannot delete your own account' }
    }

    // Soft delete - change status to INACTIVE
    await db.user.update({
      where: { id: userId },
      data: { status: UserStatus.INACTIVE },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'DELETE',
        entityType: 'User',
        entityId: userId,
        previousData: {
          email: existingUser.email,
          name: existingUser.name,
          status: existingUser.status,
        },
        newData: {
          status: UserStatus.INACTIVE,
        },
      },
    })

    revalidatePath('/dashboard/settings/users')

    return { success: true }
  } catch (error) {
    console.error('Delete user error:', error)
    return { error: 'Failed to delete user' }
  }
}

// ============================================
// RESET USER PASSWORD (Admin action)
// ============================================

export async function resetUserPassword(data: z.infer<typeof resetPasswordSchema>) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!hasPermission(session.user.role, 'users:reset-password:branch')) {
      return { error: 'Permission denied' }
    }

    const validated = resetPasswordSchema.parse(data)

    // Get target user
    const targetUser = await db.user.findUnique({
      where: { id: validated.userId },
    })

    if (!targetUser) {
      return { error: 'User not found' }
    }

    // If not super admin, ensure user is in same branch
    if (session.user.role !== UserRole.SUPER_ADMIN) {
      if (targetUser.branchId !== session.user.branchId) {
        return { error: 'You can only reset passwords for users in your own branch' }
      }
    }

    // Prevent resetting super admin password by non-super admin
    if (
      targetUser.role === UserRole.SUPER_ADMIN &&
      session.user.role !== UserRole.SUPER_ADMIN
    ) {
      return { error: 'Cannot reset super admin password' }
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(validated.newTemporaryPassword)
    if (!passwordValidation.isValid) {
      return { error: 'Weak password', details: passwordValidation.errors }
    }

    // Hash new password
    const hashedPassword = await hashPassword(validated.newTemporaryPassword)

    // Update password and force change
    await db.user.update({
      where: { id: validated.userId },
      data: {
        password: hashedPassword,
        mustChangePassword: true,
        passwordChangedAt: new Date(Date.now() - (1000 * 60)),
        failedLoginAttempts: 0, // Reset failed attempts
        lockedUntil: null, // Unlock account
      },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: validated.userId,
        newData: {
          action: 'PASSWORD_RESET',
          resetBy: session.user.userId,
        },
      },
    })

    revalidatePath('/dashboard/settings/users')
    revalidatePath(`/dashboard/settings/users/${validated.userId}`)

    return {
      success: true,
      data: {
        temporaryPassword: validated.newTemporaryPassword, // Return for admin to share
      },
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input', details: error.issues }
    }
    console.error('Reset password error:', error)
    return { error: 'Failed to reset password' }
  }
}

// ============================================
// GET USERS (with filters)
// ============================================

export async function getUsers(filters?: {
  branchId?: string
  role?: UserRole
  status?: UserStatus
  search?: string
}) {
  try {
    const session = await requireAuth()

    const where: any = {}

    // Apply role-based filtering
    if (session.user.role !== UserRole.SUPER_ADMIN && session.user.branchId) {
      where.branchId = session.user.branchId
    }

    // Apply user filters
    if (filters?.branchId) {
      where.branchId = filters.branchId
    }
    if (filters?.role) {
      where.role = filters.role
    }
    if (filters?.status) {
      where.status = filters.status
    }
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
        { phone: { contains: filters.search, mode: 'insensitive' } },
      ]
    }

    const users = await db.user.findMany({
      where,
      include: {
        branch: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    // Remove password from response
    return users.map(({ password, ...user }) => user)
  } catch (error) {
    console.error('Get users error:', error)
    throw error
  }
}

// ============================================
// GET SINGLE USER
// ============================================

export async function getUser(userId: string) {
  try {
    const session = await requireAuth()

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        branch: true,
      },
    })

    if (!user) {
      return null
    }

    // If not super admin, ensure user is in same branch
    if (session.user.role !== UserRole.SUPER_ADMIN) {
      if (user.branchId !== session.user.branchId) {
        throw new Error('Permission denied')
      }
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user
    return userWithoutPassword
  } catch (error) {
    console.error('Get user error:', error)
    throw error
  }
}