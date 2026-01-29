import { db } from '@/lib/db'
import { hashPassword } from './password'
import { UserRole } from '../../app/generated/prisma/client'

/**
 * Initialize super admin on first app start
 * This runs automatically when the app starts
 */
export async function initializeSuperAdmin() {
  try {
    // Check if any super admin exists
    const existingAdmin = await db.user.findFirst({
      where: { role: UserRole.SUPER_ADMIN },
    })

    if (existingAdmin) {
      console.log('✅ Super admin already exists')
      return
    }

    // Get credentials from environment
    const email = process.env.INITIAL_ADMIN_EMAIL
    const password = process.env.INITIAL_ADMIN_PASSWORD
    const name = process.env.INITIAL_ADMIN_NAME || 'System Administrator'

    if (!email || !password) {
      console.error('❌ INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD must be set in .env')
      return
    }

    // Create super admin
    const hashedPassword = await hashPassword(password)
    
    const admin = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: UserRole.SUPER_ADMIN,
        status: 'ACTIVE',
        mustChangePassword: true, // Force password change on first login
      },
    })

    console.log('✅ Super admin created successfully')
    console.log(`   Email: ${email}`)
    console.log(`   Password: ${password}`)
    console.log('   ⚠️  Please change this password on first login!')
  } catch (error) {
    console.error('❌ Failed to initialize super admin:', error)
  }
}


// export async function register() {
//   if (process.env.NEXT_RUNTIME === 'nodejs') {
//     console.log('Initialize super admin')
//   }
// }