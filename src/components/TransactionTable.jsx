import { ArrowDownLeft, ArrowUpRight, CircleEllipsis, ShoppingBag, Utensils, CarFront, Clapperboard, ReceiptText, BriefcaseBusiness, CircleDollarSign } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency.js'

const categoryIcons = {
  Income: BriefcaseBusiness, Shopping: ShoppingBag, Food: Utensils,
  Transport: CarFront, Entertainment: Clapperboard, Bills: ReceiptText,
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function TransactionTable({ transactions, compact = false, onDelete, onEdit }) {
  return (
    <div className="table-scroll">
      <table className="transactions-table">
        <thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>PAYMENT METHOD</th><th>AMOUNT</th><th>STATUS</th></tr></thead>
        <tbody>
          {transactions.length ? transactions.slice(0, compact ? 5 : undefined).map((transaction) => {
            const Icon = categoryIcons[transaction.category] || CircleDollarSign
            const income = transaction.type === 'income'
            return (
              <tr key={transaction.id}>
                <td><div className="transaction-name-cell"><span className={`transaction-icon ${income ? 'income-icon' : ''}`}><Icon size={16} /></span><strong>{transaction.name}</strong></div></td>
                <td><span className="category-label">{transaction.category}</span></td>
                <td className="date-cell">{formatDate(transaction.date)}</td>
                <td className="method-cell">{transaction.method}</td>
                <td className={`amount-cell ${income ? 'income-amount' : ''}`}><span>{income ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}</span>{income ? '+' : '−'}{formatCurrency(transaction.amount)}</td>
                <td>{(onDelete || onEdit) && !compact ? <span className="table-actions">{onEdit && <button className="text-link" type="button" onClick={() => onEdit(transaction)}>Edit</button>}{onDelete && <button className="text-link" type="button" onClick={() => onDelete(transaction)}>Delete</button>}</span> : <span className={`status-badge ${transaction.status === 'Pending' ? 'pending' : ''}`}><i />{transaction.status}</span>}</td>
              </tr>
            )
          }) : <tr><td className="empty-table" colSpan="6"><CircleEllipsis size={18} /> No transactions match your search.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}
