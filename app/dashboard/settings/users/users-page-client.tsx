'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  UserPlus,
  MoreVertical,
  Search,
  Filter,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Edit,
  Trash2,
  Key,
  Copy,
  Eye,
  EyeOff,
} from 'lucide-react'
import { createUser, updateUser, deleteUser, resetUserPassword, getUsers } from '@/features/users/actions'
import { useBranches } from '@/hooks/use-branches'

type User = {
  id: string
  email: string
  name: string
  phone: string | null
  role: string
  status: string
  branch: { code: string; name: string } | null
  createdAt: Date
  lastLoginAt: Date | null
}


interface UsersPageClientProps {
  currentUserRole: string
  currentUserBranchId: string | null
}

export default function UsersPageClient({
  currentUserRole,
  currentUserBranchId,
}: UsersPageClientProps) {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  // Load users
  useEffect(() => {
    loadUsers()
  }, [])

  // Filter users
  useEffect(() => {
    let filtered = users

    if (searchQuery) {
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.phone?.includes(searchQuery)
      )
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter((user) => user.role === roleFilter)
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((user) => user.status === statusFilter)
    }

    setFilteredUsers(filtered)
  }, [users, searchQuery, roleFilter, statusFilter])

  const loadUsers = async () => {
    setIsLoading(true)
    try {
      const data = await getUsers()
      setUsers(data)
      setFilteredUsers(data)
    } catch (error) {
      console.error('Failed to load users:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateUser = () => {
    setShowCreateModal(true)
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setShowEditModal(true)
  }

  const handleResetPassword = (user: User) => {
    setSelectedUser(user)
    setShowResetPasswordModal(true)
  }

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user)
    setShowDeleteDialog(true)
  }

  const confirmDelete = async () => {
    if (!selectedUser) return

    try {
      await deleteUser(selectedUser.id)
      await loadUsers()
      setShowDeleteDialog(false)
      setSelectedUser(null)
    } catch (error) {
      console.error('Failed to delete user:', error)
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'ADMIN':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'IN_WARDER':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'OUT_WARDER':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
      case 'CUSTOMER_SERVICE':
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  const formatRole = (role: string) => {
    return role.replace(/_/g, ' ')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            User Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage user accounts, roles, and permissions
          </p>
        </div>
        <Button onClick={handleCreateUser}>
          <UserPlus className="mr-2 h-4 w-4" />
          Create User
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-end">
        <div className="flex-1">
          <Label htmlFor="search">Search</Label>
          <div className="relative mt-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="w-48">
          <Label htmlFor="role-filter">Role</Label>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger id="role-filter" className="mt-1">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
              <SelectItem value="ADMIN">Admin</SelectItem>
              <SelectItem value="IN_WARDER">In-Warder</SelectItem>
              <SelectItem value="OUT_WARDER">Out-Warder</SelectItem>
              <SelectItem value="CUSTOMER_SERVICE">Customer Service</SelectItem>
              <SelectItem value="VIEWER">Viewer</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-48">
          <Label htmlFor="status-filter">Status</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger id="status-filter" className="mt-1">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
              <SelectItem value="SUSPENDED">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p className="text-lg font-medium">No users found</p>
            <p className="text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone || '—'}</TableCell>
                  <TableCell>
                    <Badge className={getRoleBadgeColor(user.role)}>
                      {formatRole(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.branch?.code || '—'}</TableCell>
                  <TableCell>
                    <Badge
                      variant={user.status === 'ACTIVE' ? 'default' : 'secondary'}
                    >
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {user.lastLoginAt
                      ? new Date(user.lastLoginAt).toLocaleDateString()
                      : 'Never'}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleEditUser(user)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit User
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleResetPassword(user)}>
                          <Key className="mr-2 h-4 w-4" />
                          Reset Password
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDeleteUser(user)}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Create User Modal */}
      <CreateUserModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={loadUsers}
        currentUserRole={currentUserRole}
        currentUserBranchId={currentUserBranchId}
      />

      {/* Edit User Modal */}
      {selectedUser && (
        <EditUserModal
          open={showEditModal}
          user={selectedUser}
          onClose={() => {
            setShowEditModal(false)
            setSelectedUser(null)
          }}
          onSuccess={loadUsers}
        />
      )}

      {/* Reset Password Modal */}
      {selectedUser && (
        <ResetPasswordModal
          open={showResetPasswordModal}
          user={selectedUser}
          onClose={() => {
            setShowResetPasswordModal(false)
            setSelectedUser(null)
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate <strong>{selectedUser?.name}</strong>&apos;s account.
              They will no longer be able to log in.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// ============================================
// CREATE USER MODAL COMPONENT
// ============================================

// function CreateUserModal({
//   open,
//   onClose,
//   onSuccess,
// }: {
//   open: boolean
//   onClose: () => void
//   onSuccess: () => void
// }) {
//   const [formData, setFormData] = useState({
//     email: '',
//     name: '',
//     phone: '',
//     role: 'VIEWER',
//     branchId: '',
//     temporaryPassword: '',
//   })
//   const [showPassword, setShowPassword] = useState(false)
//   const [isLoading, setIsLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [success, setSuccess] = useState(false)
//   const [generatedCredentials, setGeneratedCredentials] = useState<{
//     email: string
//     password: string
//   } | null>(null)

//   const generatePassword = () => {
//     const length = 12
//     const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
//     let password = ''
//     password += 'A' // Uppercase
//     password += 'a' // Lowercase
//     password += '1' // Number
//     password += '!' // Special
//     for (let i = 4; i < length; i++) {
//       password += charset.charAt(Math.floor(Math.random() * charset.length))
//     }
//     return password
//       .split('')
//       .sort(() => Math.random() - 0.5)
//       .join('')
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setError('')
//     setIsLoading(true)

//     try {
//       const result = await createUser(formData)

//       if (result.error) {
//         setError(result.error)
//         return
//       }

//       setSuccess(true)
//       setGeneratedCredentials({
//         email: result.data.email,
//         password: result.data.temporaryPassword,
//       })
//       onSuccess()
//     } catch (err) {
//       setError('Failed to create user')
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const copyCredentials = () => {
//     if (!generatedCredentials) return
//     const text = `Email: ${generatedCredentials.email}\nTemporary Password: ${generatedCredentials.password}`
//     navigator.clipboard.writeText(text)
//   }

//   const handleClose = () => {
//     setFormData({
//       email: '',
//       name: '',
//       phone: '',
//       role: 'VIEWER',
//       branchId: '',
//       temporaryPassword: '',
//     })
//     setError('')
//     setSuccess(false)
//     setGeneratedCredentials(null)
//     onClose()
//   }

//   return (
//     <Dialog open={open} onOpenChange={handleClose}>
//       <DialogContent className="sm:max-w-[500px]">
//         <DialogHeader>
//           <DialogTitle>Create New User</DialogTitle>
//           <DialogDescription>
//             Create a new user account. They will be required to change their password on first login.
//           </DialogDescription>
//         </DialogHeader>

//         {success && generatedCredentials ? (
//           <div className="space-y-4">
//             <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
//               <CheckCircle2 className="h-4 w-4 text-green-600" />
//               <AlertDescription className="text-green-600 dark:text-green-400">
//                 User created successfully! Share these credentials with the user.
//               </AlertDescription>
//             </Alert>

//             <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-3">
//               <div>
//                 <Label className="text-xs text-gray-500">Email</Label>
//                 <p className="font-medium">{generatedCredentials.email}</p>
//               </div>
//               <div>
//                 <Label className="text-xs text-gray-500">Temporary Password</Label>
//                 <p className="font-mono font-medium">{generatedCredentials.password}</p>
//               </div>
//             </div>

//             <Button onClick={copyCredentials} className="w-full" variant="outline">
//               <Copy className="mr-2 h-4 w-4" />
//               Copy Credentials
//             </Button>

//             <Button onClick={handleClose} className="w-full">
//               Done
//             </Button>
//           </div>
//         ) : (
//           <form onSubmit={handleSubmit} className="space-y-4">
//             {error && (
//               <Alert variant="destructive">
//                 <AlertCircle className="h-4 w-4" />
//                 <AlertDescription>{error}</AlertDescription>
//               </Alert>
//             )}

//             <div className="space-y-2">
//               <Label htmlFor="name">Full Name *</Label>
//               <Input
//                 id="name"
//                 value={formData.name}
//                 onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                 required
//                 disabled={isLoading}
//                 placeholder="John Obi"
//               />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="email">Email Address *</Label>
//               <Input
//                 id="email"
//                 type="email"
//                 value={formData.email}
//                 onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                 required
//                 disabled={isLoading}
//                 placeholder="john@lutekcontinental.com.ng"
//               />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="phone">Phone Number</Label>
//               <Input
//                 id="phone"
//                 type="tel"
//                 value={formData.phone}
//                 onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
//                 disabled={isLoading}
//                 placeholder="+234 801 234 5678"
//               />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="role">Role *</Label>
//               <Select
//                 value={formData.role}
//                 onValueChange={(value) => setFormData({ ...formData, role: value })}
//                 disabled={isLoading}
//               >
//                 <SelectTrigger id="role">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="ADMIN">Admin</SelectItem>
//                   <SelectItem value="IN_WARDER">In-Warder</SelectItem>
//                   <SelectItem value="OUT_WARDER">Out-Warder</SelectItem>
//                   <SelectItem value="CUSTOMER_SERVICE">Customer Service</SelectItem>
//                   <SelectItem value="VIEWER">Viewer</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="password">Temporary Password *</Label>
//               <div className="flex gap-2">
//                 <div className="relative flex-1">
//                   <Input
//                     id="password"
//                     type={showPassword ? 'text' : 'password'}
//                     value={formData.temporaryPassword}
//                     onChange={(e) =>
//                       setFormData({ ...formData, temporaryPassword: e.target.value })
//                     }
//                     required
//                     disabled={isLoading}
//                     placeholder="Enter temporary password"
//                     className="pr-10"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     className="absolute right-3 top-1/2 -translate-y-1/2"
//                   >
//                     {showPassword ? (
//                       <EyeOff className="h-4 w-4 text-gray-500" />
//                     ) : (
//                       <Eye className="h-4 w-4 text-gray-500" />
//                     )}
//                   </button>
//                 </div>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   onClick={() =>
//                     setFormData({ ...formData, temporaryPassword: generatePassword() })
//                   }
//                   disabled={isLoading}
//                 >
//                   Generate
//                 </Button>
//               </div>
//               <p className="text-xs text-gray-500">
//                 User will be required to change this password on first login
//               </p>
//             </div>

//             <DialogFooter>
//               <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
//                 Cancel
//               </Button>
//               <Button type="submit" disabled={isLoading}>
//                 {isLoading ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     Creating...
//                   </>
//                 ) : (
//                   'Create User'
//                 )}
//               </Button>
//             </DialogFooter>
//           </form>
//         )}
//       </DialogContent>
//     </Dialog>
//   )
// }

interface CreateUserModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  currentUserRole: string
  currentUserBranchId: string | null
}
function CreateUserModal({
  open,
  onClose,
  onSuccess,
  currentUserRole,
  currentUserBranchId,
}: CreateUserModalProps) {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    role: 'VIEWER',
    branchId: '',
    temporaryPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [generatedCredentials, setGeneratedCredentials] = useState<{
    email: string
    password: string
  } | null>(null)

  // Fetch branches
  const { data: branches, isLoading: branchesLoading } = useBranches()

  // Filter branches based on current user role
  const availableBranches = useMemo(() => {
    if (!branches) return []

    if (currentUserRole === 'SUPER_ADMIN') {
      // SUPER_ADMIN sees all operational branches
      return branches.filter(b => b.type === 'OPERATIONAL' && b.isActive)
    }

    // Other admins only see their own branch
    return branches.filter(b => b.id === currentUserBranchId && b.isActive)
  }, [branches, currentUserRole, currentUserBranchId])

  // Auto-select branch if only one available
  useEffect(() => {
    if (availableBranches.length === 1 && !formData.branchId) {
      setFormData(prev => ({ ...prev, branchId: availableBranches[0].id }))
    }
  }, [availableBranches, formData.branchId])

  const generatePassword = () => {
    const length = 12
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
    let password = ''
    password += 'A' // Uppercase
    password += 'a' // Lowercase
    password += '1' // Number
    password += '!' // Special
    for (let i = 4; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length))
    }
    return password
      .split('')
      .sort(() => Math.random() - 0.5)
      .join('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Type-cast role to UserRole to ensure type safety
      const userData = {
        ...formData,
        role: formData.role as "SUPER_ADMIN" | "ADMIN" | "IN_WARDER" | "OUT_WARDER" | "CUSTOMER_SERVICE" | "VIEWER"
      }

      const result = await createUser(userData)

      if (result.error) {
        setError(result.error)
        return
      }

      if (!result.data) {
        setError('No data returned')
        return
      }

      setSuccess(true)
      setGeneratedCredentials({
        email: result.data.email,
        password: result.data.temporaryPassword,
      })
      onSuccess()
    } catch (err) {
      setError('Failed to create user')
    } finally {
      setIsLoading(false)
    }
  }

  const copyCredentials = () => {
    if (!generatedCredentials) return
    const text = `Email: ${generatedCredentials.email}\nTemporary Password: ${generatedCredentials.password}`
    navigator.clipboard.writeText(text)
  }

  const handleClose = () => {
    setFormData({
      email: '',
      name: '',
      phone: '',
      role: 'VIEWER',
      branchId: '',
      temporaryPassword: '',
    })
    setError('')
    setSuccess(false)
    setGeneratedCredentials(null)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New User</DialogTitle>
          <DialogDescription>
            Create a new user account. They will be required to change their password on first login.
          </DialogDescription>
        </DialogHeader>

        {success && generatedCredentials ? (
          <div className="space-y-4">
            <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-600 dark:text-green-400">
                User created successfully! Share these credentials with the user.
              </AlertDescription>
            </Alert>

            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-3">
              <div>
                <Label className="text-xs text-gray-500">Email</Label>
                <p className="font-medium">{generatedCredentials.email}</p>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Temporary Password</Label>
                <p className="font-mono font-medium">{generatedCredentials.password}</p>
              </div>
            </div>

            <Button onClick={copyCredentials} className="w-full" variant="outline">
              <Copy className="mr-2 h-4 w-4" />
              Copy Credentials
            </Button>

            <Button onClick={handleClose} className="w-full">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={isLoading}
                placeholder="John Obi"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={isLoading}
                placeholder="john@lutekcontinental.com.ng"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={isLoading}
                placeholder="+234 801 234 5678"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
                disabled={isLoading}
              >
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="IN_WARDER">In-Warder</SelectItem>
                  <SelectItem value="OUT_WARDER">Out-Warder</SelectItem>
                  <SelectItem value="CUSTOMER_SERVICE">Customer Service</SelectItem>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Branch Selection - NEW */}
            <div className="space-y-2">
              <Label htmlFor="branch">Branch *</Label>
              {branchesLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading branches...
                </div>
              ) : availableBranches.length === 0 ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>No branches available</AlertDescription>
                </Alert>
              ) : (
                <Select
                  value={formData.branchId}
                  onValueChange={(value) => setFormData({ ...formData, branchId: value })}
                  disabled={isLoading || availableBranches.length === 1}
                >
                  <SelectTrigger id="branch">
                    <SelectValue placeholder="Select a branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBranches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name} ({branch.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {availableBranches.length === 1 && (
                <p className="text-xs text-gray-500">
                  Automatically assigned to your branch
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Temporary Password *</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.temporaryPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, temporaryPassword: e.target.value })
                    }
                    required
                    disabled={isLoading}
                    placeholder="Enter temporary password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setFormData({ ...formData, temporaryPassword: generatePassword() })
                  }
                  disabled={isLoading}
                >
                  Generate
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                User will be required to change this password on first login
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !formData.branchId}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create User'
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}


// ============================================
// EDIT USER MODAL (simplified version)
// ============================================

function EditUserModal({
  open,
  user,
  onClose,
  onSuccess,
}: {
  open: boolean
  user: User
  onClose: () => void
  onSuccess: () => void
}) {
  // Similar to CreateUserModal but without password field
  // Implementation left as exercise - follows same pattern
  return null
}

// ============================================
// RESET PASSWORD MODAL
// ============================================

function ResetPasswordModal({
  open,
  user,
  onClose,
}: {
  open: boolean
  user: User
  onClose: () => void
}) {
  // Similar to password section in CreateUserModal
  // Implementation left as exercise
  return null
}