import { useState } from 'react'
import { Bell, Check, ChevronRight, CircleHelp, Globe2, LockKeyhole, Moon, ShieldCheck, UserRound } from 'lucide-react'

const initialPreferences = { 'Weekly spending summary': true, 'Budget reminders': true, 'Goal milestones': false, 'Recurring payment alerts': true }

export default function Settings({ notify }) {
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = window.localStorage.getItem('fintrack-demo-preferences')
      return saved ? { ...initialPreferences, ...JSON.parse(saved) } : initialPreferences
    } catch (error) {
      console.error('Unable to load saved demo preferences:', error)
      return initialPreferences
    }
  })
  const [saved, setSaved] = useState(false)
  function toggle(key) {
    setSaved(false)
    setPreferences((current) => ({ ...current, [key]: !current[key] }))
  }
  function save() {
    try {
      window.localStorage.setItem('fintrack-demo-preferences', JSON.stringify(preferences))
      setSaved(true)
      notify('Your preferences have been saved.')
    } catch (error) {
      console.error('Unable to save demo preferences:', error)
      notify('Could not save your preferences. Check your browser storage settings.')
    }
  }
  return (
    <div className="subpage settings-page">
      <section className="settings-profile panel"><div className="settings-avatar">JD</div><div><span className="eyebrow">YOUR ACCOUNT</span><h2>Jordan Davis</h2><p>jordan@email.com · Personal plan</p></div><button className="secondary-button" onClick={() => notify('Profile editing is ready for your account setup.')}>Edit profile</button></section>
      <div className="settings-columns"><div className="settings-main">
        <section className="panel settings-panel"><div className="panel-heading"><div><span className="eyebrow">MAKE IT YOURS</span><h3>Preferences</h3></div></div><div className="settings-row"><span className="settings-row-icon"><Moon size={17} /></span><div className="settings-row-copy"><strong>Appearance</strong><small>Dark mode · Easy on the eyes</small></div><span className="preference-pill">Dark</span></div><div className="settings-row"><span className="settings-row-icon"><Globe2 size={17} /></span><div className="settings-row-copy"><strong>Language & region</strong><small>Currency and date preferences</small></div><span className="preference-pill">English · INR</span></div></section>
        <section className="panel settings-panel"><div className="panel-heading"><div><span className="eyebrow">JUST THE RIGHT AMOUNT</span><h3>Notifications</h3></div><Bell size={17} className="muted-icon" /></div>{Object.entries(preferences).map(([label, checked]) => <div className="settings-row" key={label}><div className="settings-row-copy"><strong>{label}</strong><small>{label === 'Weekly spending summary' ? 'A thoughtful recap every Monday.' : label === 'Budget reminders' ? 'A heads-up before a category limit.' : label === 'Goal milestones' ? 'Celebrate when you reach a goal.' : 'Never miss an upcoming bill.'}</small></div><button role="switch" aria-checked={checked} className={`switch ${checked ? 'on' : ''}`} onClick={() => toggle(label)} aria-label={label}><span /></button></div>)}<div className="settings-save"><button className="primary-button" onClick={save}>{saved && <Check size={15} />}{saved ? 'Saved' : 'Save preferences'}</button></div></section>
      </div><aside className="settings-side"><section className="panel security-panel"><span className="settings-side-icon"><ShieldCheck size={19} /></span><span className="eyebrow">PEACE OF MIND</span><h3>Your money stays yours.</h3><p>This demo uses sample data stored only in this browser. No bank accounts connected.</p><div className="security-info"><LockKeyhole size={15} /><span>Private by design</span><Check size={14} /></div></section><section className="panel settings-links"><button onClick={() => notify('Account security settings are ready to configure.')}><UserRound size={16} /><span>Account & security</span><ChevronRight size={15} /></button><button onClick={() => window.open('mailto:hello@fintrack.app')}><CircleHelp size={16} /><span>Help & support</span><ChevronRight size={15} /></button></section></aside></div>
    </div>
  )
}
