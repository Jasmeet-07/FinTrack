import { useState } from 'react'
import { CirclePlus, Ellipsis, Lightbulb, PieChart, TrendingUp } from 'lucide-react'
import BudgetCard from '../components/BudgetCard.jsx'
import { budgets as initialBudgets } from '../data/demoData.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { useFinance } from '../context/useFinance.js'

export default function Budgets({ notify }) {
  const { mode } = useFinance()
  const [items, setItems] = useState(mode === 'demo' ? initialBudgets : [])
  function addBudget() {
    const name = window.prompt('What would you like to budget for?')
    if (!name?.trim()) return
    const limit = Number(window.prompt('Set a monthly limit in rupees:'))
    if (!Number.isFinite(limit) || limit <= 0) { notify('Enter a valid budget limit to continue.'); return }
    setItems((current) => [...current, { name: name.trim(), spent: 0, limit, color: '#91a5a1', icon: 'bills' }])
    notify('New monthly budget created.')
  }
  const spent = items.reduce((sum, item) => sum + item.spent, 0)
  const limit = items.reduce((sum, item) => sum + item.limit, 0)
  return (
    <div className="subpage">
      <section className="budget-hero"><div><span className="eyebrow">DECEMBER 2026</span><h2>A plan that feels good.</h2><p>You're doing a lovely job keeping your spending intentional.</p></div><button className="primary-button" onClick={addBudget}><CirclePlus size={16} /> Create a budget</button></section>
      <section className="budget-stats-grid"><article className="budget-stat"><span className="budget-stat-icon"><PieChart size={17} /></span><small>Total budget</small><strong>{formatCurrency(limit)}</strong><span className="budget-stat-sub">Across {items.length} categories</span></article><article className="budget-stat"><span className="budget-stat-icon green"><TrendingUp size={17} /></span><small>Spent so far</small><strong>{formatCurrency(spent)}</strong><span className="budget-stat-sub">{limit ? Math.round(spent / limit * 100) : 0}% of your monthly plan</span></article><article className="budget-stat"><span className="budget-stat-icon amber"><Lightbulb size={17} /></span><small>Left to spend</small><strong>{formatCurrency(Math.max(0, limit - spent))}</strong><span className="budget-stat-sub">You've got this</span></article></section>
      <section className="panel budget-detail-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR MONTHLY PLAN</span><h3>Category budgets</h3></div><button className="secondary-button" onClick={() => notify('Budget view set to December 2026.')}>December 2026 <Ellipsis size={15} /></button></div><div className="budget-detail-list">{items.map((budget) => <BudgetCard key={budget.name} budget={budget} />)}</div></section>
      <section className="insight-strip"><span className="insight-icon"><Lightbulb size={19} /></span><div><strong>A small win worth noticing</strong><p>You've spent less on dining this month than you did in November. That adds up!</p></div></section>
    </div>
  )
}
