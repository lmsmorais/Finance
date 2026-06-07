export interface User {
  id: number
  email: string
  name: string
}

export interface AuthResponse {
  token: string
  email: string
  name: string
  userId: number
}

export interface Expense {
  id: string
  description: string
  value: number
  month: string
  year: number
  type?: 'gasto' | 'receber' | 'disponivel'
}

export type ExpensePayload = Omit<Expense, 'id'> & { type?: 'gasto' | 'receber' | 'disponivel' }

export const API_BASE = import.meta.env?.VITE_API_BASE ?? 'http://localhost:8082'

let authToken: string | null = null

export function setAuthToken(token: string | null) {
  authToken = token
  if (token) {
    localStorage.setItem('auth_token', token)
  } else {
    localStorage.removeItem('auth_token')
  }
}

export function getAuthToken() {
  if (!authToken) {
    authToken = localStorage.getItem('auth_token')
  }
  return authToken
}

function getHeaders() {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = getAuthToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

export async function register(email: string, password: string, name: string): Promise<AuthResponse> {
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    })
    if (!res.ok) throw new Error('Failed to register')
    const data = await res.json()
    setAuthToken(data.token)
    return data
  } catch (err) {
    console.error(err)
    throw err
  }
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    if (!res.ok) throw new Error('Failed to login')
    const data = await res.json()
    setAuthToken(data.token)
    return data
  } catch (err) {
    console.error(err)
    throw err
  }
}

export function logout() {
  setAuthToken(null)
}

export async function fetchExpenses(): Promise<Expense[]> {
  try {
    const res = await fetch(`${API_BASE}/expenses`, {
      headers: getHeaders()
    })
    if (!res.ok) throw new Error('Failed to fetch')
    return res.json()
  } catch (err) {
    console.error(err)
    return []
  }
}

export async function createExpense(expense: ExpensePayload): Promise<Expense> {
  try {
    const res = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(expense)
    })
    if (!res.ok) throw new Error('Failed to create')
    return res.json()
  } catch (err) {
    console.error(err)
    throw err
  }
}

export async function deleteExpense(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/expenses/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    if (!res.ok) throw new Error('Failed to delete')
    return res.ok
  } catch (err) {
    console.error(err)
    throw err
  }
}

export async function updateExpense(id: string, expense: ExpensePayload): Promise<Expense> {
  try {
    const res = await fetch(`${API_BASE}/expenses/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(expense)
    })
    if (!res.ok) throw new Error('Failed to update')
    return res.json()
  } catch (err) {
    console.error(err)
    throw err
  }
}
