import { useState } from 'react'
import { ArrowRight, CalendarClock, CirclePlus, Heart, Lightbulb, Repeat2, Sparkles } from 'lucide-react'
import GoalCard from '../components/GoalCard.jsx'
import { goals as initialGoals } from '../data/demoData.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { useFinance } from '../context/useFinance.js'

export default function Goals({ notify }) {
  const { mode } = useFinance()
  const [goals, setGoals] = useState(mode === 'demo' ? initialGoals : [])
  function addGoal() {
    const name = window.prompt('What are you saving for?')
    if (!name?.trim()) return
    const target = Number(window.prompt('How much would you like to save?'))
    if (!Number.isFinite(target) || target <= 0) { notify('Enter a valid savings target to continue.'); return }
    setGoals((current) => [...current, { name: name.trim(), saved: 0, target, due: 'Whenever you are ready', icon: 'shield', color: '#b7ef68' }])
    notify('Your new savings goal is ready.')
  }
  function contributeToGoal(goalName) {
    const contribution = Number(window.prompt(`How much would you like to add to ${goalName}?`))
    if (!Number.isFinite(contribution) || contribution <= 0) {
      if (contribution !== 0) notify('Enter a valid contribution amount.')
      return
    }
    setGoals((current) => current.map((goal) => goal.name === goalName
      ? { ...goal, saved: Math.min(goal.target, goal.saved + contribution) }
      : goal))
    notify(`Your ${goalName} goal is one step closer.`)
  }
  const saved = goals.reduce((sum, goal) => sum + goal.saved, 0)
  const target = goals.reduce((sum, goal) => sum + goal.target, 0)
  return (
    <div className="subpage">
      <section className="goals-hero"><div className="goals-hero-copy"><span className="eyebrow"><Sparkles size={13} /> THE GOOD STUFF AHEAD</span><h2>Make room for what matters.</h2><p>Big plans become real one little step at a time.</p><button className="primary-button" onClick={addGoal}><CirclePlus size={16} /> Create a savings goal</button></div><div className="goals-hero-ring"><div><Heart size={20} /><strong>{goals.length}</strong><small>dreams in progress</small></div></div></section>
      <div className="goal-total-row"><div><span className="eyebrow">YOUR SAVINGS JOURNEY</span><h3>Looking good, Jordan.</h3><p>You're making progress on {goals.length} thoughtful plans.</p></div><div className="goal-total-amount"><strong>{formatCurrency(saved)}</strong><small>saved of {formatCurrency(target)} goal total</small></div></div>
      <section className="goal-grid">{goals.map((goal) => <GoalCard key={goal.name} goal={goal} onContribute={() => contributeToGoal(goal.name)} />)}</section>
      <section className="recurring-section"><div className="section-title-row"><div><span className="eyebrow">A LITTLE HEADS-UP</span><h3>Coming up soon</h3></div><span className="subdued-caption">Your recurring payments</span></div><div className="recurring-grid"><article className="recurring-card"><div className="recurring-icon rent"><CalendarClock size={17} /></div><div className="recurring-main"><strong>Monthly rent</strong><small>Home · Dec 10</small></div><strong className="recurring-amount">₹18,500</strong><span className="recurring-status">In 3 days</span></article><article className="recurring-card"><div className="recurring-icon sub"><Repeat2 size={17} /></div><div className="recurring-main"><strong>Netflix subscription</strong><small>Entertainment · Dec 15</small></div><strong className="recurring-amount">₹649</strong><span className="recurring-status">In 8 days</span></article><article className="recurring-card"><div className="recurring-icon music"><Repeat2 size={17} /></div><div className="recurring-main"><strong>Spotify Premium</strong><small>Entertainment · Dec 18</small></div><strong className="recurring-amount">₹119</strong><span className="recurring-status">In 11 days</span></article></div></section>
      <section className="insight-strip"><span className="insight-icon"><Lightbulb size={19} /></span><div><strong>A gentle nudge</strong><p>Setting aside even ₹500 a week can help your emergency fund grow faster than you think.</p></div><button onClick={() => notify('A recurring transfer can be configured from your bank app.')}>Sounds good <ArrowRight size={14} /></button></section>
    </div>
  )
}
