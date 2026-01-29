// import { initializeSuperAdmin } from '@/lib/auth/init-admin'

// export async function register() {
//   // This ensures it only runs on the server
//   if (process.env.NEXT_RUNTIME === 'nodejs') {
//     await initializeSuperAdmin()
//   }
// }

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    console.log('Initialize super admin')
  }
}
