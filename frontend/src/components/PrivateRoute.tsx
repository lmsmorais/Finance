import React from 'react'
import { useAuth } from '../context/AuthContext'
import LoginPage from '../pages/LoginPage'

interface PrivateRouteProps {
  children: React.ReactNode
}

export function PrivateRoute({ children }: PrivateRouteProps) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px' }}>Carregando...</div>
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  return <>{children}</>
}
