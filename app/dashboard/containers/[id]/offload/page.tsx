// // ============================================
// // FILE: src/app/dashboard/containers/[id]/offload/page.tsx (UPDATED)
// // ============================================

// 'use client'

// import { useState, useEffect } from 'react'
// import { useRouter, useParams } from 'next/navigation'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Label } from '@/components/ui/label'
// import { Textarea } from '@/components/ui/textarea'
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select'
// import { Badge } from '@/components/ui/badge'
// import { Alert, AlertDescription } from '@/components/ui/alert'
// import { Progress } from '@/components/ui/progress'
// import {
//   CheckCircle2,
//   AlertTriangle,
//   ChevronLeft,
//   ChevronRight,
//   Flag,
//   Save,
//   ArrowLeft,
// } from 'lucide-react'
// import { 
//   getContainer, 
//   updateLineItem, 
//   completeOffloading,
//   getAllLocations 
// } from '@/features/containers/actions'
// import Link from 'next/link'

// export default function OffloadingPage() {
//   const router = useRouter()
//   const params = useParams<{ id: string }>()
//   const [container, setContainer] = useState<any>(null)
//   const [locations, setLocations] = useState<any[]>([])
//   const [currentIndex, setCurrentIndex] = useState(0)
//   const [isLoading, setIsLoading] = useState(true)
//   const [isSaving, setIsSaving] = useState(false)
//   const [error, setError] = useState('')
//   const [success, setSuccess] = useState('')

//   // Form state for current item
//   const [actualCartons, setActualCartons] = useState('')
//   const [condition, setCondition] = useState<'good' | 'damaged' | 'missing'>('good')
//   const [discrepancyType, setDiscrepancyType] = useState('')
//   const [discrepancyNotes, setDiscrepancyNotes] = useState('')
//   const [assignedLocationId, setAssignedLocationId] = useState('')
//   const [notes, setNotes] = useState('')

//   // Load container data and locations
//   useEffect(() => {
//     loadData()
//   }, [params.id])

//   // Load current item data when index changes
//   useEffect(() => {
//     if (container && container.lineItems[currentIndex]) {
//       const item = container.lineItems[currentIndex]
//       setActualCartons(item.actualCartons?.toString() || item.expectedCartons.toString())
//       setCondition(item.hasDiscrepancy ? 'damaged' : 'good')
//       setDiscrepancyType(item.discrepancyType || '')
//       setDiscrepancyNotes(item.discrepancyNotes || '')
//       setAssignedLocationId(item.assignedLocationId || '')
//       setNotes(item.remarks || '')
//     }
//   }, [currentIndex, container])

//   const loadData = async () => {
//     try {
//       const [containerData, locationsData] = await Promise.all([
//         getContainer(params.id),
//         getAllLocations(),
//       ])
//       setContainer(containerData)
//       setLocations(locationsData)
//       setIsLoading(false)
//     } catch (err) {
//       setError('Failed to load container')
//       setIsLoading(false)
//     }
//   }

//   const handleSaveAndNext = async () => {
//     await handleSave()
//     handleNext()
//   }

//   const handleSave = async () => {
//     if (!container || !container.lineItems[currentIndex]) return

//     setIsSaving(true)
//     setError('')

//     const currentItem = container.lineItems[currentIndex]
//     const actualCount = parseInt(actualCartons)

//     if (isNaN(actualCount) || actualCount < 0) {
//       setError('Please enter a valid number of cartons')
//       setIsSaving(false)
//       return
//     }

//     if (!assignedLocationId) {
//       setError('Please assign a location')
//       setIsSaving(false)
//       return
//     }

//     const hasDiscrepancy = actualCount !== currentItem.expectedCartons || condition !== 'good'

//     try {
//       const result = await updateLineItem({
//         lineItemId: currentItem.id,
//         actualCartons: actualCount,
//         hasDiscrepancy,
//         discrepancyType: hasDiscrepancy ? (discrepancyType as any) : undefined,
//         discrepancyNotes: hasDiscrepancy ? discrepancyNotes : undefined,
//         assignedLocationId,
//       })

//       if (result.error) {
//         setError(result.error)
//         return
//       }

//       setSuccess('Saved successfully!')
//       setTimeout(() => setSuccess(''), 2000)

//       // Reload container to get updated data
//       await loadData()
//     } catch (err) {
//       setError('Failed to save')
//     } finally {
//       setIsSaving(false)
//     }
//   }

//   const handlePrevious = () => {
//     if (currentIndex > 0) {
//       setCurrentIndex(currentIndex - 1)
//       setError('')
//       setSuccess('')
//     }
//   }

//   const handleNext = () => {
//     if (currentIndex < container.lineItems.length - 1) {
//       setCurrentIndex(currentIndex + 1)
//       setError('')
//       setSuccess('')
//     }
//   }

//   const handleComplete = async () => {
//     const unassigned = container.lineItems.filter(
//       (item: any) => !item.assignedLocationId
//     )

//     if (unassigned.length > 0) {
//       setError(`${unassigned.length} items not yet assigned. Please assign all items.`)
//       return
//     }

//     setIsSaving(true)
//     try {
//       const result = await completeOffloading(params.id)
//       if (result.error) {
//         setError(result.error)
//         return
//       }

//       router.push(`/dashboard/containers/${params.id}`)
//     } catch (err) {
//       setError('Failed to complete offloading')
//     } finally {
//       setIsSaving(false)
//     }
//   }

//   if (isLoading) {
//     return <div className="flex items-center justify-center h-64">Loading...</div>
//   }

//   if (!container) {
//     return <div>Container not found</div>
//   }

//   const currentItem = container.lineItems[currentIndex]
//   const progress = ((currentIndex + 1) / container.lineItems.length) * 100
//   const completedItems = container.lineItems.filter((item: any) => item.assignedLocationId).length

//   // Filter locations for current item's destination branch
//   const availableLocations = locations.filter(
//     (loc) => loc.branch.code === currentItem.destinationBranch
//   )

//   return (
//     <div className="space-y-6 max-w-4xl mx-auto">
//       {/* Header */}
//       <div>
//         <Link href={`/dashboard/containers/${container.id}`}>
//           <Button variant="ghost" size="sm" className="mb-4">
//             <ArrowLeft className="mr-2 h-4 w-4" />
//             Back to Container
//           </Button>
//         </Link>
//         <div className="flex items-center justify-between">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
//               Offloading {container.containerNumber}
//             </h1>
//             <p className="text-gray-600 dark:text-gray-400 mt-1">
//               Item {currentIndex + 1} of {container.lineItems.length}
//             </p>
//           </div>
//           <Badge className="text-lg px-4 py-2">
//             {completedItems}/{container.lineItems.length} Assigned
//           </Badge>
//         </div>
//       </div>

//       {/* Progress Bar */}
//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
//         <div className="flex items-center justify-between mb-2">
//           <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
//             Progress
//           </span>
//           <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
//             {Math.round(progress)}%
//           </span>
//         </div>
//         <Progress value={progress} className="h-2" />
//       </div>

//       {/* Alerts */}
//       {error && (
//         <Alert variant="destructive">
//           <AlertTriangle className="h-4 w-4" />
//           <AlertDescription>{error}</AlertDescription>
//         </Alert>
//       )}

//       {success && (
//         <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
//           <CheckCircle2 className="h-4 w-4 text-green-600" />
//           <AlertDescription className="text-green-600">{success}</AlertDescription>
//         </Alert>
//       )}

//       {/* Current Item Card */}
//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
//         <div className="mb-6">
//           <div className="flex items-start justify-between mb-4">
//             <div>
//               <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//                 Item #{currentItem.itemNumber}
//               </h2>
//               <p className="text-gray-600 dark:text-gray-400 mt-1">
//                 {currentItem.itemDescription}
//               </p>
//             </div>
//             {currentItem.requiresForklift && (
//               <Badge className="bg-orange-100 text-orange-800">FORKLIFT</Badge>
//             )}
//           </div>

//           {/* Customer Info */}
//           <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
//             <div>
//               <p className="text-sm text-gray-600 dark:text-gray-400">Customer</p>
//               <p className="font-medium text-gray-900 dark:text-white">
//                 {currentItem.customer.name}
//               </p>
//               <p className="text-sm text-gray-500">{currentItem.customer.phone}</p>
//             </div>
//             <div>
//               <p className="text-sm text-gray-600 dark:text-gray-400">Destination</p>
//               <p className="font-medium text-gray-900 dark:text-white">
//                 <Badge variant="outline">{currentItem.destinationBranch}</Badge>
//               </p>
//             </div>
//             <div>
//               <p className="text-sm text-gray-600 dark:text-gray-400">Expected Cartons</p>
//               <p className="text-2xl font-bold text-gray-900 dark:text-white">
//                 {currentItem.expectedCartons}
//               </p>
//             </div>
//             <div>
//               <p className="text-sm text-gray-600 dark:text-gray-400">CBM</p>
//               <p className="text-2xl font-bold text-gray-900 dark:text-white">
//                 {currentItem.cbm}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Form */}
//         <form className="space-y-6">
//           {/* Actual Count */}
//           <div className="space-y-2">
//             <Label htmlFor="actualCartons">
//               Actual Cartons Received <span className="text-red-500">*</span>
//             </Label>
//             <Input
//               id="actualCartons"
//               type="number"
//               min="0"
//               value={actualCartons}
//               onChange={(e) => {
//                 setActualCartons(e.target.value)
//                 const count = parseInt(e.target.value)
//                 if (count !== currentItem.expectedCartons) {
//                   setCondition('damaged')
//                   if (!discrepancyType) setDiscrepancyType('MISMATCH')
//                 } else {
//                   setCondition('good')
//                   setDiscrepancyType('')
//                 }
//               }}
//               placeholder="Enter actual count"
//               className="text-2xl h-16 text-center font-bold"
//               autoFocus
//             />
//             {actualCartons && parseInt(actualCartons) !== currentItem.expectedCartons && (
//               <div className="flex items-center gap-2 text-red-600">
//                 <AlertTriangle className="h-4 w-4" />
//                 <span className="text-sm font-medium">
//                   Discrepancy detected: Expected {currentItem.expectedCartons}, received{' '}
//                   {actualCartons}
//                 </span>
//               </div>
//             )}
//           </div>

//           {/* Condition */}
//           <div className="space-y-2">
//             <Label>Condition</Label>
//             <div className="grid grid-cols-3 gap-3">
//               <Button
//                 type="button"
//                 variant={condition === 'good' ? 'default' : 'outline'}
//                 onClick={() => {
//                   setCondition('good')
//                   setDiscrepancyType('')
//                   setDiscrepancyNotes('')
//                 }}
//                 className="h-20"
//               >
//                 <div className="text-center">
//                   <CheckCircle2 className="h-6 w-6 mx-auto mb-2" />
//                   <span>All Good</span>
//                 </div>
//               </Button>
//               <Button
//                 type="button"
//                 variant={condition === 'damaged' ? 'default' : 'outline'}
//                 onClick={() => {
//                   setCondition('damaged')
//                   if (!discrepancyType) setDiscrepancyType('DAMAGED')
//                 }}
//                 className="h-20"
//               >
//                 <div className="text-center">
//                   <AlertTriangle className="h-6 w-6 mx-auto mb-2" />
//                   <span>Some Damaged</span>
//                 </div>
//               </Button>
//               <Button
//                 type="button"
//                 variant={condition === 'missing' ? 'default' : 'outline'}
//                 onClick={() => {
//                   setCondition('missing')
//                   if (!discrepancyType) setDiscrepancyType('MISSING')
//                 }}
//                 className="h-20"
//               >
//                 <div className="text-center">
//                   <Flag className="h-6 w-6 mx-auto mb-2" />
//                   <span>Missing</span>
//                 </div>
//               </Button>
//             </div>
//           </div>

//           {/* Discrepancy Details */}
//           {condition !== 'good' && (
//             <div className="space-y-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
//               <div className="space-y-2">
//                 <Label htmlFor="discrepancyType">Discrepancy Type</Label>
//                 <Select value={discrepancyType} onValueChange={setDiscrepancyType}>
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select type" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="MISSING">Missing Items</SelectItem>
//                     <SelectItem value="DAMAGED">Damaged Items</SelectItem>
//                     <SelectItem value="OVERAGE">More Than Expected</SelectItem>
//                     <SelectItem value="MISMATCH">Description Mismatch</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="discrepancyNotes">Details *</Label>
//                 <Textarea
//                   id="discrepancyNotes"
//                   value={discrepancyNotes}
//                   onChange={(e) => setDiscrepancyNotes(e.target.value)}
//                   placeholder="Describe the issue in detail..."
//                   rows={3}
//                 />
//               </div>
//             </div>
//           )}

//           {/* Assign Location - NOW WITH REAL LOCATIONS */}
//           <div className="space-y-2">
//             <Label htmlFor="location">
//               Assign to Location <span className="text-red-500">*</span>
//             </Label>
//             <Select value={assignedLocationId} onValueChange={setAssignedLocationId}>
//               <SelectTrigger>
//                 <SelectValue placeholder="Select warehouse location" />
//               </SelectTrigger>
//               <SelectContent>
//                 {availableLocations.length > 0 ? (
//                   availableLocations.map((loc) => (
//                     <SelectItem key={loc.id} value={loc.id}>
//                       {loc.name} ({loc.code})
//                     </SelectItem>
//                   ))
//                 ) : (
//                   <SelectItem value="none" disabled>
//                     No locations available for {currentItem.destinationBranch}
//                   </SelectItem>
//                 )}
//               </SelectContent>
//             </Select>
//             <p className="text-xs text-gray-500">
//               Showing locations for {currentItem.destinationBranch} branch
//             </p>
//           </div>

//           {/* Notes */}
//           <div className="space-y-2">
//             <Label htmlFor="notes">Additional Notes (Optional)</Label>
//             <Textarea
//               id="notes"
//               value={notes}
//               onChange={(e) => setNotes(e.target.value)}
//               placeholder="Any additional information..."
//               rows={2}
//             />
//           </div>
//         </form>
//       </div>

//       {/* Navigation */}
//       <div className="flex gap-4">
//         <Button
//           variant="outline"
//           onClick={handlePrevious}
//           disabled={currentIndex === 0 || isSaving}
//           className="flex-1"
//         >
//           <ChevronLeft className="mr-2 h-4 w-4" />
//           Previous
//         </Button>
//         <Button
//           onClick={handleSave}
//           disabled={isSaving}
//           variant="outline"
//           className="flex-1"
//         >
//           <Save className="mr-2 h-4 w-4" />
//           Save
//         </Button>
//         {currentIndex < container.lineItems.length - 1 ? (
//           <Button onClick={handleSaveAndNext} disabled={isSaving} className="flex-1">
//             {isSaving ? 'Saving...' : 'Save & Next'}
//             <ChevronRight className="ml-2 h-4 w-4" />
//           </Button>
//         ) : (
//           <Button onClick={handleComplete} disabled={isSaving} className="flex-1">
//             <CheckCircle2 className="mr-2 h-4 w-4" />
//             {isSaving ? 'Completing...' : 'Complete Offloading'}
//           </Button>
//         )}
//       </div>

//       {/* Quick Overview */}
//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
//         <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
//           Quick Overview
//         </h3>
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//           <div className="text-center">
//             <p className="text-2xl font-bold text-gray-900 dark:text-white">
//               {completedItems}
//             </p>
//             <p className="text-sm text-gray-600 dark:text-gray-400">Assigned</p>
//           </div>
//           <div className="text-center">
//             <p className="text-2xl font-bold text-gray-900 dark:text-white">
//               {container.lineItems.length - completedItems}
//             </p>
//             <p className="text-sm text-gray-600 dark:text-gray-400">Remaining</p>
//           </div>
//           <div className="text-center">
//             <p className="text-2xl font-bold text-red-600">
//               {container.lineItems.filter((i: any) => i.hasDiscrepancy).length}
//             </p>
//             <p className="text-sm text-gray-600 dark:text-gray-400">Discrepancies</p>
//           </div>
//           <div className="text-center">
//             <p className="text-2xl font-bold text-gray-900 dark:text-white">
//               {container.totalLineItems}
//             </p>
//             <p className="text-sm text-gray-600 dark:text-gray-400">Total Items</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }


// ============================================
// FILE: src/app/dashboard/containers/[id]/offload/page.tsx (UPDATED)
// ============================================

'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import {
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Flag,
  Save,
  ArrowLeft,
} from 'lucide-react'
import {
  getContainer,
  updateLineItem,
  completeOffloading,
  getAllLocations,
} from '@/features/containers/actions'
import Link from 'next/link'

export default function OffloadingPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const [container, setContainer] = useState<any>(null)
  const [locations, setLocations] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form state for current item
  const [actualCartons, setActualCartons] = useState('')
  const [condition, setCondition] = useState<'good' | 'damaged' | 'missing'>('good')
  const [discrepancyType, setDiscrepancyType] = useState('')
  const [discrepancyNotes, setDiscrepancyNotes] = useState('')
  const [assignedLocationId, setAssignedLocationId] = useState('')
  const [notes, setNotes] = useState('')

  // Load container data and locations
  useEffect(() => {
    loadData()
  }, [params.id])

  // Load current item data when index changes
  useEffect(() => {
    if (container && container.lineItems[currentIndex]) {
      const item = container.lineItems[currentIndex]
      setActualCartons(item.actualCartons?.toString() || item.expectedCartons.toString())
      setCondition(item.hasDiscrepancy ? 'damaged' : 'good')
      setDiscrepancyType(item.discrepancyType || '')
      setDiscrepancyNotes(item.discrepancyNotes || '')
      setAssignedLocationId(item.assignedLocationId || '')
      setNotes(item.remarks || '')
    }
  }, [currentIndex, container])

  const loadData = async () => {
    try {
      const [containerData, locationsData] = await Promise.all([
        getContainer(params.id),
        getAllLocations(),
      ])
      setContainer(containerData)
      setLocations(locationsData)

      // Smart navigation: Find first unassigned item
      if (containerData?.lineItems) {
        const firstUnassignedIndex = containerData.lineItems.findIndex(
          (item: any) => !item.assignedLocationId
        )

        // If there's an unassigned item, start from there
        // Otherwise start from the beginning
        if (firstUnassignedIndex !== -1) {
          setCurrentIndex(firstUnassignedIndex)
        } else {
          setCurrentIndex(0)
        }
      }

      setIsLoading(false)
    } catch (err) {
      setError('Failed to load container')
      setIsLoading(false)
    }
  }

  const handleSaveAndNext = async () => {
    await handleSave()
    handleNext()
  }

  const handleSave = async () => {
    if (!container || !container.lineItems[currentIndex]) return

    setIsSaving(true)
    setError('')

    const currentItem = container.lineItems[currentIndex]
    const actualCount = parseInt(actualCartons)

    if (isNaN(actualCount) || actualCount < 0) {
      setError('Please enter a valid number of cartons')
      setIsSaving(false)
      return
    }

    if (!assignedLocationId) {
      setError('Please assign a location')
      setIsSaving(false)
      return
    }

    const hasDiscrepancy =
      actualCount !== currentItem.expectedCartons || condition !== 'good'

    try {
      const result = await updateLineItem({
        lineItemId: currentItem.id,
        actualCartons: actualCount,
        hasDiscrepancy,
        discrepancyType: hasDiscrepancy ? (discrepancyType as any) : undefined,
        discrepancyNotes: hasDiscrepancy ? discrepancyNotes : undefined,
        assignedLocationId,
      })

      if (result.error) {
        setError(result.error)
        return
      }

      setSuccess('Saved successfully!')
      setTimeout(() => setSuccess(''), 2000)

      // Reload container to get updated data
      await loadData()
    } catch (err) {
      setError('Failed to save')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setError('')
      setSuccess('')
    }
  }

  const handleNext = () => {
    if (currentIndex < container.lineItems.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setError('')
      setSuccess('')
    }
  }

  const handleComplete = async () => {
    const unassigned = container.lineItems.filter(
      (item: any) => !item.assignedLocationId
    )

    if (unassigned.length > 0) {
      setError(
        `${unassigned.length} items not yet assigned. Please assign all items.`
      )
      return
    }

    setIsSaving(true)
    try {
      const result = await completeOffloading(params.id)
      if (result.error) {
        setError(result.error)
        return
      }

      router.push(`/dashboard/containers/${params.id}`)
    } catch (err) {
      setError('Failed to complete offloading')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    )
  }

  if (!container) {
    return <div>Container not found</div>
  }

  const currentItem = container.lineItems[currentIndex]
  const progress = ((currentIndex + 1) / container.lineItems.length) * 100
  const completedItems = container.lineItems.filter(
    (item: any) => item.assignedLocationId
  ).length

  // Filter locations for current item's destination branch
  const availableLocations = locations.filter(
    (loc) => loc.branch.code === currentItem.destinationBranch
  )

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <Link href={`/dashboard/containers/${container.id}`}>
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Container
          </Button>
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Offloading {container.containerNumber}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Item {currentIndex + 1} of {container.lineItems.length}
            </p>
          </div>
          <Badge className="text-lg px-4 py-2">
            {completedItems}/{container.lineItems.length} Assigned
          </Badge>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Progress
          </span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {Math.round(progress)}%
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-600">
            {success}
          </AlertDescription>
        </Alert>
      )}

      {/* Current Item Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Item #{currentItem.itemNumber}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {currentItem.itemDescription}
              </p>
            </div>
            {currentItem.requiresForklift && (
              <Badge className="bg-orange-100 text-orange-800">FORKLIFT</Badge>
            )}
          </div>

          {/* Customer Info */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Customer</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {currentItem.customer.name}
              </p>
              <p className="text-sm text-gray-500">{currentItem.customer.phone}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Destination
              </p>
              <p className="font-medium text-gray-900 dark:text-white">
                <Badge variant="outline">{currentItem.destinationBranch}</Badge>
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Expected Cartons
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {currentItem.expectedCartons}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">CBM</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {currentItem.cbm}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form className="space-y-6">
          {/* Actual Count */}
          <div className="space-y-2">
            <Label htmlFor="actualCartons">
              Actual Cartons Received <span className="text-red-500">*</span>
            </Label>
            <Input
              id="actualCartons"
              type="number"
              min="0"
              value={actualCartons}
              onChange={(e) => {
                setActualCartons(e.target.value)
                const count = parseInt(e.target.value)
                if (count !== currentItem.expectedCartons) {
                  setCondition('damaged')
                  if (!discrepancyType) setDiscrepancyType('MISMATCH')
                } else {
                  setCondition('good')
                  setDiscrepancyType('')
                }
              }}
              placeholder="Enter actual count"
              className="text-2xl h-16 text-center font-bold"
              autoFocus
            />
            {actualCartons &&
              parseInt(actualCartons) !== currentItem.expectedCartons && (
                <div className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Discrepancy detected: Expected {currentItem.expectedCartons}
                    , received {actualCartons}
                  </span>
                </div>
              )}
          </div>

          {/* Condition */}
          <div className="space-y-2">
            <Label>Condition</Label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                type="button"
                variant={condition === 'good' ? 'default' : 'outline'}
                onClick={() => {
                  setCondition('good')
                  setDiscrepancyType('')
                  setDiscrepancyNotes('')
                }}
                className="h-20"
              >
                <div className="text-center">
                  <CheckCircle2 className="h-6 w-6 mx-auto mb-2" />
                  <span>All Good</span>
                </div>
              </Button>
              <Button
                type="button"
                variant={condition === 'damaged' ? 'default' : 'outline'}
                onClick={() => {
                  setCondition('damaged')
                  if (!discrepancyType) setDiscrepancyType('DAMAGED')
                }}
                className="h-20"
              >
                <div className="text-center">
                  <AlertTriangle className="h-6 w-6 mx-auto mb-2" />
                  <span>Some Damaged</span>
                </div>
              </Button>
              <Button
                type="button"
                variant={condition === 'missing' ? 'default' : 'outline'}
                onClick={() => {
                  setCondition('missing')
                  if (!discrepancyType) setDiscrepancyType('MISSING')
                }}
                className="h-20"
              >
                <div className="text-center">
                  <Flag className="h-6 w-6 mx-auto mb-2" />
                  <span>Missing</span>
                </div>
              </Button>
            </div>
          </div>

          {/* Discrepancy Details */}
          {condition !== 'good' && (
            <div className="space-y-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <div className="space-y-2">
                <Label htmlFor="discrepancyType">Discrepancy Type</Label>
                <Select
                  value={discrepancyType}
                  onValueChange={setDiscrepancyType}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MISSING">Missing Items</SelectItem>
                    <SelectItem value="DAMAGED">Damaged Items</SelectItem>
                    <SelectItem value="OVERAGE">More Than Expected</SelectItem>
                    <SelectItem value="MISMATCH">Description Mismatch</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="discrepancyNotes">Details *</Label>
                <Textarea
                  id="discrepancyNotes"
                  value={discrepancyNotes}
                  onChange={(e) => setDiscrepancyNotes(e.target.value)}
                  placeholder="Describe the issue in detail..."
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Assign Location - NOW WITH REAL LOCATIONS */}
          <div className="space-y-2">
            <Label htmlFor="location">
              Assign to Location <span className="text-red-500">*</span>
            </Label>
            <Select
              value={assignedLocationId}
              onValueChange={setAssignedLocationId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select warehouse location" />
              </SelectTrigger>
              <SelectContent>
                {availableLocations.length > 0 ? (
                  availableLocations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name} ({loc.code})
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    No locations available for {currentItem.destinationBranch}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              Showing locations for {currentItem.destinationBranch} branch
            </p>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional information..."
              rows={2}
            />
          </div>
        </form>
      </div>

      {/* Navigation */}
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0 || isSaving}
          className="flex-1"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        <Button
          onClick={handleSave}
          disabled={isSaving}
          variant="outline"
          className="flex-1"
        >
          <Save className="mr-2 h-4 w-4" />
          Save
        </Button>
        {currentIndex < container.lineItems.length - 1 ? (
          <Button onClick={handleSaveAndNext} disabled={isSaving} className="flex-1">
            {isSaving ? 'Saving...' : 'Save & Next'}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleComplete} disabled={isSaving} className="flex-1">
            <CheckCircle2 className="mr-2 h-4 w-4" />
            {isSaving ? 'Completing...' : 'Complete Offloading'}
          </Button>
        )}
      </div>

      {/* Quick Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Overview
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {completedItems}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Assigned</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {container.lineItems.length - completedItems}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Remaining</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">
              {container.lineItems.filter((i: any) => i.hasDiscrepancy).length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Discrepancies
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {container.totalLineItems}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Items</p>
          </div>
        </div>
      </div>
    </div>
  )
}