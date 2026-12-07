import { ShoppingBag, CarFront, Utensils, ReceiptText } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency.js'

const icons = { utensils: Utensils, shopping: ShoppingBag, car: CarFront, bills: ReceiptText }

export default function BudgetCard({ budget }) {
  const Icon = icons[budget.icon] || ReceiptText
  const percent = Math.min(100, Math.round((budget.spent / budget.limit) * 100))
  return (
    <div className="budget-row">
      <div className="budget-row-head"><span className="budget-name"><span className="budget-icon" style={{ color: budget.color }}><Icon size={16} /></span>{budget.name}</span><span className="mini-arrow" aria-hidden="true">↗</span></div>
      <div className="progress-track"><span style={{ width: `${percent}%`, background: budget.color }} /></div>
      <div className="budget-meta"><span>{formatCurrency(budget.spent)} <span className="muted">spent</span></span><span>{formatCurrency(budget.limit)} <span className="muted">limit</span></span></div>
    </div>
  )
}
