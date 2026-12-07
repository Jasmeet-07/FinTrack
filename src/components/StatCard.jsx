import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export default function StatCard({ title, value, change, tone, icon: Icon, detail }) {
  const positive = tone !== 'negative'
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-title">{title}</span>
        <span className={`stat-icon ${tone || ''}`}><Icon size={18} strokeWidth={1.8} /></span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">
        <span className={`trend-pill ${positive ? 'trend-up' : 'trend-down'}`}>
          {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{change}
        </span>
        <span className="stat-detail">{detail || 'vs. last month'}</span>
      </div>
    </article>
  )
}
