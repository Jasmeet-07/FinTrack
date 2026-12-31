import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Download, Plus, Search, SlidersHorizontal } from 'lucide-react'
import TransactionTable from '../components/TransactionTable.jsx'
import { useFinance } from '../context/useFinance.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { filterTransactions } from '../utils/filterTransactions.js'

export default function Transactions({ onAddTransaction, search, period }) {
  const [typeFilter, setTypeFilter] = useState('All')
  const { transactions, mode, deleteTransaction, updateTransaction } = useFinance()
  const list = useMemo(() => filterTransactions(transactions, search, typeFilter, period), [transactions, search, typeFilter, period])
  const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const expenses = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  return (
    <div className="subpage">
      <div className="transactions-summary">
        <div className="mini-summary-card"><span className="mini-summary-icon income-icon"><ArrowDownLeft size={17} /></span><div><small>Total income</small><strong>{formatCurrency(income)}</strong></div></div>
        <div className="mini-summary-card"><span className="mini-summary-icon expense-icon"><ArrowUpRight size={17} /></span><div><small>Total expenses</small><strong>{formatCurrency(expenses)}</strong></div></div>
        <div className="mini-summary-card"><span className="mini-summary-icon net-icon"><SlidersHorizontal size={17} /></span><div><small>Net cash flow</small><strong>{formatCurrency(income - expenses)}</strong></div></div>
      </div>
      <section className="panel transactions-page-panel">
        <div className="panel-heading transactions-heading"><div><span className="eyebrow">YOUR ACTIVITY</span><h3>All transactions <span className="count-badge">{list.length}</span></h3></div><div className="transaction-controls">
          <div className="table-search"><Search size={15} /><span>{search || 'Search from the top bar'}</span></div>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filter by transaction type"><option>All</option><option>Income</option><option>Expense</option></select>
          <button className="secondary-button export-button" onClick={() => {
            const csv = ['Description,Category,Date,Payment method,Type,Amount', ...list.map((item) => [item.name, item.category, item.date, item.method, item.type, item.amount].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))].join('\n')
            const link = document.createElement('a')
            link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
            link.download = 'fintrack-transactions.csv'
            link.click()
            URL.revokeObjectURL(link.href)
          }}><Download size={15} /> Export</button>
          <button className="primary-button" onClick={onAddTransaction}><Plus size={15} /> Add new</button>
        </div></div>
        <TransactionTable transactions={list} onDelete={async (transaction) => {
          if (!window.confirm(`Delete "${transaction.name}"?`)) return
          const deleted = await deleteTransaction(transaction.id)
          if (!deleted) window.alert('Unable to delete this transaction.')
        }} onEdit={async (transaction) => {
          const name = window.prompt('Description', transaction.name)?.trim()
          if (!name) return
          const amount = Number(window.prompt('Amount', String(transaction.amount)))
          if (!Number.isFinite(amount) || amount <= 0) { window.alert('Enter a valid amount.'); return }
          const updated = await updateTransaction(transaction.id, { ...transaction, name, amount })
          if (!updated) window.alert('Unable to update this transaction.')
        }} />
        {!list.length && <div className="empty-hint">Try adjusting your filters or add a new transaction.</div>}
      </section>
      <p className="demo-disclaimer">{mode === 'demo' ? 'DEMO MODE · Illustrative demo data · Nothing here is connected to a bank account.' : 'Private account data · Only visible to you.'}</p>
    </div>
  )
}
