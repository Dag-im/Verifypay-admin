import { createContext } from 'react'
import type { LoginResponse } from './api'

export type AuthState = {
  user: LoginResponse['user'] | null
  accessToken: string | null
  isLoading: boolean
  signIn: (phone: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
