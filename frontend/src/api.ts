export const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE) ? import.meta.env.VITE_API_BASE : 'http://localhost:8082'

export async function fetchExpenses() {
  try {
    const res = await fetch(`${API_BASE}/expenses`)
    if (!res.ok) throw new Error('Failed to fetch')
    return res.json()
  } catch (err) {
    console.error(err)
    return []
  }
}

export async function createExpense(expense) {
  try {
    const res = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense)
    })
    if (!res.ok) throw new Error('Failed to create')
    return res.json()
  } catch (err) {
    console.error(err)
    throw err
  }
}

export async function deleteExpense(id) {
  try {
    const res = await fetch(`${API_BASE}/expenses/${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) throw new Error('Failed to delete')
    return res.ok
  } catch (err) {
    console.error(err)
    throw err
  }
}

export async function updateExpense(id, expense) {
  try {
    const res = await fetch(`${API_BASE}/expenses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense)
    })
    if (!res.ok) throw new Error('Failed to update')
    return res.json()
  } catch (err) {
    console.error(err)
    throw err
  }
}
