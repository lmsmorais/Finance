import React, { useEffect, useMemo, useState } from 'react'
import { Expense, fetchExpenses, createExpense, deleteExpense, updateExpense } from '../api'
import { useAuth } from '../context/AuthContext'

const monthNames = Array.from({ length: 12 }, (_, i) => {
  const name = new Date(0, i).toLocaleString('pt-BR', { month: 'long' })
  return name.charAt(0).toUpperCase() + name.slice(1)
})

export default function Dashboard() {
  const { user, logout } = useAuth()
  const months = useMemo(() => monthNames, [])
  const today = new Date()
  const currentMonthIndex = today.getMonth()
  const currentMonth = months[currentMonthIndex]
  const currentYear = today.getFullYear()

  const [expenses, setExpenses] = useState<Expense[]>([])
  const [description, setDescription] = useState('')
  const [value, setValue] = useState('')
  const [month, setMonth] = useState(currentMonth)
  const [year, setYear] = useState(currentYear)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingDescription, setEditingDescription] = useState('')
  const [editingValue, setEditingValue] = useState('')
  const [editingMonth, setEditingMonth] = useState(currentMonth)
  const [editingYear, setEditingYear] = useState(currentYear)

  // top-bar add form state
  const [topDescription, setTopDescription] = useState('')
  const [topValue, setTopValue] = useState('')
  const [topType, setTopType] = useState<'gasto' | 'receber' | 'disponivel'>('gasto')
  const [showConfirm, setShowConfirm] = useState(false)
  type Pending = { type: 'gasto' | 'receber' | 'disponivel'; description: string; value: number; month: string; year: number }
  const [pendingAdd, setPendingAdd] = useState<Pending | null>(null)

  // current display month/year
  const [displayMonthIndex, setDisplayMonthIndex] = useState(currentMonthIndex)
  const [displayYear, setDisplayYear] = useState(currentYear)
  const displayMonth = months[displayMonthIndex]

  const filteredExpenses = useMemo(
    () => expenses.filter(expense => expense.month === displayMonth && expense.year === displayYear),
    [expenses, displayMonth, displayYear]
  )

  const gastosThisMonth = filteredExpenses.filter(expense => (expense.type ?? 'gasto') === 'gasto')
  const receberThisMonth = filteredExpenses.filter(expense => expense.type === 'receber')
  const disponivelThisMonth = filteredExpenses.filter(expense => expense.type === 'disponivel')

  const totalGastos = gastosThisMonth.reduce((sum, e) => sum + (e.value || 0), 0)
  const totalReceber = receberThisMonth.reduce((sum, e) => sum + (e.value || 0), 0)
  const totalDisponivel = disponivelThisMonth.reduce((sum, e) => sum + (e.value || 0), 0)
  const totalLiquido = totalDisponivel + totalReceber - totalGastos

  const formatCurrency = (amount: number) =>
    amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const handlePreviousMonth = () => {
    if (displayMonthIndex === 0) {
      setDisplayMonthIndex(11)
      setDisplayYear(displayYear - 1)
    } else {
      setDisplayMonthIndex(displayMonthIndex - 1)
    }
  }

  const handleNextMonth = () => {
    if (displayMonthIndex === 11) {
      setDisplayMonthIndex(0)
      setDisplayYear(displayYear + 1)
    } else {
      setDisplayMonthIndex(displayMonthIndex + 1)
    }
  }

  useEffect(() => {
    fetchExpenses().then(setExpenses)
  }, [])

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!description || !value) return
    const created = await createExpense({ description, value: Number(value), month, year, type: 'gasto' })
    setExpenses(prev => [...prev, created])
    setDescription('')
    setValue('')
  }

  async function handleDelete(id: string) {
    await deleteExpense(id)
    setExpenses(prev => prev.filter(expense => expense.id !== id))
  }

  function startEdit(expense: Expense) {
    setEditingId(expense.id)
    setEditingDescription(expense.description)
    setEditingValue(String(expense.value))
    setEditingMonth(expense.month)
    setEditingYear(expense.year || currentYear)
  }

  function cancelEdit() {
    setEditingId(null)
  }

  async function saveEdit(id: string) {
    const existing = expenses.find(e => e.id === id)
    const updated = await updateExpense(id, {
      description: editingDescription,
      value: Number(editingValue),
      month: editingMonth,
      year: editingYear,
      type: existing?.type
    })
    setExpenses(prev => prev.map(expense => expense.id === id ? updated : expense))
    setEditingId(null)
  }

  function handleLogout() {
    logout()
    window.location.href = '/'
  }

  return (
    <div style={{
      background: '#f4f4f4',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        background: 'white',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div>
          <h1 style={{ margin: '0 0 4px 0' }}>Controle Financeiro</h1>
          {user && <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>Olá, {user.name}!</p>}
        </div>
        <button
          onClick={handleLogout}
          style={{
            padding: '10px 16px',
            background: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Sair
        </button>
      </div>

      {/* Top bar: adicionar novo item (gasto / receber / disponível) */}
      <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'center' }}>
        <form onSubmit={(e) => { e.preventDefault(); if (!topDescription || !topValue) return; setPendingAdd({ type: topType, description: topDescription, value: Number(topValue), month: displayMonth, year: displayYear }); setShowConfirm(true); }} style={{ display: 'flex', gap: 8, alignItems: 'center', width: '100%', maxWidth: 900 }}>
          <input
            placeholder="Descrição"
            value={topDescription}
            onChange={e => setTopDescription(e.target.value)}
            style={{ flex: 1, padding: '8px', borderRadius: 6, border: '1px solid #ddd' }}
          />
          <input
            placeholder="Valor"
            type="number"
            value={topValue}
            onChange={e => setTopValue(e.target.value)}
            style={{ width: 120, padding: '8px', borderRadius: 6, border: '1px solid #ddd' }}
          />
          <select value={topType} onChange={e => setTopType(e.target.value as any)} style={{ padding: '8px', borderRadius: 6 }}>
            <option value="gasto">Gasto</option>
            <option value="receber">Valor a receber</option>
            <option value="disponivel">Disponível em conta</option>
          </select>
          <button type="submit" style={{ padding: '8px 12px', borderRadius: 6, background: topType === 'gasto' ? '#dc2626' : topType === 'receber' ? '#0369a1' : '#16a34a', color: 'white', border: 'none' }}>Adicionar</button>
        </form>
      </div>
      {showConfirm && pendingAdd && (
        <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)' }}>
          <div style={{ background: 'white', padding: 20, borderRadius: 8, width: 420 }}>
            <h3>Confirmar inclusão</h3>
            <p style={{ marginTop: 8 }}><strong>Tipo:</strong> {pendingAdd.type}</p>
            <p style={{ marginTop: 4 }}><strong>Descrição:</strong> {pendingAdd.description}</p>
            <p style={{ marginTop: 4 }}><strong>Valor:</strong> {formatCurrency(pendingAdd.value)}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button onClick={() => { setShowConfirm(false); setPendingAdd(null); }} style={{ padding: '8px 12px', borderRadius: 6 }}>Cancelar</button>
              <button onClick={async () => {
                if (!pendingAdd) return
                const created = await createExpense({ description: pendingAdd.description, value: pendingAdd.value, month: pendingAdd.month, year: pendingAdd.year, type: pendingAdd.type })
                setExpenses(prev => [...prev, created])
                setShowConfirm(false)
                setPendingAdd(null)
                setTopDescription('')
                setTopValue('')
              }} style={{ padding: '8px 12px', borderRadius: 6, background: '#111827', color: 'white', border: 'none' }}>Confirmar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, justifyContent: 'center' }}>
        <button onClick={handlePreviousMonth}>« Mês anterior</button>
        <div style={{ fontWeight: 'bold', fontSize: 18, minWidth: '200px', textAlign: 'center' }}>{displayMonth} — {displayYear}</div>
        <button onClick={handleNextMonth}>Próximo mês »</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{
          background: 'white',
          padding: '16px',
          borderRadius: '12px',
          minHeight: '360px',
          maxWidth: '500px',
          width: '100%'
        }}>
          <h2>{displayMonth} — {displayYear}</h2>

          {/* Resumo dos totais (não são cards fixos) */}
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ color: '#7f1d1d' }}>Gastos cadastrados: <strong>{formatCurrency(totalGastos)}</strong></div>
            <div style={{ color: '#035388' }}>Valores a receber: <strong>{formatCurrency(totalReceber)}</strong></div>
            <div style={{ color: '#14532d' }}>Disponível em conta: <strong>{formatCurrency(totalDisponivel)}</strong></div>
            <div style={{ color: '#0f172a' }}>Total líquido: <strong>{formatCurrency(totalLiquido)}</strong></div>
          </div>

          {/* Lista agrupada: gastos -> receber -> disponível */}
          {gastosThisMonth.map(expense => (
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{expense.description}</strong>
                    <div style={{ color: '#444' }}>{formatCurrency(expense.value)}</div>
                  </div>
                  <div>
                    <button type="button" onClick={() => startEdit(expense)} style={{ marginRight: 8 }}>Editar</button>
                    <button type="button" onClick={() => handleDelete(expense.id)} style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer' }}>Excluir</button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {receberThisMonth.map(expense => (
            <div key={expense.id} style={{
              background: '#e0f2fe',
              padding: '12px',
              borderRadius: '10px',
              marginBottom: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{expense.description}</strong>
                  <div style={{ color: '#444' }}>{formatCurrency(expense.value)}</div>
                </div>
                <div>
                  <button type="button" onClick={() => startEdit(expense)} style={{ marginRight: 8 }}>Editar</button>
                  <button type="button" onClick={() => handleDelete(expense.id)} style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer' }}>Excluir</button>
                </div>
              </div>
            </div>
          ))}

          {disponivelThisMonth.map(expense => (
            <div key={expense.id} style={{
              background: '#dcfce7',
              padding: '12px',
              borderRadius: '10px',
              marginBottom: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{expense.description}</strong>
                  <div style={{ color: '#444' }}>{formatCurrency(expense.value)}</div>
                </div>
                <div>
                  <button type="button" onClick={() => startEdit(expense)} style={{ marginRight: 8 }}>Editar</button>
                  <button type="button" onClick={() => handleDelete(expense.id)} style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer' }}>Excluir</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
