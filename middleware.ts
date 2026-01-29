// import { NextResponse } from 'next/server'
// import type { NextRequest } from 'next/server'
// import { verifyToken } from './lib/auth/jwt'

// const PUBLIC_ROUTES = ['/login', '/api/auth/login', '/api/auth/logout']
// const AUTH_ROUTES = ['/login']
// const FORCE_PASSWORD_CHANGE_ROUTE = '/change-password'

// export async function middleware(request: NextRequest) {
//   const { pathname } = request.nextUrl
//   const token = request.cookies.get('lutek_session')?.value

//   // Allow public routes
//   if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
//     // If already authenticated, redirect away from login
//     if (token && AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
//       const payload = verifyToken(token)
//       if (payload) {
//         // Check if must change password
//         if (payload.mustChangePassword) {
//           return NextResponse.redirect(new URL(FORCE_PASSWORD_CHANGE_ROUTE, request.url))
//         }
//         return NextResponse.redirect(new URL('/dashboard', request.url))
//       }
//     }
//     return NextResponse.next()
//   }

//   // Require authentication for all other routes
//   if (!token) {
//     const loginUrl = new URL('/login', request.url)
//     loginUrl.searchParams.set('from', pathname)
//     return NextResponse.redirect(loginUrl)
//   }

//   // Verify token
//   const payload = verifyToken(token)
//   if (!payload) {
//     // Invalid token - clear and redirect to login
//     const response = NextResponse.redirect(new URL('/login', request.url))
//     response.cookies.delete('lutek_session')
//     return response
//   }

//   // Force password change if required
//   if (payload.mustChangePassword && pathname !== FORCE_PASSWORD_CHANGE_ROUTE) {
//     return NextResponse.redirect(new URL(FORCE_PASSWORD_CHANGE_ROUTE, request.url))
//   }

//   // Prevent accessing change-password if not required
//   if (!payload.mustChangePassword && pathname === FORCE_PASSWORD_CHANGE_ROUTE) {
//     return NextResponse.redirect(new URL('/dashboard', request.url))
//   }

//   return NextResponse.next()
// }

// export const config = {
//   matcher: [
//     '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
//   ],
// }



import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/login', '/api/auth/login', '/api/auth/logout']
const AUTH_ROUTES = ['/change-password'] // Routes that require auth but are special

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('lutek_session')?.value

  // Allow public routes
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    if (token && pathname === '/login') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    return NextResponse.next()
  }

  // Allow auth-required special routes (like change-password)
  if (AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('from', pathname)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  // Require authentication for everything else
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}