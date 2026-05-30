import React, { useEffect, useMemo, useState } from 'react'
import { fetchExpenses, createExpense, deleteExpense, updateExpense } from '../api'

const monthNames = Array.from({ length: 12 }, (_, i) => {
  const name = new Date(0, i).toLocaleString('pt-BR', { month: 'long' })
  return name.charAt(0).toUpperCase() + name.slice(1)
})

export default function Dashboard() {
  const months = useMemo(() => monthNames, [])
  const today = new Date()
  const currentMonth = months[today.getMonth()]
  const currentYear = today.getFullYear()
  const [expenses, setExpenses] = useState([])
  const [description, setDescription] = useState('')
  const [value, setValue] = useState('')
  const [month, setMonth] = useState(currentMonth)
  const [year, setYear] = useState(currentYear)
  const [editingId, setEditingId] = useState(null)
  const [editingDescription, setEditingDescription] = useState('')
  const [editingValue, setEditingValue] = useState('')
  const [editingMonth, setEditingMonth] = useState(currentMonth)
  const [editingYear, setEditingYear] = useState(currentYear)
  // pagination
  const monthsPerPage = 3
  const [page, setPage] = useState(0)

  useEffect(() => {
    fetchExpenses().then(setExpenses)
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!description || !value) return
    const created = await createExpense({ description, value: Number(value), month, year })
    setExpenses(prev => [...prev, created])
    setDescription('')
    setValue('')
  }

  async function handleDelete(id) {
    await deleteExpense(id)
    setExpenses(prev => prev.filter(expense => expense.id !== id))
  }

  function startEdit(expense) {
    setEditingId(expense.id)
    setEditingDescription(expense.description)
    setEditingValue(String(expense.value))
    setEditingMonth(expense.month)
    setEditingYear(expense.year || currentYear)
  }

  function cancelEdit() {
    setEditingId(null)
  }

  async function saveEdit(id) {
    const updated = await updateExpense(id, {
      description: editingDescription,
      value: Number(editingValue),
      month: editingMonth,
      year: editingYear
    })
    setExpenses(prev => prev.map(expense => expense.id === id ? updated : expense))
    setEditingId(null)
  }

  return (
    <div style={{
      background: '#f4f4f4',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <h1>Controle Financeiro</h1>

      <form onSubmit={handleAdd} style={{ marginBottom: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <select value={month} onChange={e => setMonth(e.target.value)}>
          {months.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select value={year} onChange={e => setYear(Number(e.target.value))}>
          {Array.from({ length: 6 }, (_, i) => currentYear - 2 + i).map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <input placeholder="Descrição" value={description} onChange={e => setDescription(e.target.value)} />
        <input placeholder="Valor" type="number" value={value} onChange={e => setValue(e.target.value)} />
        <button type="submit">Adicionar</button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <button onClick={() => { setPage(0); setYear(prev => prev - 1) }}>« Ano anterior</button>
        <div style={{ fontWeight: 'bold', fontSize: 18 }}>{year}</div>
        <button onClick={() => { setPage(0); setYear(prev => prev + 1) }}>Ano seguinte »</button>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button onClick={() => setPage(p => Math.max(0, p - 1))}>‹ Mês</button>
          <button onClick={() => setPage(p => p + 1)}>Mês ›</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${monthsPerPage}, 1fr)`, gap: '16px' }}>
        {months.slice(page * monthsPerPage, (page + 1) * monthsPerPage).map(month => (
          <div key={month} style={{
            background: 'white',
            padding: '16px',
            borderRadius: '12px',
            minHeight: '360px'
          }}>
            <h2>{month} — {year}</h2>

            <div style={{
              background: '#d1fae5',
              padding: '12px',
              borderRadius: '10px',
              marginBottom: '12px'
            }}>
              <strong>Disponível</strong>
              <p>R$ 7000</p>
            </div>

            <div style={{
              background: '#bfdbfe',
              padding: '12px',
              borderRadius: '10px',
              marginBottom: '12px'
            }}>
              <strong>A Receber</strong>
              <p>R$ 2000</p>
            </div>

            {expenses.filter(expense => expense.month === month && (expense.year || currentYear) === year).map(expense => (
              <div key={expense.id} style={{
                background: '#fee2e2',
                padding: '12px',
                borderRadius: '10px',
                marginBottom: '10px'
              }}>
                {editingId === expense.id ? (
                  <div>
                    <input
                      value={editingDescription}
                      onChange={e => setEditingDescription(e.target.value)}
                      placeholder="Descrição"
                      style={{ width: '100%', marginBottom: 8 }}
                    />
                    <input
                      type="number"
                      value={editingValue}
                      onChange={e => setEditingValue(e.target.value)}
                      placeholder="Valor"
                      style={{ width: '100%', marginBottom: 8 }}
                    />
                    <select
                      value={editingMonth}
                      onChange={e => setEditingMonth(e.target.value)}
                      style={{ width: '100%', marginBottom: 8 }}
                    >
                      {months.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <select value={editingYear} onChange={e => setEditingYear(Number(e.target.value))} style={{ width: '100%', marginBottom: 8 }}>
                      {Array.from({ length: 6 }, (_, i) => currentYear - 2 + i).map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => saveEdit(expense.id)}>Salvar</button>
                      <button type="button" onClick={cancelEdit}>Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{expense.description}</strong>
                      <div>
                        <button
                          type="button"
                          onClick={() => startEdit(expense)}
                          style={{ marginRight: 8 }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(expense.id)}
                          style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer' }}
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                    <p>R$ {expense.value}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
