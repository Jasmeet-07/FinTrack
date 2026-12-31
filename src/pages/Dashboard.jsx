import { useState } from 'react'
import { ArrowDownLeft, ArrowRight, ArrowUpRight, BadgeIndianRupee, CalendarDays, CirclePlus, CreditCard, Sparkles, Wallet } from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import StatCard from '../components/StatCard.jsx'
import TransactionTable from '../components/TransactionTable.jsx'
import BudgetCard from '../components/BudgetCard.jsx'
import { budgets, monthlyData, spendingCategories } from '../data/demoData.js'
import { useFinance } from '../context/useFinance.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { filterTransactions } from '../utils/filterTransactions.js'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>{label}</strong>{payload.map((item) => <div key={item.dataKey}><i style={{ background: item.color }} />{item.name}<b>{formatCurrency(item.value)}</b></div>)}</div>
}

function SpendingTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>{payload[0].name}</strong><div><i style={{ background: payload[0].payload.color }} />{formatCurrency(payload[0].value)}<b>{Math.round(payload[0].percent * 100)}%</b></div></div>
}

function currentDate() {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export default function Dashboard({ onAddTransaction, onNavigate, search, period, notify }) {
  const { transactions, mode } = useFinance()
  const isDemo = mode === 'demo'
  const [emergencySaved, setEmergencySaved] = useState(40000)
  const visibleTransactions = filterTransactions(transactions, search, 'All', period)
  const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0)
  const balance = income - expenses
  const savings = Math.max(0, balance)
  const monthlyExpenses = isDemo ? spendingCategories.reduce((total, category) => total + category.amount, 0) : 0
  function contributeToEmergencyFund() {
    const contribution = Number(window.prompt('How much would you like to add to your emergency fund?'))
    if (!Number.isFinite(contribution) || contribution <= 0) {
      if (contribution !== 0) notify('Enter a valid contribution amount.')
      return
    }
    setEmergencySaved((current) => Math.min(100000, current + contribution))
    notify('Your emergency fund is one step closer.')
  }
  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div><span className="eyebrow"><span className="live-dot" /> {isDemo ? 'DEMO MODE · SAMPLE DATA' : 'YOUR MONEY AT A GLANCE'}</span><h2>{isDemo ? 'Good evening, Jordan' : 'Welcome to FinTrack'} <span className="wave">✳</span></h2><p>{isDemo ? "Here's what's happening with your sample money today." : 'Add your first transaction to start understanding your spending.'}</p></div>
        <div className="today-pill"><CalendarDays size={15} />{currentDate()}</div>
      </section>
      <section className="stats-grid" aria-label="Financial summary">
        <StatCard title="Total balance" value={formatCurrency(isDemo ? 245680 : balance)} change={isDemo ? '12.8%' : undefined} tone="positive" icon={Wallet} detail={isDemo ? 'vs. last month' : 'all time'} />
        <StatCard title="Total income" value={formatCurrency(isDemo ? 85000 : income)} change={isDemo ? '8.4%' : undefined} tone="positive" icon={ArrowDownLeft} detail={isDemo ? 'vs. last month' : 'all time'} />
        <StatCard title="Total expenses" value={formatCurrency(isDemo ? 32450 : expenses)} change={isDemo ? '4.2%' : undefined} tone={isDemo ? 'negative' : 'positive'} icon={ArrowUpRight} detail={isDemo ? 'vs. last month' : 'all time'} />
        <StatCard title="Savings" value={formatCurrency(isDemo ? 52550 : savings)} change={isDemo ? '15.6%' : undefined} tone="positive" icon={BadgeIndianRupee} detail={isDemo ? 'vs. last month' : 'all time'} />
      </section>
      <section className="charts-grid">
        <article className="panel income-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR CASH FLOW</span><h3>Income vs. expenses</h3></div><div className="legend"><span><i className="legend-lime" />Income</span><span><i className="legend-gray" />Expenses</span></div></div>
          <div className="chart-summary"><strong>₹8,52,000</strong><span>total income this year</span><span className="chart-growth">↗ 8.4%</span></div>
          <div className="area-chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={isDemo ? monthlyData : []} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b7ef68" stopOpacity={0.24} /><stop offset="95%" stopColor="#b7ef68" stopOpacity={0} /></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#879487" stopOpacity={0.17} /><stop offset="95%" stopColor="#879487" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="#252b27" strokeDasharray="3 5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#778078', fontSize: 11 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#778078', fontSize: 10 }} tickFormatter={(value) => `₹${value / 1000}k`} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="income" name="Income" stroke="#b7ef68" strokeWidth={2.2} fill="url(#incomeFill)" activeDot={{ r: 4, strokeWidth: 0, fill: '#d3ffa0' }} />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#7e8d80" strokeWidth={1.8} fill="url(#expenseFill)" activeDot={{ r: 4, strokeWidth: 0, fill: '#aab6ab' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-bottom"><span><i className="legend-lime" />INCOME</span><span>↑ 8.4% from last year</span></div>
        </article>
        <article className="panel spending-panel">
          <div className="panel-heading"><div><span className="eyebrow">WHERE IT GOES</span><h3>Expense breakdown</h3></div><span className="more-mark" aria-hidden="true">···</span></div>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={isDemo ? spendingCategories : []} dataKey="amount" nameKey="name" innerRadius={69} outerRadius={93} paddingAngle={3} stroke="none" cornerRadius={4}>{(isDemo ? spendingCategories : []).map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie>{isDemo && <Tooltip content={<SpendingTooltip />} />}</PieChart>
            </ResponsiveContainer>
            <div className="donut-center"><small>TOTAL SPENT</small><strong>{formatCurrency(monthlyExpenses)}</strong><span>this month</span></div>
          </div>
          <div className="category-legend">{spendingCategories.map((category) => <div key={category.name}><span><i style={{ background: category.color }} />{category.name}</span><strong>{Math.round(category.amount / monthlyExpenses * 100)}%</strong></div>)}</div>
        </article>
      </section>
      <section className="lower-grid">
        <article className="panel recent-panel">
          <div className="panel-heading"><div><span className="eyebrow">THE LATEST</span><h3>Recent transactions</h3></div><button className="text-link" onClick={() => onNavigate('Transactions')}>View all <ArrowRight size={14} /></button></div>
          <TransactionTable transactions={visibleTransactions} compact />
        </article>
        <div className="right-stack">
          <article className="panel budget-panel">
            <div className="panel-heading"><div><span className="eyebrow">A LITTLE STRUCTURE</span><h3>Budget overview</h3></div><button className="text-link" onClick={() => onNavigate('Budgets')}>See all <ArrowRight size={14} /></button></div>
            <div className="budget-list">{isDemo ? budgets.map((budget) => <BudgetCard key={budget.name} budget={budget} />) : <div className="empty-hint">No budgets created</div>}</div>
            <div className="budget-total"><span>Monthly budget used</span><strong>64%</strong></div>
          </article>
          <article className="goal-highlight">
            <div className="goal-highlight-top"><span><Sparkles size={15} /> A GOAL IN SIGHT</span><span className="goal-tag">40% there</span></div>
            <div className="goal-highlight-main"><div><h3>Emergency fund</h3><p>One step closer to peace of mind.</p></div><div className="goal-mini-icon"><CreditCard size={19} /></div></div>
            <div className="goal-highlight-amount"><strong>{formatCurrency(emergencySaved)}</strong><span>of ₹1,00,000</span></div>
            <div className="progress-track"><span style={{ width: `${emergencySaved / 1000}%` }} /></div>
            <button className="goal-action" onClick={contributeToEmergencyFund}><CirclePlus size={14} /> Add to this goal</button>
          </article>
        </div>
      </section>
      <section className="quick-actions-panel">
        <div><span className="eyebrow">MAKE IT COUNT</span><h3>Little things, well managed.</h3><p>Stay on top of your money with a few quick actions.</p></div>
        <div className="quick-actions">
          <button onClick={onAddTransaction}><span className="quick-icon"><ArrowUpRight size={17} /></span><span><strong>Log an expense</strong><small>Record where it went</small></span><ArrowRight size={15} /></button>
          <button onClick={() => onNavigate('Analytics')}><span className="quick-icon"><BarChart3Icon /></span><span><strong>Check your report</strong><small>Your month in review</small></span><ArrowRight size={15} /></button>
        </div>
      </section>
    </div>
  )
}

function BarChart3Icon() {
  return <span className="tiny-bars"><i /><i /><i /></span>
}
