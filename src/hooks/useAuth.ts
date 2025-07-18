import { useSession } from 'next-auth/react'

export function useAuth() {
  const { data: session, status } = useSession()
  
  return {
    user: session?.user,
    isAdmin: session?.user?.role === 'admin',
    isUser: session?.user?.role === 'user',
    isAuthenticated: !!session,
    isLoading: status === 'loading'
  }
}