export const runtime = 'nodejs'


import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { verifyPassword } from '@/lib/auth/password'
import { createToken } from '@/lib/auth/jwt'
import { setSessionCookie } from '@/lib/auth/session'
import { ensureSuperAdmin } from '@/lib/auth/ensure-admin'

const MAX_FAILED_ATTEMPTS = parseInt(process.env.MAX_FAILED_ATTEMPTS || '5')
const LOCKOUT_DURATION = parseInt(process.env.LOCKOUT_DURATION || '900') // 15 minutes

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export async function POST(request: NextRequest) {
  try {
    // await ensureSuperAdmin()
    const body = await request.json()
    const { email, password } = loginSchema.parse(body)

    console.log('Attempting to login: ', email)

    // Find user
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { branch: true },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutesLeft = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 1000 / 60
      )
      return NextResponse.json(
        {
          error: `Account is locked due to too many failed login attempts. Try again in ${minutesLeft} minute(s).`,
        },
        { status: 423 }
      )
    }

    // Check if account is active
    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Account is inactive. Contact administrator.' },
        { status: 403 }
      )
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password)

    if (!isValidPassword) {
      // Increment failed attempts
      const failedAttempts = user.failedLoginAttempts + 1
      const updateData: any = {
        failedLoginAttempts: failedAttempts,
      }

      // Lock account if max attempts reached
      if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
        updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION * 1000)
      }

      await db.user.update({
        where: { id: user.id },
        data: updateData,
      })

      const attemptsLeft = MAX_FAILED_ATTEMPTS - failedAttempts
      return NextResponse.json(
        {
          error:
            attemptsLeft > 0
              ? `Invalid email or password. ${attemptsLeft} attempt(s) remaining.`
              : 'Account locked due to too many failed attempts.',
        },
        { status: 401 }
      )
    }

    // Successful login - reset failed attempts and update last login
    await db.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    })

    // Create JWT token
    const token = createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      branchId: user.branchId,
      branchCode: user.branch?.code || null,
      mustChangePassword: user.mustChangePassword,
    })

    // Set session cookie
    await setSessionCookie(token)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        branchCode: user.branch?.code,
        mustChangePassword: user.mustChangePassword,
      },
      redirectTo: user.mustChangePassword ? '/change-password' : '/dashboard',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'An error occurred during login' },
      { status: 500 }
    )
  }
}
