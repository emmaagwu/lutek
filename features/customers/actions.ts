'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth/session'
import { hasPermission } from '@/lib/auth/permissions'

// ============================================
// VALIDATION SCHEMAS
// ============================================

const createCustomerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional().nullable(),
  phone: z.string().min(10, 'Phone number must be at least 10 characters'),
  alternatePhone: z.string().optional().nullable(),
  companyName: z.string().optional().nullable(),
  businessType: z.string().optional().nullable(),
  taxId: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  preferredBranch: z.string().optional().nullable(),
  notificationPreference: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
})

const updateCustomerSchema = z.object({
  customerId: z.string(),
  name: z.string().min(2).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().min(10).optional(),
  alternatePhone: z.string().optional().nullable(),
  companyName: z.string().optional().nullable(),
  businessType: z.string().optional().nullable(),
  taxId: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  preferredBranch: z.string().optional().nullable(),
  notificationPreference: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
})

// ============================================
// GET ALL CUSTOMERS
// ============================================

export async function getCustomers() {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'customers:read')) {
      throw new Error('Permission denied')
    }

    const customers = await db.customer.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            lineItems: true,
            releases: true,
          },
        },
      },
    })

    return customers
  } catch (error) {
    console.error('Get customers error:', error)
    throw error
  }
}

// ============================================
// GET SINGLE CUSTOMER
// ============================================

export async function getCustomer(customerId: string) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'customers:read')) {
      throw new Error('Permission denied')
    }

    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        lineItems: {
          include: {
            container: {
              select: {
                containerNumber: true,
                arrivalDate: true,
                status: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        releases: {
          include: {
            lineItem: {
              include: {
                container: {
                  select: {
                    containerNumber: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            lineItems: true,
            releases: true,
          },
        },
      },
    })

    return customer
  } catch (error) {
    console.error('Get customer error:', error)
    throw error
  }
}

// ============================================
// CREATE CUSTOMER
// ============================================

export async function createCustomer(data: z.infer<typeof createCustomerSchema>) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'customers:create')) {
      return { error: 'Permission denied' }
    }

    const validated = createCustomerSchema.parse(data)

    // Check if phone already exists
    const existingCustomer = await db.customer.findUnique({
      where: { phone: validated.phone },
    })

    if (existingCustomer) {
      return { error: 'A customer with this phone number already exists' }
    }

    // Check if email exists (if provided)
    if (validated.email) {
      const existingEmail = await db.customer.findFirst({
        where: { email: validated.email },
      })

      if (existingEmail) {
        return { error: 'A customer with this email already exists' }
      }
    }

    const customer = await db.customer.create({
      data: {
        name: validated.name,
        email: validated.email || null,
        phone: validated.phone,
        alternatePhone: validated.alternatePhone || null,
        companyName: validated.companyName || null,
        businessType: validated.businessType || null,
        taxId: validated.taxId || null,
        address: validated.address || null,
        city: validated.city || null,
        state: validated.state || null,
        preferredBranch: validated.preferredBranch || null,
        notificationPreference: validated.notificationPreference || null,
        notes: validated.notes || null,
        isActive: true,
      },
    })

    revalidatePath('/dashboard/customers')

    return { success: true, data: customer }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input', details: error.issues }
    }
    console.error('Create customer error:', error)
    return { error: 'Failed to create customer' }
  }
}

// ============================================
// UPDATE CUSTOMER
// ============================================

export async function updateCustomer(data: z.infer<typeof updateCustomerSchema>) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'customers:update')) {
      return { error: 'Permission denied' }
    }

    const validated = updateCustomerSchema.parse(data)
    const { customerId, ...updateData } = validated

    // Check if customer exists
    const existingCustomer = await db.customer.findUnique({
      where: { id: customerId },
    })

    if (!existingCustomer) {
      return { error: 'Customer not found' }
    }

    // Check for phone number conflicts
    if (updateData.phone && updateData.phone !== existingCustomer.phone) {
      const phoneConflict = await db.customer.findFirst({
        where: {
          phone: updateData.phone,
          id: { not: customerId },
        },
      })

      if (phoneConflict) {
        return { error: 'This phone number is already in use' }
      }
    }

    // Check for email conflicts
    if (updateData.email && updateData.email !== existingCustomer.email) {
      const emailConflict = await db.customer.findFirst({
        where: {
          email: updateData.email,
          id: { not: customerId },
        },
      })

      if (emailConflict) {
        return { error: 'This email is already in use' }
      }
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: updateData,
    })

    revalidatePath('/dashboard/customers')
    revalidatePath(`/dashboard/customers/${customerId}`)

    return { success: true, data: customer }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input', details: error.issues }
    }
    console.error('Update customer error:', error)
    return { error: 'Failed to update customer' }
  }
}

// ============================================
// DEACTIVATE CUSTOMER
// ============================================

export async function deactivateCustomer(customerId: string) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'customers:delete')) {
      return { error: 'Permission denied' }
    }

    const customer = await db.customer.findUnique({
      where: { id: customerId },
    })

    if (!customer) {
      return { error: 'Customer not found' }
    }

    // Soft delete - just deactivate
    await db.customer.update({
      where: { id: customerId },
      data: { isActive: false },
    })

    revalidatePath('/dashboard/customers')

    return { success: true }
  } catch (error) {
    console.error('Deactivate customer error:', error)
    return { error: 'Failed to deactivate customer' }
  }
}

// ============================================
// REACTIVATE CUSTOMER
// ============================================

export async function reactivateCustomer(customerId: string) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'customers:update')) {
      return { error: 'Permission denied' }
    }

    await db.customer.update({
      where: { id: customerId },
      data: { isActive: true },
    })

    revalidatePath('/dashboard/customers')

    return { success: true }
  } catch (error) {
    console.error('Reactivate customer error:', error)
    return { error: 'Failed to reactivate customer' }
  }
}

// ============================================
// SEARCH CUSTOMERS (for autocomplete/typeahead)
// ============================================

export async function searchCustomers(query: string) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'customers:read')) {
      return []
    }

    const customers = await db.customer.findMany({
      where: {
        AND: [
          { isActive: true },
          {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { phone: { contains: query } },
              { email: { contains: query, mode: 'insensitive' } },
              { companyName: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      take: 10,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        companyName: true,
      },
    })

    return customers
  } catch (error) {
    console.error('Search customers error:', error)
    return []
  }
}