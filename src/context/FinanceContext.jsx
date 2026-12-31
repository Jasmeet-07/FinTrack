import { useCallback, useMemo, useState } from 'react'
import { initialTransactions } from '../data/demoData.js'
import { FinanceContext } from './financeContext.js'
import api from '../services/api.js'

const STORAGE_KEY = 'fintrack-demo-transactions'

function loadTransactions() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return initialTransactions
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialTransactions
  } catch (error) {
    console.error('Unable to load saved demo transactions:', error)
    return initialTransactions
  }
}

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState([])
  const [mode, setModeState] = useState('demo')

  const setMode = useCallback(async (nextMode) => {
    setModeState(nextMode)
    if (nextMode === 'demo') {
      setTransactions(loadTransactions())
      return
    }
    try {
      const { data } = await api.get('/transactions')
      setTransactions(data.transactions || [])
    } catch (error) {
      console.error('Unable to load personal transactions:', error)
      setTransactions([])
    }
  }, [])

  const addTransaction = useCallback((transaction) => {
    const next = [{ ...transaction, id: `tx-${Date.now()}`, status: 'Completed' }, ...transactions]
    if (mode === 'demo') {
      setTransactions(next)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        return true
      } catch (error) {
        console.error('Unable to save demo transactions:', error)
        return false
      }
    }
    return api.post('/transactions', transaction)
      .then(({ data }) => {
        setTransactions((current) => [data.transaction, ...current])
        return true
      })
      .catch((error) => {
        console.error('Unable to save transaction:', error)
        return false
      })
  }, [transactions, mode])

  const deleteTransaction = useCallback(async (id) => {
    if (mode === 'demo') {
      const next = transactions.filter((transaction) => transaction.id !== id)
      setTransactions(next)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return true
    }
    try {
      await api.delete(`/transactions/${id}`)
      setTransactions((current) => current.filter((transaction) => transaction.id !== id))
      return true
    } catch (error) {
      console.error('Unable to delete transaction:', error)
      return false
    }
  }, [transactions, mode])

  const updateTransaction = useCallback(async (id, transaction) => {
    if (mode === 'demo') {
      setTransactions((current) => current.map((item) => item.id === id ? { ...item, ...transaction } : item))
      return true
    }
    try {
      const { data } = await api.put(`/transactions/${id}`, transaction)
      setTransactions((current) => current.map((item) => item.id === id ? data.transaction : item))
      return true
    } catch (error) {
      console.error('Unable to update transaction:', error)
      return false
    }
  }, [mode])

  const value = useMemo(() => ({ transactions, mode, setMode, addTransaction, updateTransaction, deleteTransaction }), [transactions, mode, setMode, addTransaction, updateTransaction, deleteTransaction])
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}
