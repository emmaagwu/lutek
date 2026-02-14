import { cookies } from 'next/headers'
import { verifyToken, type JWTPayload } from './jwt'
import { db } from '@/lib/db'
import { UserRole } from '../../app/generated/prisma/client'

const SESSION_COOKIE_NAME = 'lutek_session'
const SESSION_MAX_AGE = parseInt(process.env.SESSION_MAX_AGE || '2592000') // 30 days

/**
 * Set session cookie
 */
export async function setSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  })
}

/**
 * Get session cookie
 */
export async function getSessionCookie(): Promise<string | null> {
  const cookieStore = await cookies()
  const cookie = cookieStore.get(SESSION_COOKIE_NAME)
  return cookie?.value || null
}

/**
 * Delete session cookie
 */
export async function deleteSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

/**
 * Get current user from session
 * This also validates the session against password changes
 */
export async function getCurrentUser(): Promise<{
  user: JWTPayload
  dbUser: any
} | null> {
  const token = await getSessionCookie()
  console.log('[getCurrentUser] Token exists:', !!token)
  if (!token) return null

  const payload = verifyToken(token)
  console.log('[getCurrentUser] Payload:', payload)

  if (!payload) return null

  // Get user from database
  const dbUser = await db.user.findUnique({
    where: { id: payload.userId },
    include: { branch: true },
  })

  console.log('[getCurrentUser] DB User:', dbUser)

  if (!dbUser || dbUser.status !== 'ACTIVE') {
    return null
  }

  // Check if password was changed after token was issued
  if (dbUser.passwordChangedAt) {
    const tokenIssuedAt = new Date(payload.iat * 1000)
    if (tokenIssuedAt < dbUser.passwordChangedAt) {
      // Token was issued before password change - invalidate it
      return null
    }
  }

  return {
    user: payload,
    dbUser,
  }
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth() {
  const session = await getCurrentUser()
  if (!session) {
    throw new Error('Unauthorized')
  }
  return session
}

/**
 * Require specific role - throws if user doesn't have role
 */
export async function requireRole(allowedRoles: UserRole[]) {
  const session = await requireAuth()
  if (!allowedRoles.includes(session.user.role)) {
    throw new Error('Forbidden')
  }
  return session
}