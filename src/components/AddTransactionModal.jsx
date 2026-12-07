import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react'

const categories = ['Food', 'Shopping', 'Transport', 'Entertainment', 'Bills', 'Health', 'Income', 'Other']
const today = new Date()
const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

export default function AddTransactionModal({ onClose, onSave }) {
  const [type, setType] = useState('expense')
  const [error, setError] = useState('')
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '').trim()
    const amount = Number(form.get('amount'))
    const date = String(form.get('date') || '')
    if (!name || !Number.isFinite(amount) || amount <= 0 || !date) {
      setError('Add a description, a valid amount, and a date.')
      return
    }
    onSave({
      name, amount, date, type, category: String(form.get('category')),
      method: String(form.get('method')),
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header"><div><span className="eyebrow">YOUR MONEY, YOUR WAY</span><h2 id="modal-title">Add transaction</h2><p>Keep track of every little thing.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
        <form onSubmit={submit}>
          <div className="type-toggle" role="group" aria-label="Transaction type">
            <button type="button" className={type === 'expense' ? 'selected expense-selected' : ''} onClick={() => setType('expense')}><ArrowUpRight size={16} /> Expense</button>
            <button type="button" className={type === 'income' ? 'selected income-selected' : ''} onClick={() => setType('income')}><ArrowDownLeft size={16} /> Income</button>
          </div>
          <label className="form-field"><span>Description</span><input name="name" placeholder="e.g. Coffee with friends" autoFocus maxLength="60" required /></label>
          <div className="form-row">
            <label className="form-field"><span>Amount <small>(₹)</small></span><input name="amount" type="number" min="1" step="1" placeholder="0.00" required /></label>
            <label className="form-field"><span>Date</span><input name="date" type="date" defaultValue={localToday} required /></label>
          </div>
          <div className="form-row">
            <label className="form-field"><span>Category</span><select name="category" defaultValue="Food">{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="form-field"><span>Payment method</span><select name="method"><option>UPI</option><option>Cash</option><option>Bank transfer</option><option>Credit card</option><option>Debit card</option></select></label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save transaction</button></div>
        </form>
      </section>
    </div>
  )
}
