import React, { createContext, useContext, useState, useEffect } from 'react'
import { User, AuthResponse, getAuthToken, setAuthToken, logout as logoutApi, login as apiLogin, register as apiRegister } from '../api'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getAuthToken()
    if (token) {
      // In a real app, you'd verify the token with the server
      // For now, we'll just check if it exists
      const stored = localStorage.getItem('user_data')
      if (stored) {
        try {
          setUser(JSON.parse(stored))
        } catch (e) {
          console.error('Failed to parse stored user:', e)
        }
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const response: AuthResponse = await apiLogin(email, password)
    const userData: User = {
      id: response.userId,
      email: response.email,
      name: response.name
    }
    setUser(userData)
    localStorage.setItem('user_data', JSON.stringify(userData))
  }

  const register = async (email: string, password: string, name: string) => {
    const response: AuthResponse = await apiRegister(email, password, name)
    const userData: User = {
      id: response.userId,
      email: response.email,
      name: response.name
    }
    setUser(userData)
    localStorage.setItem('user_data', JSON.stringify(userData))
  }

  const logout = () => {
    logoutApi()
    setUser(null)
    localStorage.removeItem('user_data')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
