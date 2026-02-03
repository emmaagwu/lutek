import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth/session'
import { verifyPassword, hashPassword, validatePasswordStrength } from '@/lib/auth/password'
import { createToken } from '@/lib/auth/jwt'
import { setSessionCookie } from '@/lib/auth/session'

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await request.json()
    const { currentPassword, newPassword } = changePasswordSchema.parse(body)

    // Get user from database
    const user = await db.user.findUnique({
      where: { id: session.user.userId },
      include: { branch: true },
    })

    console.log('The user trying to change password is: ', user)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    console.log('I am now here')
    // Verify current password
    const isValid = await verifyPassword(currentPassword, user.password)
    console.log('Is it valid?: ', isValid )
    if (!isValid) {
      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 401 }
      )
    }

    
    // Validate new password strength
    const validation = validatePasswordStrength(newPassword)
    if (!validation.isValid) {
      return NextResponse.json(
        { error: 'Password does not meet requirements', details: validation.errors },
        { status: 400 }
      )
    }

    // Check if new password is same as old password
    const isSamePassword = await verifyPassword(newPassword, user.password)
    if (isSamePassword) {
      return NextResponse.json(
        { error: 'New password must be different from current password' },
        { status: 400 }
      )
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword)
  

    // Update password and clear mustChangePassword flag
    await db.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
        passwordChangedAt: new Date(),
      },
    })

    // Create new token (this invalidates all old sessions)
    const newToken = createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      branchId: user.branchId,
      branchCode: user.branch?.code || null,
      mustChangePassword: false,
    })

    // Set new session cookie
    await setSessionCookie(newToken)

    return NextResponse.json({
      success: true,
      message: 'Password changed successfully',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Change password error:', error)
    return NextResponse.json(
      { error: 'An error occurred while changing password' },
      { status: 500 }
    )
  }
}