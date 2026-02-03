// ============================================
// FILE: src/features/containers/actions.ts
// ============================================
"use server"

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth/session'
import { hasPermission } from '@/lib/auth/permissions'
import { ContainerStatus, LineItemStatus } from '../../app/generated/prisma/client'
import { put } from '@vercel/blob'
import { parseManifestExcel, createLineItemsFromManifest } from '@/lib/manifest-parser'


// ============================================
// VALIDATION SCHEMAS
// ============================================

const createContainerSchema = z.object({
  containerNumber: z.string().min(3, 'Container number is required').max(50),
  departureDate: z.string().optional(),
  arrivalDate: z.string().optional(),
  clearanceDate: z.string().optional(),
  warehouseArrival: z.string().optional(),
  notes: z.string().optional(),
})

const uploadManifestSchema = z.object({
  containerId: z.string(),
})

const parseManifestLineSchema = z.object({
  itemNumber: z.number(),
  customerName: z.string(),
  customerPhone: z.string(),
  destinationBranch: z.string(),
  itemDescription: z.string(),
  expectedCartons: z.number(),
  cbm: z.number(),
  freightUSD: z.number(),
  clearingNGN: z.number(),
  remarks: z.string().optional(),
})

const updateLineItemSchema = z.object({
  lineItemId: z.string(),
  actualCartons: z.number().optional(),
  hasDiscrepancy: z.boolean().optional(),
  discrepancyType: z.enum(['MISSING', 'DAMAGED', 'OVERAGE', 'MISMATCH']).optional(),
  discrepancyNotes: z.string().optional(),
  assignedLocationId: z.string().optional(),
})

// ============================================
// CREATE CONTAINER
// ============================================

export async function createContainer(data: z.infer<typeof createContainerSchema>) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'containers:create')) {
      return { error: 'Permission denied' }
    }

    const validated = createContainerSchema.parse(data)

    // Check for duplicate container number
    const existing = await db.container.findUnique({
      where: { containerNumber: validated.containerNumber.toUpperCase() },
    })

    if (existing) {
      return { error: 'Container number already exists' }
    }

    // Create container
    const container = await db.container.create({
      data: {
        containerNumber: validated.containerNumber.toUpperCase(),
        departureDate: validated.departureDate ? new Date(validated.departureDate) : null,
        arrivalDate: validated.arrivalDate ? new Date(validated.arrivalDate) : null,
        clearanceDate: validated.clearanceDate ? new Date(validated.clearanceDate) : null,
        warehouseArrival: validated.warehouseArrival ? new Date(validated.warehouseArrival) : null,
        status: ContainerStatus.PENDING,
        notes: validated.notes,
        inWarderId: session.user.userId,
      },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'CREATE',
        entityType: 'Container',
        entityId: container.id,
        newData: container,
      },
    })

    revalidatePath('/dashboard/containers')

    return { success: true, data: container }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input', details: error.issues }
    }
    console.error('Create container error:', error)
    return { error: 'Failed to create container' }
  }
}

// // ============================================
// // UPLOAD MANIFEST FILE
// // ============================================

// export async function uploadManifestFile(containerId: string, formData: FormData) {
//   try {
//     const session = await requireAuth()

//     if (!hasPermission(session.user.role, 'containers:upload')) {
//       return { error: 'Permission denied' }
//     }

//     const file = formData.get('manifest') as File
//     if (!file) {
//       return { error: 'No file provided' }
//     }

//     // Validate file type
//     const allowedTypes = [
//       'application/vnd.ms-excel',
//       'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//       'application/pdf',
//     ]
//     if (!allowedTypes.includes(file.type)) {
//       return { error: 'Invalid file type. Only Excel (.xlsx, .xls) and PDF files allowed.' }
//     }

//     // Validate file size (max 10MB)
//     if (file.size > 10 * 1024 * 1024) {
//       return { error: 'File too large. Maximum size is 10MB.' }
//     }

//     // Get container
//     const container = await db.container.findUnique({
//       where: { id: containerId },
//     })

//     if (!container) {
//       return { error: 'Container not found' }
//     }

//     // Upload to Vercel Blob
//     const blob = await put(`manifests/${containerId}/${file.name}`, file, {
//       access: 'public',
//     })

//     // Update container with manifest URL
//     await db.container.update({
//       where: { id: containerId },
//       data: { 
//         manifestUrl: blob.url,
//         manifestData: { fileName: file.name, uploadedAt: new Date() },
//       },
//     })

//     // Create audit log
//     await db.auditLog.create({
//       data: {
//         userId: session.user.userId,
//         action: 'UPLOAD',
//         entityType: 'Container',
//         entityId: containerId,
//         newData: { manifestUrl: blob.url },
//       },
//     })

//     revalidatePath(`/dashboard/containers/${containerId}`)

//     return { success: true, url: blob.url }
//   } catch (error) {
//     console.error('Upload manifest error:', error)
//     return { error: 'Failed to upload manifest' }
//   }
// }

// ============================================
// CREATE LINE ITEMS (Manual or Parsed)
// ============================================


// ============================================
// UPLOAD AND PARSE MANIFEST (UPDATED)
// ============================================

export async function uploadAndParseManifest(containerId: string, formData: FormData) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'containers:upload')) {
      return { error: 'Permission denied' }
    }

    const file = formData.get('manifest') as File
    if (!file) {
      return { error: 'No file provided' }
    }

    // Validate file type
    const allowedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ]
    if (!allowedTypes.includes(file.type)) {
      return { error: 'Invalid file type. Only Excel files (.xlsx, .xls) are supported for auto-parsing.' }
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return { error: 'File too large. Maximum size is 10MB.' }
    }

    // Get container
    const container = await db.container.findUnique({
      where: { id: containerId },
    })

    if (!container) {
      return { error: 'Container not found' }
    }

    // Check if container already has line items
    const existingLineItems = await db.containerLineItem.count({
      where: { containerId },
    })

    if (existingLineItems > 0) {
      return { 
        error: 'Container already has line items. Delete existing items first if you want to re-upload.' 
      }
    }

    // STEP 1: Upload file to Vercel Blob
    let blob
    try {
      blob = await put(`manifests/${containerId}/${file.name}`, file, {
        access: 'public',
        allowOverwrite: true
      })
    } catch (blobError) {
      console.error('Blob upload error:', blobError)
      return { error: 'Failed to upload file to storage' }
    }

    // STEP 2: Parse Excel file
    let fileBuffer
    try {
      const arrayBuffer = await file.arrayBuffer()
      fileBuffer = Buffer.from(arrayBuffer)
    } catch (bufferError) {
      console.error('Buffer creation error:', bufferError)
      return { error: 'Failed to read file content' }
    }

    const parseResult = await parseManifestExcel(fileBuffer, containerId)

    if (!parseResult.success || parseResult.lineItems.length === 0) {
      console.error('Parse result errors:', parseResult.errors)

      return {
        error: 'Failed to parse manifest',
        details: parseResult.errors,
      }
    }

    // STEP 3: Create line items in database
    const createResult = await createLineItemsFromManifest(
      containerId,
      parseResult.lineItems
    )

    if (!createResult.success) {
      return {
        error: 'Failed to create line items',
        details: createResult.errorDetails,
      }
    }

    // STEP 4: Update container with manifest info
    await db.container.update({
      where: { id: containerId },
      data: {
        manifestUrl: blob.url,
        manifestData: {
          fileName: file.name,
          uploadedAt: new Date(),
          parseSummary: parseResult.summary,
        },
      },
    })

    // STEP 5: Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'UPLOAD',
        entityType: 'Container',
        entityId: containerId,
        newData: {
          manifestUrl: blob.url,
          lineItemsCreated: createResult.created,
          newCustomersCreated: parseResult.summary.newCustomersCreated,
          branchDistribution: parseResult.summary.branchDistribution,
        },
      },
    })

    revalidatePath(`/dashboard/containers/${containerId}`)

    return {
      success: true,
      data: {
        manifestUrl: blob.url,
        summary: parseResult.summary,
        lineItems: createResult.items,
        errors: [...parseResult.errors, ...createResult.errorDetails],
      },
    }
  } catch (error) {
    console.error('Upload and parse manifest error:', error)
    // Log the actual error details
    if (error instanceof Error) {
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
      return { error: `Failed to upload and parse manifest: ${error.message}` }
    }
    return { error: 'Failed to upload and parse manifest' }
  }
}



export async function createLineItems(
  containerId: string,
  lineItems: z.infer<typeof parseManifestLineSchema>[]
) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'containers:create')) {
      return { error: 'Permission denied' }
    }

    const container = await db.container.findUnique({
      where: { id: containerId },
    })

    if (!container) {
      return { error: 'Container not found' }
    }

    // Process each line item
    const created = []
    const errors = []

    for (const item of lineItems) {
      try {
        // Find or create customer
        let customer = await db.customer.findUnique({
          where: { phone: item.customerPhone },
        })

        if (!customer) {
          customer = await db.customer.create({
            data: {
              name: item.customerName,
              phone: item.customerPhone,
              preferredBranch: item.destinationBranch,
              isActive: true,
            },
          })
        }

        // Create line item
        const lineItem = await db.containerLineItem.create({
          data: {
            containerId: containerId,
            itemNumber: item.itemNumber,
            customerId: customer.id,
            destinationBranch: item.destinationBranch,
            itemDescription: item.itemDescription,
            expectedCartons: item.expectedCartons,
            cbm: item.cbm,
            freightUSD: item.freightUSD,
            clearingNGN: item.clearingNGN,
            remarks: item.remarks,
            requiresForklift: item.remarks?.toUpperCase().includes('FORKLIFT') || false,
            isHeavyGoods: item.remarks?.toUpperCase().includes('HEAVY') || false,
            status: LineItemStatus.PENDING,
          },
        })

        created.push(lineItem)
      } catch (error) {
        errors.push({
          itemNumber: item.itemNumber,
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }

    // Update container totals
    const totals = await db.containerLineItem.aggregate({
      where: { containerId },
      _sum: {
        expectedCartons: true,
        cbm: true,
        freightUSD: true,
        clearingNGN: true,
      },
      _count: true,
    })

    await db.container.update({
      where: { id: containerId },
      data: {
        totalLineItems: totals._count,
        totalCartons: totals._sum.expectedCartons || 0,
        totalCBM: totals._sum.cbm || 0,
        totalFreightUSD: totals._sum.freightUSD || 0,
        totalClearingNGN: totals._sum.clearingNGN || 0,
      },
    })

    revalidatePath(`/dashboard/containers/${containerId}`)

    return {
      success: true,
      data: {
        created: created.length,
        errors: errors.length,
        items: created,
        errorDetails: errors,
      },
    }
  } catch (error) {
    console.error('Create line items error:', error)
    return { error: 'Failed to create line items' }
  }
}

// ============================================
// START OFFLOADING
// ============================================

// export async function startOffloading(containerId: string) {
//   try {
//     const session = await requireAuth()

//     if (!hasPermission(session.user.role, 'containers:offload')) {
//       return { error: 'Permission denied' }
//     }

//     const container = await db.container.findUnique({
//       where: { id: containerId },
//       include: { lineItems: true },
//     })

//     if (!container) {
//       return { error: 'Container not found' }
//     }

//     if (container.status !== ContainerStatus.ARRIVED && container.status !== ContainerStatus.IN_TRANSIT) {
//       return { error: 'Container must be in ARRIVED or IN_TRANSIT status to start offloading' }
//     }

//     if (container.lineItems.length === 0) {
//       return { error: 'Cannot start offloading without line items. Please upload manifest first.' }
//     }

//     // Update container status
//     const updated = await db.container.update({
//       where: { id: containerId },
//       data: {
//         status: ContainerStatus.OFFLOADING,
//         offloadingStart: new Date(),
//         inWarderId: session.user.userId,
//       },
//     })

//     // Create audit log
//     await db.auditLog.create({
//       data: {
//         userId: session.user.userId,
//         action: 'UPDATE',
//         entityType: 'Container',
//         entityId: containerId,
//         newData: { action: 'START_OFFLOADING', status: ContainerStatus.OFFLOADING },
//       },
//     })

//     revalidatePath(`/dashboard/containers/${containerId}`)

//     return { success: true, data: updated }
//   } catch (error) {
//     console.error('Start offloading error:', error)
//     return { error: 'Failed to start offloading' }
//   }
// }

// ============================================
// UPDATE LINE ITEM (During Offloading)
// ============================================

export async function startOffloading(containerId: string) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'containers:offload')) {
      return { error: 'Permission denied' }
    }

    const container = await db.container.findUnique({
      where: { id: containerId },
      include: { lineItems: true },
    })

    if (!container) {
      return { error: 'Container not found' }
    }

    // Allow starting from ARRIVED, IN_TRANSIT, or PENDING
    const allowedStatuses: ContainerStatus[] = [ContainerStatus.ARRIVED, ContainerStatus.IN_TRANSIT, ContainerStatus.PENDING]
    if (!allowedStatuses.includes(container.status)) {
      return { error: 'Container must be in ARRIVED, IN_TRANSIT, or PENDING status to start offloading' }
    }

    if (container.lineItems.length === 0) {
      return { error: 'Cannot start offloading without line items. Please upload manifest first.' }
    }

    // Update container status
    const updated = await db.container.update({
      where: { id: containerId },
      data: {
        status: ContainerStatus.OFFLOADING,
        offloadingStart: container.offloadingStart || new Date(),
        inWarderId: session.user.userId,
      },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'UPDATE',
        entityType: 'Container',
        entityId: containerId,
        newData: { action: 'START_OFFLOADING', status: ContainerStatus.OFFLOADING },
      },
    })

    revalidatePath(`/dashboard/containers/${containerId}`)

    return { success: true, data: updated }
  } catch (error) {
    console.error('Start offloading error:', error)
    return { error: 'Failed to start offloading' }
  }
}

// export async function updateLineItem(data: z.infer<typeof updateLineItemSchema>) {
//   try {
//     const session = await requireAuth()

//     if (!hasPermission(session.user.role, 'containers:offload')) {
//       return { error: 'Permission denied' }
//     }

//     const validated = updateLineItemSchema.parse(data)

//     const lineItem = await db.containerLineItem.findUnique({
//       where: { id: validated.lineItemId },
//       include: { container: true },
//     })

//     if (!lineItem) {
//       return { error: 'Line item not found' }
//     }

//     if (lineItem.container.status !== ContainerStatus.OFFLOADING) {
//       return { error: 'Container must be in offloading status to update line items' }
//     }

//     // Prepare update data
//     const updateData: any = {}

//     if (validated.actualCartons !== undefined) {
//       updateData.actualCartons = validated.actualCartons
      
//       // Auto-detect discrepancy
//       if (validated.actualCartons !== lineItem.expectedCartons) {
//         updateData.hasDiscrepancy = true
//       }
//     }

//     if (validated.hasDiscrepancy !== undefined) {
//       updateData.hasDiscrepancy = validated.hasDiscrepancy
//     }

//     if (validated.discrepancyType) {
//       updateData.discrepancyType = validated.discrepancyType
//     }

//     if (validated.discrepancyNotes) {
//       updateData.discrepancyNotes = validated.discrepancyNotes
//     }

//     if (validated.assignedLocationId) {
//       updateData.assignedLocationId = validated.assignedLocationId
//       updateData.assignedAt = new Date()
//       updateData.status = LineItemStatus.ASSIGNED
//     }

//     // Update line item
//     const updated = await db.containerLineItem.update({
//       where: { id: validated.lineItemId },
//       data: updateData,
//     })

//     revalidatePath(`/dashboard/containers/${lineItem.containerId}`)
//     revalidatePath(`/dashboard/containers/${lineItem.containerId}/offload`)

//     return { success: true, data: updated }
//   } catch (error) {
//     if (error instanceof z.ZodError) {
//       return { error: 'Invalid input', details: error.errors }
//     }
//     console.error('Update line item error:', error)
//     return { error: 'Failed to update line item' }
//   }
// }




// ============================================
// UPDATE LINE ITEM (UPDATED - Remove strict status check)
// ============================================

export async function updateLineItem(data: z.infer<typeof updateLineItemSchema>) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'containers:offload')) {
      return { error: 'Permission denied' }
    }

    const validated = updateLineItemSchema.parse(data)

    const lineItem = await db.containerLineItem.findUnique({
      where: { id: validated.lineItemId },
      include: { container: true },
    })

    if (!lineItem) {
      return { error: 'Line item not found' }
    }

    // Allow updates when status is OFFLOADING (removed strict check)
    // In-warder can update during offloading process

    // Prepare update data
    const updateData: any = {}

    if (validated.actualCartons !== undefined) {
      updateData.actualCartons = validated.actualCartons

      // Auto-detect discrepancy
      if (validated.actualCartons !== lineItem.expectedCartons) {
        updateData.hasDiscrepancy = true
      }
    }

    if (validated.hasDiscrepancy !== undefined) {
      updateData.hasDiscrepancy = validated.hasDiscrepancy
    }

    if (validated.discrepancyType) {
      updateData.discrepancyType = validated.discrepancyType
    }

    if (validated.discrepancyNotes) {
      updateData.discrepancyNotes = validated.discrepancyNotes
    }

    if (validated.assignedLocationId) {
      updateData.assignedLocationId = validated.assignedLocationId
      updateData.assignedAt = new Date()
      updateData.status = LineItemStatus.ASSIGNED
    }

    // Update line item
    const updated = await db.containerLineItem.update({
      where: { id: validated.lineItemId },
      data: updateData,
    })

    revalidatePath(`/dashboard/containers/${lineItem.containerId}`)
    revalidatePath(`/dashboard/containers/${lineItem.containerId}/offload`)

    return { success: true, data: updated }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input', details: error.issues }
    }
    console.error('Update line item error:', error)
    return { error: 'Failed to update line item' }
  }
}



// ============================================
// GET LOCATIONS FOR BRANCH (NEW)
// ============================================

export async function getLocationsForBranch(branchCode: string) {
  try {
    const locations = await db.warehouseLocation.findMany({
      where: {
        branch: {
          code: branchCode,
        },
        isActive: true,
      },
      include: {
        branch: true,
      },
      orderBy: {
        code: 'asc',
      },
    })

    return locations
  } catch (error) {
    console.error('Get locations error:', error)
    throw error
  }
}

// ============================================
// GET ALL LOCATIONS (NEW)
// ============================================

export async function getAllLocations() {
  try {
    const locations = await db.warehouseLocation.findMany({
      where: { isActive: true },
      include: { branch: true },
      orderBy: [
        { branch: { code: 'asc' } },
        { code: 'asc' },
      ],
    })

    return locations
  } catch (error) {
    console.error('Get all locations error:', error)
    throw error
  }
}



// ============================================
// COMPLETE OFFLOADING
// ============================================

export async function completeOffloading(containerId: string) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'containers:offload')) {
      return { error: 'Permission denied' }
    }

    const container = await db.container.findUnique({
      where: { id: containerId },
      include: { lineItems: true },
    })

    if (!container) {
      return { error: 'Container not found' }
    }

    if (container.status !== ContainerStatus.OFFLOADING) {
      return { error: 'Container must be in offloading status' }
    }

    // Check if all items are processed (assigned)
    const unprocessedItems = container.lineItems.filter(
      (item) => item.status === LineItemStatus.PENDING || item.status === LineItemStatus.OFFLOADING
    )

    if (unprocessedItems.length > 0) {
      return { 
        error: `${unprocessedItems.length} items not yet assigned. Please assign all items before completing.`,
        unprocessedCount: unprocessedItems.length,
      }
    }

    // Update container status
    await db.container.update({
      where: { id: containerId },
      data: {
        status: ContainerStatus.COMPLETED,
        offloadingEnd: new Date(),
      },
    })

    // Create inventory records for all assigned items
    for (const lineItem of container.lineItems) {
      if (lineItem.assignedLocationId && lineItem.status === LineItemStatus.ASSIGNED) {
        // Get location details
        const location = await db.warehouseLocation.findUnique({
          where: { id: lineItem.assignedLocationId },
        })

        if (location) {
          // Create inventory record
          await db.inventory.create({
            data: {
              lineItemId: lineItem.id,
              branchId: location.branchId,
              locationId: lineItem.assignedLocationId,
              quantity: lineItem.actualCartons || lineItem.expectedCartons,
              status: 'IN_STOCK',
              receivedAt: new Date(),
            },
          })

          // Update line item status
          await db.containerLineItem.update({
            where: { id: lineItem.id },
            data: { status: LineItemStatus.STORED },
          })
        }
      }
    }

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'UPDATE',
        entityType: 'Container',
        entityId: containerId,
        newData: { action: 'COMPLETE_OFFLOADING', status: ContainerStatus.COMPLETED },
      },
    })

    revalidatePath(`/dashboard/containers/${containerId}`)
    revalidatePath('/dashboard/containers')
    revalidatePath('/dashboard/inventory')

    return { success: true }
  } catch (error) {
    console.error('Complete offloading error:', error)
    return { error: 'Failed to complete offloading' }
  }
}

// ============================================
// GET CONTAINERS
// ============================================

export async function getContainers(filters?: {
  status?: ContainerStatus
  search?: string
}) {
  try {
    const session = await requireAuth()

    const where: any = {}

    if (filters?.status) {
      where.status = filters.status
    }

    if (filters?.search) {
      where.containerNumber = {
        contains: filters.search,
        mode: 'insensitive',
      }
    }

    const containers = await db.container.findMany({
      where,
      include: {
        inWarder: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            lineItems: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return containers
  } catch (error) {
    console.error('Get containers error:', error)
    throw error
  }
}

// ============================================
// GET SINGLE CONTAINER
// ============================================

export async function getContainer(containerId: string) {
  try {
    const session = await requireAuth()

    const container = await db.container.findUnique({
      where: { id: containerId },
      include: {
        inWarder: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        lineItems: {
          include: {
            customer: true,
            assignedLocation: {
              include: {
                branch: true,
              },
            },
          },
          orderBy: { itemNumber: 'asc' },
        },
      },
    })

    return container
  } catch (error) {
    console.error('Get container error:', error)
    throw error
  }
}

// ============================================
// UPDATE CONTAINER STATUS
// ============================================

export async function updateContainerStatus(
  containerId: string,
  status: ContainerStatus
) {
  try {
    const session = await requireAuth()

    if (!hasPermission(session.user.role, 'containers:update:branch')) {
      return { error: 'Permission denied' }
    }

    const updated = await db.container.update({
      where: { id: containerId },
      data: { status },
    })

    await db.auditLog.create({
      data: {
        userId: session.user.userId,
        action: 'UPDATE',
        entityType: 'Container',
        entityId: containerId,
        newData: { status },
      },
    })

    revalidatePath(`/dashboard/containers/${containerId}`)
    revalidatePath('/dashboard/containers')

    return { success: true, data: updated }
  } catch (error) {
    console.error('Update container status error:', error)
    return { error: 'Failed to update status' }
  }
}