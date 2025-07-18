import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  
  // Permettre l'accès aux pages publiques et aux API
  if (
    pathname === '/login' || 
    pathname === '/register' ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // Récupérer le token JWT
  const token = await getToken({ 
    req: request, 
    secret: process.env.NEXTAUTH_SECRET 
  })

  console.log('🔍 Middleware - Path:', pathname, 'Token:', !!token, 'Role:', token?.role)

  // Page racine - rediriger selon l'état de connexion
  if (pathname === '/') {
    if (!token) {
      console.log('❌ Pas de token, redirection vers /login')
      return NextResponse.redirect(new URL('/login', request.url))
    }
    
    console.log('✅ Token trouvé, redirection selon rôle:', token.role)
    if (token.role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url))
    } else {
      return NextResponse.redirect(new URL('/user', request.url))
    }
  }

  // Vérifier l'accès admin
  if (pathname.startsWith('/admin')) {
    if (!token) {
      console.log('❌ Admin - Pas de token, redirection vers /login')
      return NextResponse.redirect(new URL('/login', request.url))
    }
    if (token.role !== 'admin') {
      console.log('❌ Admin - Rôle insuffisant, redirection vers /user')
      return NextResponse.redirect(new URL('/user', request.url))
    }
  }

  // Vérifier l'accès user
  if (pathname.startsWith('/user')) {
    if (!token) {
      console.log('❌ User - Pas de token, redirection vers /login')
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/admin/:path*', '/user/:path*']
}