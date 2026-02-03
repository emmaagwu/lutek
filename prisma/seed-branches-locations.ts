// import { db } from '@/lib/db'

// async function main() {
//   console.log('🌱 Seeding branches and locations...')

//   // ============================================
//   // STEP 1: Create/Ensure Branches Exist
//   // ============================================
  
//   const branches = [
//     // {
//     //   code: 'SYSTEM',
//     //   name: 'System Branch',
//     //   type: 'SYSTEM',
//     //   city: 'System',
//     //   state: 'System',
//     //   isActive: true,
//     // },
//     // {
//     //   code: 'PH',
//     //   name: 'Port Harcourt Head Office',
//     //   type: 'OPERATIONAL',
//     //   city: 'Port Harcourt',
//     //   state: 'Rivers',
//     //   phone: '+234-xxx-xxxx-xxx',
//     //   email: 'ph@lutekcontinental.com.ng',
//     //   isActive: true,
//     // },
//     {
//       code: 'ABUJA',
//       name: 'Abuja Branch',
//       type: 'OPERATIONAL',
//       city: 'Abuja',
//       state: 'FCT',
//       phone: '+234-xxx-xxxx-xxx',
//       email: 'abuja@lutekcontinental.com.ng',
//       isActive: true,
//     },
//     {
//       code: 'KANO',
//       name: 'Kano Branch',
//       type: 'OPERATIONAL',
//       city: 'Kano',
//       state: 'Kano',
//       phone: '+234-xxx-xxxx-xxx',
//       email: 'kano@lutekcontinental.com.ng',
//       isActive: true,
//     },
//     {
//       code: 'ABA',
//       name: 'Aba Branch',
//       type: 'OPERATIONAL',
//       city: 'Aba',
//       state: 'Abia',
//       phone: '+234-xxx-xxxx-xxx',
//       email: 'aba@lutekcontinental.com.ng',
//       isActive: true,
//     },
//     {
//       code: 'LAGOS',
//       name: 'Lagos Branch',
//       type: 'OPERATIONAL',
//       city: 'Lagos',
//       state: 'Lagos',
//       phone: '+234-xxx-xxxx-xxx',
//       email: 'lagos@lutekcontinental.com.ng',
//       isActive: true,
//     },
//   ]

//   for (const branch of branches) {
//     await db.branch.upsert({
//       where: { code: branch.code },
//       update: {},
//       create: branch,
//     })
//     console.log(`✅ Branch: ${branch.code} - ${branch.name}`)
//   }

//   // ============================================
//   // STEP 2: Create Warehouse Locations (All in PH)
//   // ============================================

//   // Get branch IDs
//   const phBranch = await db.branch.findUnique({ where: { code: 'PH' } })
//   const abujaBranch = await db.branch.findUnique({ where: { code: 'ABUJA' } })
//   const kanoBranch = await db.branch.findUnique({ where: { code: 'KANO' } })
//   const abaBranch = await db.branch.findUnique({ where: { code: 'ABA' } })
//   const lagosBranch = await db.branch.findUnique({ where: { code: 'LAGOS' } })

//   if (!phBranch || !abujaBranch || !kanoBranch || !abaBranch || !lagosBranch) {
//     throw new Error('Failed to find branches')
//   }

//   // Define 6 warehouse locations (all physically in PH warehouse)
//   const locations = [
//     {
//       branchId: phBranch.id,
//       code: 'RECEIVING',
//       name: 'Receiving Bay',
//       type: 'RECEIVING',
//       capacity: 100.0, // CBM
//       isActive: true,
//       notes: 'Temporary location for offloading containers',
//     },
//     {
//       branchId: phBranch.id,
//       code: 'PH',
//       name: 'Port Harcourt Section',
//       type: 'STORAGE',
//       capacity: 200.0,
//       isActive: true,
//       notes: 'Storage section for local PH customers',
//     },
//     {
//       branchId: abujaBranch.id,
//       code: 'ABUJA',
//       name: 'Abuja Section',
//       type: 'STORAGE',
//       capacity: 250.0,
//       isActive: true,
//       notes: 'Storage section for goods destined to Abuja warehouse',
//     },
//     {
//       branchId: kanoBranch.id,
//       code: 'KANO',
//       name: 'Kano Section',
//       type: 'STORAGE',
//       capacity: 150.0,
//       isActive: true,
//       notes: 'Storage section for goods destined to Kano warehouse',
//     },
//     {
//       branchId: abaBranch.id,
//       code: 'ABA',
//       name: 'Aba Section',
//       type: 'STORAGE',
//       capacity: 100.0,
//       isActive: true,
//       notes: 'Storage section for goods destined to Aba warehouse',
//     },
//     {
//       branchId: lagosBranch.id,
//       code: 'LAGOS',
//       name: 'Lagos Section',
//       type: 'STORAGE',
//       capacity: 300.0,
//       isActive: true,
//       notes: 'Storage section for goods destined to Lagos warehouse',
//     },
//   ]

//   for (const location of locations) {
//     await db.warehouseLocation.upsert({
//       where: {
//         branchId_code: {
//           branchId: location.branchId,
//           code: location.code,
//         },
//       },
//       update: {},
//       create: location,
//     })
//     console.log(`✅ Location: ${location.code} - ${location.name}`)
//   }

//   // ============================================
//   // STEP 3: Summary
//   // ============================================
  
//   const totalBranches = await db.branch.count()
//   const totalLocations = await db.warehouseLocation.count()

//   console.log('\n🎉 Seed completed successfully!')
//   console.log(`📊 Total Branches: ${totalBranches}`)
//   console.log(`📦 Total Warehouse Locations: ${totalLocations}`)
//   console.log('\n📍 All locations are physically in Port Harcourt Head Office')
//   console.log('   Each section holds goods destined for different cities')
// }

// main()
//   .catch((e) => {
//     console.error('❌ Seed failed:', e)
//     process.exit(1)
//   })
//   .finally(async () => {
//     await db.$disconnect()
//   })




import 'dotenv/config'
import { db as prisma } from '@/lib/db'
import { BranchType, LocationType } from '../app/generated/prisma/client'

async function main() {
  console.log('🌱 Seeding branches and locations...')

  // ============================================
  // STEP 1: Create/Ensure Branches Exist
  // ============================================

  const branches = [
    {
      code: 'SYSTEM',
      name: 'System Branch',
      type: BranchType.SYSTEM,
      city: 'System',
      state: 'System',
      isActive: true,
    },
    {
      code: 'PH',
      name: 'Port Harcourt Head Office',
      type: BranchType.OPERATIONAL,
      city: 'Port Harcourt',
      state: 'Rivers',
      phone: '+234-xxx-xxxx-xxx',
      email: 'ph@lutekcontinental.com.ng',
      isActive: true,
    },
    {
      code: 'ABUJA',
      name: 'Abuja Branch',
      type: BranchType.OPERATIONAL,
      city: 'Abuja',
      state: 'FCT',
      phone: '+234-xxx-xxxx-xxx',
      email: 'abuja@lutekcontinental.com.ng',
      isActive: true,
    },
    {
      code: 'KANO',
      name: 'Kano Branch',
      type: BranchType.OPERATIONAL,
      city: 'Kano',
      state: 'Kano',
      phone: '+234-xxx-xxxx-xxx',
      email: 'kano@lutekcontinental.com.ng',
      isActive: true,
    },
    {
      code: 'ABA',
      name: 'Aba Branch',
      type: BranchType.OPERATIONAL,
      city: 'Aba',
      state: 'Abia',
      phone: '+234-xxx-xxxx-xxx',
      email: 'aba@lutekcontinental.com.ng',
      isActive: true,
    },
    {
      code: 'LAGOS',
      name: 'Lagos Branch',
      type: BranchType.OPERATIONAL,
      city: 'Lagos',
      state: 'Lagos',
      phone: '+234-xxx-xxxx-xxx',
      email: 'lagos@lutekcontinental.com.ng',
      isActive: true,
    },
    {
      code: 'ONITSHA',
      name: 'Onitsha Branch',
      type: BranchType.OPERATIONAL,
      city: 'Onitsha',
      state: 'Anambra',
      phone: '+234-xxx-xxxx-xxx',
      email: 'onitsha@lutekcontinental.com.ng',
      isActive: true,
    },
  ]

  for (const branch of branches) {
    await prisma.branch.upsert({
      where: { code: branch.code },
      update: {},
      create: branch,
    })
    console.log(`✅ Branch: ${branch.code} - ${branch.name}`)
  }

  // ============================================
  // STEP 2: Create Warehouse Locations
  // ============================================

  const phBranch = await prisma.branch.findUnique({ where: { code: 'PH' } })
  const abujaBranch = await prisma.branch.findUnique({ where: { code: 'ABUJA' } })
  const kanoBranch = await prisma.branch.findUnique({ where: { code: 'KANO' } })
  const abaBranch = await prisma.branch.findUnique({ where: { code: 'ABA' } })
  const lagosBranch = await prisma.branch.findUnique({ where: { code: 'LAGOS' } })
  const onitshaBranch = await prisma.branch.findUnique({ where: { code: 'ONITSHA' } })

  if (
    !phBranch ||
    !abujaBranch ||
    !kanoBranch ||
    !abaBranch ||
    !lagosBranch ||
    !onitshaBranch
  ) {
    throw new Error('Failed to find branches')
  }

  const locations = [
    {
      branchId: phBranch.id,
      code: 'RECEIVING',
      name: 'Receiving Bay',
      type: LocationType.RECEIVING,
      capacity: 100.0,
      isActive: true,
      notes: 'Temporary location for offloading containers',
    },
    {
      branchId: phBranch.id,
      code: 'PH',
      name: 'Port Harcourt Section',
      type: LocationType.STORAGE,
      capacity: 200.0,
      isActive: true,
      notes: 'Storage section for local PH customers',
    },
    {
      branchId: abujaBranch.id,
      code: 'ABUJA',
      name: 'Abuja Section',
      type: LocationType.STORAGE,
      capacity: 250.0,
      isActive: true,
      notes: 'Storage section for goods destined to Abuja warehouse',
    },
    {
      branchId: kanoBranch.id,
      code: 'KANO',
      name: 'Kano Section',
      type: LocationType.STORAGE,
      capacity: 150.0,
      isActive: true,
      notes: 'Storage section for goods destined to Kano warehouse',
    },
    {
      branchId: abaBranch.id,
      code: 'ABA',
      name: 'Aba Section',
      type: LocationType.STORAGE,
      capacity: 100.0,
      isActive: true,
      notes: 'Storage section for goods destined to Aba warehouse',
    },
    {
      branchId: lagosBranch.id,
      code: 'LAGOS',
      name: 'Lagos Section',
      type: LocationType.STORAGE,
      capacity: 300.0,
      isActive: true,
      notes: 'Storage section for goods destined to Lagos warehouse',
    },
    {
      branchId: onitshaBranch.id,
      code: 'ONITSHA',
      name: 'Onitsha Section',
      type: LocationType.STORAGE,
      capacity: 180.0,
      isActive: true,
      notes: 'Storage section for goods destined to Onitsha warehouse',
    },
  ]

  for (const location of locations) {
    await prisma.warehouseLocation.upsert({
      where: {
        branchId_code: {
          branchId: location.branchId,
          code: location.code,
        },
      },
      update: {},
      create: location,
    })
    console.log(`✅ Location: ${location.code} - ${location.name}`)
  }

  // ============================================
  // STEP 3: Summary
  // ============================================

  const totalBranches = await prisma.branch.count()
  const totalLocations = await prisma.warehouseLocation.count()

  console.log('\n🎉 Seed completed successfully!')
  console.log(`📊 Total Branches: ${totalBranches}`)
  console.log(`📦 Total Warehouse Locations: ${totalLocations}`)
  console.log('\n📍 All locations are physically in Port Harcourt Head Office')
  console.log('   Each section holds goods destined for different cities')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
