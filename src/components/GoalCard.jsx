import { ShieldCheck, Laptop, Plane } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency.js'

const icons = { shield: ShieldCheck, laptop: Laptop, plane: Plane }

export default function GoalCard({ goal, compact = false, onContribute }) {
  const Icon = icons[goal.icon] || ShieldCheck
  const percent = Math.min(100, Math.round((goal.saved / goal.target) * 100))
  return (
    <article className={`goal-card ${compact ? 'goal-card-compact' : ''}`}>
      <div className="goal-top"><span className="goal-icon" style={{ color: goal.color, background: `${goal.color}16` }}><Icon size={18} /></span><span className="goal-due">Target {goal.due}</span><span className="mini-arrow" aria-hidden="true">↗</span></div>
      <h3>{goal.name}</h3>
      <p className="goal-amount"><strong>{formatCurrency(goal.saved)}</strong><span> of {formatCurrency(goal.target)}</span></p>
      <div className="progress-track goal-progress"><span style={{ width: `${percent}%`, background: goal.color }} /></div>
      <div className="goal-progress-caption"><span>{percent}% completed</span><span>{formatCurrency(goal.target - goal.saved)} to go</span></div>
      {onContribute && <button className="goal-card-action" onClick={onContribute}>Add savings</button>}
    </article>
  )
}
