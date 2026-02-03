// import * as XLSX from 'xlsx'
// import { db } from '@/lib/db'

// interface ManifestRow {
//   'ITEM NO': number | string
//   'CUSTOMER NAME': string
//   'BRANCHES': string
//   'CTNS': number | string
//   'ITEMS': string
//   'CBM': number | string
//   'FREIGHT (USD)': number | string
//   'CLEARING (NAIRA)': number | string
//   'TEL': string
//   'REMARKS'?: string
// }

// interface ParsedLineItem {
//   itemNumber: number
//   customerId: string
//   customerName: string
//   customerPhone: string
//   destinationBranch: string
//   itemDescription: string
//   expectedCartons: number
//   cbm: number
//   freightUSD: number
//   clearingNGN: number
//   remarks: string
//   requiresForklift: boolean
//   isHeavyGoods: boolean
//   assignedLocationId: string
// }

// interface ParseResult {
//   success: boolean
//   lineItems: ParsedLineItem[]
//   errors: Array<{ row: number; error: string }>
//   summary: {
//     totalRows: number
//     successfulRows: number
//     failedRows: number
//     newCustomersCreated: number
//     branchDistribution: Record<string, number>
//   }
// }

// /**
//  * Parse Excel manifest file and create line items with auto-created customers
//  */
// export async function parseManifestExcel(
//   fileBuffer: Buffer,
//   containerId: string
// ): Promise<ParseResult> {  

//   const result: ParseResult = {
//     success: false,
//     lineItems: [],
//     errors: [],
//     summary: {
//       totalRows: 0,
//       successfulRows: 0,
//       failedRows: 0,
//       newCustomersCreated: 0,
//       branchDistribution: {},
//     },
//   }

//   try {
//     // Read Excel file

//     console.log('Starting to parse Excel file...')
//     console.log('Buffer length:', fileBuffer.length)

//     const workbook = XLSX.read(fileBuffer, { 
//       type: 'buffer',
//       cellDates: true,
//       cellNF: false,
//     })
//     console.log('Workbook loaded, sheets:', workbook.SheetNames)
//     const sheetName = workbook.SheetNames[0]

//     if (!sheetName) {
//       result.errors.push({
//         row: 0,
//         error: 'No sheets found in Excel file',
//       })
//       return result
//     }

//     const worksheet = workbook.Sheets[sheetName]


//     // Skip first row (container number) and use row 2 as headers
//     // Get the range of the worksheet
//     const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1')

//     // Convert to JSON
//     const rows: ManifestRow[] = XLSX.utils.sheet_to_json(worksheet, {
//       defval: '',
//       raw: false,
//       range: 1, // Start from second row (index 1)
//     })

//     console.log('Total rows parsed:', rows.length)
//     console.log('First row:', rows[0])

//     if (rows.length === 0) {
//       result.errors.push({
//         row: 0,
//         error: 'No data found in Excel file',
//       })
//       return result
//     }


//     result.summary.totalRows = rows.length

//     // Process each row
//     for (let i = 0; i < rows.length; i++) {
//       const row = rows[i]
//       const rowNumber = i + 2 // Excel row number (accounting for header)

//       try {
//         // Validate required fields
//         if (!row['CUSTOMER NAME'] || !row['TEL'] || !row['BRANCHES']) {
//           result.errors.push({
//             row: rowNumber,
//             error: 'Missing required fields (CUSTOMER NAME, TEL, or BRANCHES)',
//           })
//           result.summary.failedRows++
//           continue
//         }

//         // Clean and normalize data
//         const customerName = row['CUSTOMER NAME'].trim()
//         const customerPhone = row['TEL'].toString().trim()
//         const destinationBranch = row['BRANCHES'].toString().trim().toUpperCase()
//         const itemDescription = row['ITEMS'] || 'No description'
//         const expectedCartons = parseInt(row['CTNS']?.toString() || '0')
//         const cbm = parseFloat(row['CBM']?.toString() || '0')
//         const freightUSD = parseFloat(row['FREIGHT (USD)']?.toString() || '0')
//         const clearingNGN = parseFloat(row['CLEARING (NAIRA)']?.toString() || '0')
//         const remarks = row['REMARKS'] || ''

//         // Validate branch exists
//         const validBranches = ['PH', 'ABUJA', 'KANO', 'ABA', 'LAGOS']
//         if (!validBranches.includes(destinationBranch)) {
//           result.errors.push({
//             row: rowNumber,
//             error: `Invalid branch: ${destinationBranch}. Must be one of: ${validBranches.join(', ')}`,
//           })
//           result.summary.failedRows++
//           continue
//         }

//         // STEP 1: Find or Create Customer
//         let customer = await db.customer.findUnique({
//           where: { phone: customerPhone },
//         })

//         if (!customer) {
//           // Auto-create customer
//           customer = await db.customer.create({
//             data: {
//               name: customerName,
//               phone: customerPhone,
//               preferredBranch: destinationBranch,
//               isActive: true,
//             },
//           })
//           result.summary.newCustomersCreated++
//         }

//         // STEP 2: Find Location (auto-assign based on destination branch)
//         const location = await db.warehouseLocation.findFirst({
//           where: {
//             code: destinationBranch, // Direct mapping: ABUJA branch → ABUJA location
//             isActive: true,
//           },
//         })

//         if (!location) {
//           result.errors.push({
//             row: rowNumber,
//             error: `No warehouse location found for branch: ${destinationBranch}`,
//           })
//           result.summary.failedRows++
//           continue
//         }

//         // STEP 3: Create parsed line item
//         const parsedItem: ParsedLineItem = {
//           itemNumber: parseInt(row['ITEM NO']?.toString() || (i + 1).toString()),
//           customerId: customer.id,
//           customerName: customer.name,
//           customerPhone: customer.phone,
//           destinationBranch,
//           itemDescription,
//           expectedCartons,
//           cbm,
//           freightUSD,
//           clearingNGN,
//           remarks,
//           requiresForklift: remarks.toUpperCase().includes('FORKLIFT'),
//           isHeavyGoods: remarks.toUpperCase().includes('HEAVY'),
//           assignedLocationId: location.id,
//         }

//         result.lineItems.push(parsedItem)
//         result.summary.successfulRows++

//         // Track branch distribution
//         result.summary.branchDistribution[destinationBranch] =
//           (result.summary.branchDistribution[destinationBranch] || 0) + 1
//       } catch (error) {
//         result.errors.push({
//           row: rowNumber,
//           error: error instanceof Error ? error.message : 'Unknown error',
//         })
//         result.summary.failedRows++
//       }
//     }

//     result.success = result.lineItems.length > 0
//     return result
//   } catch (error) {
//     console.error('Excel parsing error:', error)
//     result.errors.push({
//       row: 0,
//       error: `Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`,
//     })
//     return result
//   }
// }

// /**
//  * Create line items in database from parsed manifest
//  */
// export async function createLineItemsFromManifest(
//   containerId: string,
//   parsedItems: ParsedLineItem[]
// ) {
//   const createdItems = []
//   const errors = []

//   for (const item of parsedItems) {
//     try {
//       const lineItem = await db.containerLineItem.create({
//         data: {
//           containerId,
//           itemNumber: item.itemNumber,
//           customerId: item.customerId,
//           destinationBranch: item.destinationBranch,
//           itemDescription: item.itemDescription,
//           expectedCartons: item.expectedCartons,
//           cbm: item.cbm,
//           freightUSD: item.freightUSD,
//           clearingNGN: item.clearingNGN,
//           remarks: item.remarks,
//           requiresForklift: item.requiresForklift,
//           isHeavyGoods: item.isHeavyGoods,
//           assignedLocationId: item.assignedLocationId,
//           status: 'PENDING',
//         },
//         include: {
//           customer: true,
//           assignedLocation: true,
//         },
//       })

//       createdItems.push(lineItem)
//     } catch (error) {
//       errors.push({
//         itemNumber: item.itemNumber,
//         error: error instanceof Error ? error.message : 'Unknown error',
//       })
//     }
//   }

//   // Update container totals
//   if (createdItems.length > 0) {
//     const totals = createdItems.reduce(
//       (acc, item) => ({
//         totalCartons: acc.totalCartons + item.expectedCartons,
//         totalCBM: acc.totalCBM + item.cbm,
//         totalFreightUSD: acc.totalFreightUSD + item.freightUSD,
//         totalClearingNGN: acc.totalClearingNGN + item.clearingNGN,
//       }),
//       { totalCartons: 0, totalCBM: 0, totalFreightUSD: 0, totalClearingNGN: 0 }
//     )

//     await db.container.update({
//       where: { id: containerId },
//       data: {
//         totalLineItems: createdItems.length,
//         totalCartons: totals.totalCartons,
//         totalCBM: totals.totalCBM,
//         totalFreightUSD: totals.totalFreightUSD,
//         totalClearingNGN: totals.totalClearingNGN,
//       },
//     })
//   }

//   return {
//     success: createdItems.length > 0,
//     created: createdItems.length,
//     errors: errors.length,
//     items: createdItems,
//     errorDetails: errors,
//   }
// }



// ============================================
// FILE: src/lib/manifest-parser.ts
// ============================================

// import * as XLSX from 'xlsx'
// import { db } from '@/lib/db'

// interface ManifestRow {
//   'ITEM NO': number | string
//   'CUSTOMER NAME': string
//   'BRANCHES': string
//   'CTNS': number | string
//   'ITEMS': string
//   'CBM': number | string
//   'FREIGHT (USD)': number | string
//   'CLEARING (NAIRA)': number | string
//   'TEL': string
//   'REMARKS'?: string
// }

// interface ParsedLineItem {
//   itemNumber: number
//   customerId: string
//   customerName: string
//   customerPhone: string
//   destinationBranch: string
//   itemDescription: string
//   expectedCartons: number
//   cbm: number
//   freightUSD: number
//   clearingNGN: number
//   remarks: string
//   requiresForklift: boolean
//   isHeavyGoods: boolean
//   assignedLocationId: string
// }

// interface ParseResult {
//   success: boolean
//   lineItems: ParsedLineItem[]
//   errors: Array<{ row: number; error: string }>
//   summary: {
//     totalRows: number
//     successfulRows: number
//     failedRows: number
//     newCustomersCreated: number
//     branchDistribution: Record<string, number>
//   }
// }

// /**
//  * Parse Excel manifest file and create line items with auto-created customers
//  */
// export async function parseManifestExcel(
//   fileBuffer: Buffer,
//   containerId: string
// ): Promise<ParseResult> {
//   const result: ParseResult = {
//     success: false,
//     lineItems: [],
//     errors: [],
//     summary: {
//       totalRows: 0,
//       successfulRows: 0,
//       failedRows: 0,
//       newCustomersCreated: 0,
//       branchDistribution: {},
//     },
//   }

//   try {
//     // Read Excel file
//     console.log('Starting to parse Excel file...')
//     console.log('Buffer length:', fileBuffer.length)
    
//     const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
//     console.log('Workbook loaded, sheets:', workbook.SheetNames)
    
//     const sheetName = workbook.SheetNames[0]
//     const worksheet = workbook.Sheets[sheetName]

//     // Skip first row (container number) and use row 2 as headers
//     // Get the range of the worksheet
//     const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1')
    
//     // Start reading from row 2 (index 1) instead of row 1 (index 0)
//     const rows: ManifestRow[] = XLSX.utils.sheet_to_json(worksheet, {
//       defval: null,
//       raw: false,
//       range: 1, // Skip first row, start from row 2 (0-indexed, so 1 = row 2)
//     })

//     console.log('Total rows parsed:', rows.length)
//     if (rows.length > 0) {
//       console.log('First row:', rows[0])
//     }

//     result.summary.totalRows = rows.length

//     // Process each row
//     for (let i = 0; i < rows.length; i++) {
//       const row = rows[i]
//       const rowNumber = i + 2 // Excel row number (accounting for header)

//       try {
//         // Validate required fields - Handle column names with trailing spaces
//         const customerName = row['CUSTOMER NAME']?.toString().trim()
//         const customerPhone = row['TEL']?.toString().trim()
//         const destinationBranch = (row['BRANCHES '] || row['BRANCHES'])?.toString().trim().toUpperCase()
        
//         if (!customerName || !customerPhone || !destinationBranch) {
//           result.errors.push({
//             row: rowNumber,
//             error: 'Missing required fields (CUSTOMER NAME, TEL, or BRANCHES)',
//           })
//           result.summary.failedRows++
//           continue
//         }

//         // Clean and normalize data - Handle column names with trailing spaces
//         const itemDescription = (row['ITEMS'] || 'No description').toString().trim()
//         const expectedCartons = parseInt((row['CTNS'] || '0').toString())
//         const cbm = parseFloat((row['CBM'] || '0').toString())
//         const freightUSD = parseFloat((row['FREIGHT (USD)'] || '0').toString())
//         const clearingNGN = parseFloat((row['CLEARING (NARIA)'] || row['CLEARING (NAIRA)'] || '0').toString())
//         const remarks = (row['REMARKS '] || row['REMARKS'] || '').toString().trim()

//         // Validate branch exists
//         const validBranches = ['PH', 'ABUJA', 'KANO', 'ABA', 'LAGOS']
//         if (!validBranches.includes(destinationBranch)) {
//           result.errors.push({
//             row: rowNumber,
//             error: `Invalid branch: ${destinationBranch}. Must be one of: ${validBranches.join(', ')}`,
//           })
//           result.summary.failedRows++
//           continue
//         }

//         // STEP 1: Find or Create Customer
//         let customer = await db.customer.findUnique({
//           where: { phone: customerPhone },
//         })

//         if (!customer) {
//           // Auto-create customer
//           customer = await db.customer.create({
//             data: {
//               name: customerName,
//               phone: customerPhone,
//               preferredBranch: destinationBranch,
//               isActive: true,
//             },
//           })
//           result.summary.newCustomersCreated++
//         }

//         // STEP 2: Find Location (auto-assign based on destination branch)
//         const location = await db.warehouseLocation.findFirst({
//           where: {
//             code: destinationBranch, // Direct mapping: ABUJA branch → ABUJA location
//             isActive: true,
//           },
//         })

//         if (!location) {
//           result.errors.push({
//             row: rowNumber,
//             error: `No warehouse location found for branch: ${destinationBranch}`,
//           })
//           result.summary.failedRows++
//           continue
//         }

//         // STEP 3: Create parsed line item
//         const parsedItem: ParsedLineItem = {
//           itemNumber: parseInt(row['ITEM NO']?.toString() || (i + 1).toString()),
//           customerId: customer.id,
//           customerName: customer.name,
//           customerPhone: customer.phone,
//           destinationBranch,
//           itemDescription,
//           expectedCartons,
//           cbm,
//           freightUSD,
//           clearingNGN,
//           remarks,
//           requiresForklift: remarks.toUpperCase().includes('FORKLIFT'),
//           isHeavyGoods: remarks.toUpperCase().includes('HEAVY'),
//           assignedLocationId: location.id,
//         }

//         result.lineItems.push(parsedItem)
//         result.summary.successfulRows++

//         // Track branch distribution
//         result.summary.branchDistribution[destinationBranch] =
//           (result.summary.branchDistribution[destinationBranch] || 0) + 1
//       } catch (error) {
//         result.errors.push({
//           row: rowNumber,
//           error: error instanceof Error ? error.message : 'Unknown error',
//         })
//         result.summary.failedRows++
//       }
//     }

//     result.success = result.lineItems.length > 0
//     return result
//   } catch (error) {
//     result.errors.push({
//       row: 0,
//       error: `Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`,
//     })
//     return result
//   }
// }

// /**
//  * Create line items in database from parsed manifest
//  */
// export async function createLineItemsFromManifest(
//   containerId: string,
//   parsedItems: ParsedLineItem[]
// ) {
//   const createdItems = []
//   const errors = []

//   for (const item of parsedItems) {
//     try {
//       const lineItem = await db.containerLineItem.create({
//         data: {
//           containerId,
//           itemNumber: item.itemNumber,
//           customerId: item.customerId,
//           destinationBranch: item.destinationBranch,
//           itemDescription: item.itemDescription,
//           expectedCartons: item.expectedCartons,
//           cbm: item.cbm,
//           freightUSD: item.freightUSD,
//           clearingNGN: item.clearingNGN,
//           remarks: item.remarks,
//           requiresForklift: item.requiresForklift,
//           isHeavyGoods: item.isHeavyGoods,
//           assignedLocationId: item.assignedLocationId,
//           status: 'PENDING',
//         },
//         include: {
//           customer: true,
//           assignedLocation: true,
//         },
//       })

//       createdItems.push(lineItem)
//     } catch (error) {
//       errors.push({
//         itemNumber: item.itemNumber,
//         error: error instanceof Error ? error.message : 'Unknown error',
//       })
//     }
//   }

//   // Update container totals
//   if (createdItems.length > 0) {
//     const totals = createdItems.reduce(
//       (acc, item) => ({
//         totalCartons: acc.totalCartons + item.expectedCartons,
//         totalCBM: acc.totalCBM + item.cbm,
//         totalFreightUSD: acc.totalFreightUSD + item.freightUSD,
//         totalClearingNGN: acc.totalClearingNGN + item.clearingNGN,
//       }),
//       { totalCartons: 0, totalCBM: 0, totalFreightUSD: 0, totalClearingNGN: 0 }
//     )

//     await db.container.update({
//       where: { id: containerId },
//       data: {
//         totalLineItems: createdItems.length,
//         totalCartons: totals.totalCartons,
//         totalCBM: totals.totalCBM,
//         totalFreightUSD: totals.totalFreightUSD,
//         totalClearingNGN: totals.totalClearingNGN,
//       },
//     })
//   }

//   return {
//     success: createdItems.length > 0,
//     created: createdItems.length,
//     errors: errors.length,
//     items: createdItems,
//     errorDetails: errors,
//   }
// }




import * as XLSX from 'xlsx'
import { db } from '@/lib/db'

interface ManifestRow {
  'ITEM NO': number | string
  'CUSTOMER NAME': string
  'BRANCHES': string
  'BRANCHES '?: string
  'CTNS': number | string
  'ITEMS': string
  'CBM': number | string
  'FREIGHT (USD)': number | string
  'CLEARING (NAIRA)': number | string
  'TEL': string
  'REMARKS'?: string
  'REMARKS '?: string
}

interface ParsedLineItem {
  itemNumber: number
  customerId: string
  customerName: string
  customerPhone: string
  destinationBranch: string
  itemDescription: string
  expectedCartons: number
  cbm: number
  freightUSD: number
  clearingNGN: number
  remarks: string
  requiresForklift: boolean
  isHeavyGoods: boolean
  assignedLocationId: string
}

interface ParseResult {
  success: boolean
  lineItems: ParsedLineItem[]
  errors: Array<{ row: number; error: string }>
  summary: {
    totalRows: number
    successfulRows: number
    failedRows: number
    newCustomersCreated: number
    branchDistribution: Record<string, number>
  }
}

/**
 * Parse Excel manifest file and create line items with auto-created customers
 */
export async function parseManifestExcel(
  fileBuffer: Buffer,
  containerId: string
): Promise<ParseResult> {
  const result: ParseResult = {
    success: false,
    lineItems: [],
    errors: [],
    summary: {
      totalRows: 0,
      successfulRows: 0,
      failedRows: 0,
      newCustomersCreated: 0,
      branchDistribution: {},
    },
  }

  try {
    // Read Excel file
    console.log('Starting to parse Excel file...')
    console.log('Buffer length:', fileBuffer.length)
    
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
    console.log('Workbook loaded, sheets:', workbook.SheetNames)
    
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]

    // Skip first row (container number) and use row 2 as headers
    // Get the range of the worksheet
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1')
    
    // Start reading from row 2 (index 1) instead of row 1 (index 0)
    const rows: ManifestRow[] = XLSX.utils.sheet_to_json(worksheet, {
      defval: null,
      raw: false,
      range: 1, // Skip first row, start from row 2 (0-indexed, so 1 = row 2)
    })

    console.log('Total rows parsed:', rows.length)
    if (rows.length > 0) {
      console.log('First row:', rows[0])
    }

    result.summary.totalRows = rows.length

    // Process each row
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const rowNumber = i + 2 // Excel row number (accounting for header)

      try {
        // Extract and validate required fields - Handle various Excel column formats
        const customerName = row['CUSTOMER NAME']?.toString().trim()
        const customerPhone = (row['TEL'] || '')?.toString().trim()
        // Only use the exact column name from the interface
        const destinationBranch = (row['BRANCHES '] || row['BRANCHES'])?.toString().trim().toUpperCase()

        
        // Log the row for debugging
        console.log(`Processing row ${rowNumber}:`, {
          itemNo: row['ITEM NO'],
          customerName,
          customerPhone,
          destinationBranch,
          rawRow: row, // Log the full row to see actual column names
        })
        
        // Check if required fields exist and are not empty after trimming
        if (!customerName || !customerPhone || !destinationBranch) {
          console.log(`Row ${rowNumber} skipped: missing required fields`)
          result.errors.push({
            row: rowNumber,
            error: `Missing required fields - Name: ${!!customerName}, Phone: ${!!customerPhone}, Branch: ${!!destinationBranch}`,
          })
          result.summary.failedRows++
          continue
        }

        // Clean and normalize data - Use exact column names from interface
        const itemNumber = parseInt((row['ITEM NO'] || i + 1).toString())
        const itemDescription = (row['ITEMS'] || 'No description').toString().trim()
        const expectedCartonsStr = (row['CTNS'] || '0').toString().trim()
        const cbmStr = (row['CBM'] || '0').toString().trim()
        const freightUSDStr = (row['FREIGHT (USD)'] || '0').toString().trim()
        // Only use the exact column name from the interface
        const clearingNGNStr = (row['CLEARING (NAIRA)'] || '0').toString().trim()
        const remarks = (row['REMARKS '] || row['REMARKS'] || '').toString().trim()
        
        // Parse numbers with better error handling
        const expectedCartons = parseInt(expectedCartonsStr) || 0
        const cbm = parseFloat(cbmStr) || 0
        const freightUSD = parseFloat(freightUSDStr) || 0
        const clearingNGN = parseFloat(clearingNGNStr) || 0

        // Validate branch exists
        const validBranches = ['PH', 'ABUJA', 'KANO', 'ABA', 'LAGOS']
        if (!validBranches.includes(destinationBranch)) {
          console.log(`Row ${rowNumber} skipped: invalid branch ${destinationBranch}`)
          result.errors.push({
            row: rowNumber,
            error: `Invalid branch: ${destinationBranch}. Must be one of: ${validBranches.join(', ')}`,
          })
          result.summary.failedRows++
          continue
        }

        // STEP 1: Find or Create Customer
        let customer = await db.customer.findUnique({
          where: { phone: customerPhone },
        })

        if (!customer) {
          // Auto-create customer
          customer = await db.customer.create({
            data: {
              name: customerName,
              phone: customerPhone,
              preferredBranch: destinationBranch,
              isActive: true,
            },
          })
          result.summary.newCustomersCreated++
        }

        // STEP 2: Find Location (auto-assign based on destination branch)
        const location = await db.warehouseLocation.findFirst({
          where: {
            code: destinationBranch, // Direct mapping: ABUJA branch → ABUJA location
            isActive: true,
          },
        })

        if (!location) {
          result.errors.push({
            row: rowNumber,
            error: `No warehouse location found for branch: ${destinationBranch}`,
          })
          result.summary.failedRows++
          continue
        }

        // STEP 3: Create parsed line item
        const parsedItem: ParsedLineItem = {
          itemNumber,
          customerId: customer.id,
          customerName: customer.name,
          customerPhone: customer.phone,
          destinationBranch,
          itemDescription,
          expectedCartons,
          cbm,
          freightUSD,
          clearingNGN,
          remarks,
          requiresForklift: remarks.toUpperCase().includes('FORKLIFT'),
          isHeavyGoods: remarks.toUpperCase().includes('HEAVY'),
          assignedLocationId: location.id,
        }
        
        console.log(`Row ${rowNumber} successfully parsed:`, {
          itemNumber: parsedItem.itemNumber,
          customer: parsedItem.customerName,
          branch: parsedItem.destinationBranch,
        })

        result.lineItems.push(parsedItem)
        result.summary.successfulRows++

        // Track branch distribution
        result.summary.branchDistribution[destinationBranch] =
          (result.summary.branchDistribution[destinationBranch] || 0) + 1
      } catch (error) {
        result.errors.push({
          row: rowNumber,
          error: error instanceof Error ? error.message : 'Unknown error',
        })
        result.summary.failedRows++
      }
    }

    result.success = result.lineItems.length > 0
    return result
  } catch (error) {
    result.errors.push({
      row: 0,
      error: `Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`,
    })
    return result
  }
}

/**
 * Create line items in database from parsed manifest
 */
export async function createLineItemsFromManifest(
  containerId: string,
  parsedItems: ParsedLineItem[]
) {
  const createdItems = []
  const errors = []

  for (const item of parsedItems) {
    try {
      const lineItem = await db.containerLineItem.create({
        data: {
          containerId,
          itemNumber: item.itemNumber,
          customerId: item.customerId,
          destinationBranch: item.destinationBranch,
          itemDescription: item.itemDescription,
          expectedCartons: item.expectedCartons,
          cbm: item.cbm,
          freightUSD: item.freightUSD,
          clearingNGN: item.clearingNGN,
          remarks: item.remarks,
          requiresForklift: item.requiresForklift,
          isHeavyGoods: item.isHeavyGoods,
          assignedLocationId: item.assignedLocationId,
          status: 'PENDING',
        },
        include: {
          customer: true,
          assignedLocation: true,
        },
      })

      createdItems.push(lineItem)
    } catch (error) {
      errors.push({
        itemNumber: item.itemNumber,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  // Update container totals
  if (createdItems.length > 0) {
    const totals = createdItems.reduce(
      (acc, item) => ({
        totalCartons: acc.totalCartons + item.expectedCartons,
        totalCBM: acc.totalCBM + item.cbm,
        totalFreightUSD: acc.totalFreightUSD + item.freightUSD,
        totalClearingNGN: acc.totalClearingNGN + item.clearingNGN,
      }),
      { totalCartons: 0, totalCBM: 0, totalFreightUSD: 0, totalClearingNGN: 0 }
    )

    await db.container.update({
      where: { id: containerId },
      data: {
        totalLineItems: createdItems.length,
        totalCartons: totals.totalCartons,
        totalCBM: totals.totalCBM,
        totalFreightUSD: totals.totalFreightUSD,
        totalClearingNGN: totals.totalClearingNGN,
      },
    })
  }

  return {
    success: createdItems.length > 0,
    created: createdItems.length,
    errors: errors.length,
    items: createdItems,
    errorDetails: errors,
  }
}