import { useCallback, useMemo, useState } from 'react'
import { initialTransactions } from '../data/demoData.js'
import { FinanceContext } from './financeContext.js'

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
  const [transactions, setTransactions] = useState(loadTransactions)

  const addTransaction = useCallback((transaction) => {
    const next = [{ ...transaction, id: `tx-${Date.now()}`, status: 'Completed' }, ...transactions]
    setTransactions(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return true
    } catch (error) {
      console.error('Unable to save demo transactions:', error)
      return false
    }
  }, [transactions])

  const value = useMemo(() => ({ transactions, addTransaction }), [transactions, addTransaction])
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}
