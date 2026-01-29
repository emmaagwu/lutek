import jwt from 'jsonwebtoken'
import { UserRole } from '../../app/generated/prisma/client'

const JWT_SECRET_ENV = process.env.JWT_SECRET
if (!JWT_SECRET_ENV) {
  throw new Error('JWT_SECRET environment variable is not set')
}
// Convert string to number of seconds (30 days = 30 * 24 * 60 * 60 seconds)
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN 
  ? parseInt(process.env.JWT_EXPIRES_IN) 
  : 30 * 24 * 60 * 60 // 30 days in seconds

// Create a new constant that TypeScript knows is string
const JWT_SECRET: jwt.Secret = JWT_SECRET_ENV


export interface JWTPayload {
  userId: string
  email: string
  role: UserRole
  branchId: string | null
  branchCode: string | null
  mustChangePassword: boolean
  iat: number // Issued at timestamp
  exp: number // Expiry timestamp
}

/**
 * Create a JWT token for a user
 */
export function createToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  // Explicitly type the options
  const options: jwt.SignOptions = {
    expiresIn: JWT_EXPIRES_IN,
  }
  
  return jwt.sign(payload, JWT_SECRET, options)
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    console.log(error)
    return null
  }
}

/**
 * Decode token without verifying (for debugging)
 */
export function decodeToken(token: string): JWTPayload | null {
  try {
    return jwt.decode(token) as JWTPayload
  } catch (error) {
    console.log(error)
    return null
  }
}