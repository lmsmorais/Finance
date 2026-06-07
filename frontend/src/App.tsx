import React from 'react'
import Dashboard from './pages/Dashboard'
import { AuthProvider } from './context/AuthContext'
import { PrivateRoute } from './components/PrivateRoute'

export default function App() {
  return (
    <AuthProvider>
      <PrivateRoute>
        <Dashboard />
      </PrivateRoute>
    </AuthProvider>
  )
}
