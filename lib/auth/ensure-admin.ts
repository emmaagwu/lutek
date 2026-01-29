import { db } from '@/lib/db'
import { hashPassword } from './password'
import { UserRole } from '../../app/generated/prisma/client'

let hasRun = false

export async function ensureSuperAdmin() {
  if (hasRun) return

  // Step 1: Ensure SYSTEM branch exists
  let systemBranch = await db.branch.findFirst({
    where: { code: 'SYSTEM' },
  })

  if (!systemBranch) {
    systemBranch = await db.branch.create({
      data: {
        code: 'SYSTEM',
        name: 'System Administration',
        type: 'SYSTEM',
        city: 'N/A',
        state: 'N/A',
        isActive: true,
      },
    })
    console.log('✅ System branch created')
  }

  // Step 2: Ensure HEAD_OFFICE branch exists
  let headOfficeBranch = await db.branch.findFirst({
    where: { code: 'PH' },
  })

  if (!headOfficeBranch) {
    headOfficeBranch = await db.branch.create({
      data: {
        code: 'PH',
        name: 'Port Harcourt Head Office',
        type: 'OPERATIONAL',
        address: process.env.HEAD_OFFICE_ADDRESS || '',
        city: process.env.HEAD_OFFICE_CITY || 'Unknown',
        state: process.env.HEAD_OFFICE_STATE || 'Unknown',
        phone: process.env.HEAD_OFFICE_PHONE || '',
        email: process.env.HEAD_OFFICE_EMAIL || '',
        isActive: true,
      },
    })
    console.log('✅ Head Office branch created')
  }

  // Step 3: Check if any super admin exists
  const existingAdmin = await db.user.findFirst({
    where: { role: UserRole.SUPER_ADMIN },
  })

  if (!existingAdmin) {
    const email = process.env.INITIAL_ADMIN_EMAIL
    const password = process.env.INITIAL_ADMIN_PASSWORD
    const name = process.env.INITIAL_ADMIN_NAME || 'System Administrator'

    if (!email || !password) {
      console.error('❌ INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD must be set in .env')
      return
    }

    const hashedPassword = await hashPassword(password)
    
    await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: UserRole.SUPER_ADMIN,
        branchId: systemBranch.id, // Assign to SYSTEM branch
        status: 'ACTIVE',
        mustChangePassword: true,
      },
    })

    console.log('✅ Super admin created successfully')
    console.log(`   Email: ${email}`)
    console.log(`   Branch: SYSTEM (${systemBranch.name})`)
    console.log('   ⚠️  Please change password on first login!')
  }

  hasRun = true
}