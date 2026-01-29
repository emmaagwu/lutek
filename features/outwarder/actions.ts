"use server"

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth/session'
import { hasPermission } from '@/lib/auth/permissions'

// ============================================
// CONFIRM LINE ITEM RECEIPT
// ============================================

export async function confirmLineItemReceipt(lineItemId: string) {
  try {
    const session = await requireAuth()

    // Only Out-warders can confirm receipt
    if (session.user.role !== 'OUT_WARDER') {
      return { error: 'Only Out-warders can confirm receipt' }
    }

    // Get line item with location
    const lineItem = await db.containerLineItem.findUnique({
      where: { id: lineItemId },
      include: {
        assignedLocation: {
          include: { branch: true },
        },
      },
    })

    if (!lineItem) {
      return { error: 'Line item not found' }
    }

    // Verify this Out-warder is assigned to this branch
    if (lineItem.assignedLocation?.branch.code !== session.user.branchCode) {
      return { error: 'You can only confirm items assigned to your branch' }
    }

    // Check if already confirmed (inventory exists)
    const existingInventory = await db.inventory.findUnique({
      where: { lineItemId: lineItem.id },
    })

    if (existingInventory) {
      return { error: 'This item has already been confirmed' }
    }

    // Create inventory record (confirms receipt)
    const inventory = await db.inventory.create({
      data: {
        lineItemId: lineItem.id,
        branchId: lineItem.assignedLocation!.branchId,
        locationId: lineItem.assignedLocationId!,
        quantity: lineItem.actualCartons || lineItem.expectedCartons,
        status: 'IN_STOCK',
        receivedAt: new Date(),
      },
    })

    // Create inventory log
    await db.inventoryLog.create({
      data: {
        inventoryId: inventory.id,
        action: 'RECEIVE',
        quantityBefore: 0,
        quantityAfter: inventory.quantity,
        quantityChanged: inventory.quantity,
        userId: session.user.userId,
        notes: 'Initial receipt confirmed by Out-warder',
      },
    })

    // Update line item status
    await db.containerLineItem.update({
      where: { id: lineItem.id },
      data: { status: 'STORED' },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'CREATE',
        entityType: 'Inventory',
        entityId: inventory.id,
        newData: {
          action: 'CONFIRM_RECEIPT',
          lineItemId: lineItem.id,
          quantity: inventory.quantity,
        },
      },
    })

    revalidatePath('/dashboard/my-section')
    revalidatePath('/dashboard/inventory')

    return { success: true, data: inventory }
  } catch (error) {
    console.error('Confirm receipt error:', error)
    return { error: 'Failed to confirm receipt' }
  }
}

// ============================================
// GET OUT-WARDER STATISTICS
// ============================================

export async function getOutwarderStats() {
  try {
    const session = await requireAuth()

    if (session.user.role !== 'OUT_WARDER' || !session.user.branchCode) {
      return null
    }

    // Get location for this branch
    const location = await db.warehouseLocation.findFirst({
      where: {
        branch: { code: session.user.branchCode },
        isActive: true,
      },
    })

    if (!location) return null

    // Pending items (assigned but not confirmed)
    const pendingCount = await db.containerLineItem.count({
      where: {
        assignedLocationId: location.id,
        status: 'ASSIGNED',
      },
    })

    // In stock items
    const inStockCount = await db.inventory.count({
      where: {
        locationId: location.id,
        status: 'IN_STOCK',
      },
    })

    // Total CBM
    const inventoryItems = await db.inventory.findMany({
      where: {
        locationId: location.id,
        status: 'IN_STOCK',
      },
      include: {
        lineItem: true,
      },
    })

    const totalCBM = inventoryItems.reduce(
      (sum, item) => sum + item.lineItem.cbm,
      0
    )

    return {
      location,
      pendingCount,
      inStockCount,
      totalCBM,
      utilizationPercent: (totalCBM / (location.capacity || 1)) * 100,
    }
  } catch (error) {
    console.error('Get stats error:', error)
    return null
  }
}