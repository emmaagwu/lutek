// app/api/branches/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth/session'

export async function GET() {
  try {
    const session = await requireAuth()
    
    let branches
    
    if (session.user.role === 'SUPER_ADMIN') {
      // SUPER_ADMIN sees all operational branches (excludes SYSTEM)
      branches = await db.branch.findMany({
        where: {
          type: 'OPERATIONAL',
          isActive: true,
        },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          isActive: true,
        },
      })
    } else {
      // Other roles only see their own branch
      branches = await db.branch.findMany({
        where: {
          id: session.user.branchId!,
          isActive: true,
        },
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          isActive: true,
        },
      })
    }
    
    return NextResponse.json({ branches })
  } catch (error) {
    console.error('Fetch branches error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch branches' },
      { status: 500 }
    )
  }
}