import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'


export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        console.log('🔍 Tentative de connexion avec:', credentials?.email)
        
        if (!credentials?.email || !credentials?.password) {
          console.log('❌ Credentials manquantes')
          return null
        }

        try {
          await dbConnect()
          
          // Chercher l'utilisateur en base de données
          const user = await User.findOne({ email: credentials.email })
          
          if (!user) {
            console.log('❌ Utilisateur non trouvé pour:', credentials.email)
            return null
          }

          console.log('✅ Utilisateur trouvé:', user.email, 'Role:', user.role)

          // Vérifier le mot de passe avec la méthode du modèle
          const isPasswordValid = await user.comparePassword(credentials.password)
          
          if (!isPasswordValid) {
            console.log('❌ Mot de passe incorrect')
            return null
          }

          console.log('✅ Authentification réussie pour:', user.email)

          return {
            id: user._id.toString(),
            email: user.email,
            name: `${user.prenom} ${user.nom}`,
            role: user.role
          }
        } catch (error) {
          console.error('❌ Erreur d\'authentification:', error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: 'jwt'
  },
  pages: {
    signIn: '/login'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        console.log('🔄 JWT callback - Ajout du rôle:', (user as any).role)
        token.role = (user as any).role
      }
      return token
    },
    async session({ session, token }) {
      console.log('🔄 Session callback - Rôle:', token.role);
      if (session.user) {
        (session.user as any).role = token.role as string
      }
      return session
    }
  }
}