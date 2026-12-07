import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, CircleCheck, Fingerprint, LockKeyhole, Plus, Sparkles, Wallet, X } from 'lucide-react'
import { demoCredentials } from '../data/demoCredentials.js'

function Brand() {
  return (
    <span className="welcome-brand">
      <span className="welcome-brand-mark"><i /><i /></span>
      <span>fintrack<span>.</span></span>
    </span>
  )
}

function AuthDialog({ mode, initialDemoCredentials, onClose, onModeChange, onEnterDemo }) {
  const [notice, setNotice] = useState('')
  const [email, setEmail] = useState(initialDemoCredentials ? demoCredentials.email : '')
  const [password, setPassword] = useState(initialDemoCredentials ? demoCredentials.password : '')
  const isSignup = mode === 'signup'

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  function handleSubmit(event) {
    event.preventDefault()
    event.currentTarget.reset()
    setEmail('')
    setPassword('')
    if (!isSignup && email.trim().toLowerCase() === demoCredentials.email && password === demoCredentials.password) {
      onEnterDemo()
      return
    }
    setNotice(isSignup
      ? 'Account creation is not connected yet. Use the public demo login to explore the dashboard.'
      : 'Those details do not match the public demo login. Check the credentials below and try again.')
  }

  function changeMode(nextMode) {
    setEmail('')
    setPassword('')
    setNotice('')
    onModeChange(nextMode)
  }

  return (
    <div className="welcome-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="welcome-auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="welcome-modal-close" onClick={onClose} aria-label="Close sign in"><X size={18} /></button>
        <div className="auth-brand"><Brand /></div>
        <span className="auth-kicker">{isSignup ? 'A FRESH START' : 'GOOD TO HAVE YOU BACK'}</span>
        <h2 id="auth-title">{isSignup ? 'Create your account' : 'Welcome back'}</h2>
        <p className="auth-intro">{isSignup ? 'Your money story starts with a few details.' : 'Sign in to pick up where you left off.'}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && <label>Your name<input name="name" type="text" autoComplete="name" placeholder="Jordan Davis" required /></label>}
          <label>Email / demo ID<input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input name="password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} minLength={isSignup ? 8 : 1} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {!isSignup && <span className="auth-hint">Forgot your password? Password recovery isn't available in this demo.</span>}
          <button className="welcome-primary auth-submit" type="submit">{isSignup ? 'Create account' : 'Sign in'}<ArrowRight size={16} /></button>
        </form>
        {notice && <div className="auth-notice" role="status"><LockKeyhole size={15} /><span>{notice}</span></div>}
        {!isSignup && <div className="demo-credentials"><div><span>PUBLIC DEMO ID</span><code>{demoCredentials.email}</code></div><div><span>DEMO PASSWORD</span><code>{demoCredentials.password}</code></div><button onClick={() => { setEmail(demoCredentials.email); setPassword(demoCredentials.password); setNotice('Demo login details filled in. Select Sign in to continue.') }}>Use demo credentials</button></div>}
        <p className="auth-switch">{isSignup ? 'Already have an account?' : 'New to FinTrack?'} <button onClick={() => changeMode(isSignup ? 'signin' : 'signup')}>{isSignup ? 'Sign in' : 'Create an account'}</button></p>
        <button className="auth-demo-link" onClick={onEnterDemo}>Explore the demo instead <ArrowRight size={14} /></button>
        <p className="auth-privacy"><LockKeyhole size={12} /> No credentials are sent or stored in this demo.</p>
      </section>
    </div>
  )
}

export default function Welcome({ onEnterDemo }) {
  const [authMode, setAuthMode] = useState('')
  const [prefillDemo, setPrefillDemo] = useState(false)

  function openSignIn(useDemoCredentials = false) {
    setPrefillDemo(useDemoCredentials)
    setAuthMode('signin')
  }

  return (
    <main className="welcome-page">
      <header className="welcome-nav">
        <a className="welcome-home" href="#home" aria-label="FinTrack home"><Brand /></a>
        <nav className="welcome-nav-links" aria-label="Welcome navigation">
          <a href="#how-it-helps">How it helps</a>
          <a href="#privacy">Your privacy</a>
        </nav>
        <div className="welcome-nav-actions">
          <button className="welcome-signin" onClick={() => openSignIn()}>Sign in</button>
          <button className="welcome-signup" onClick={() => setAuthMode('signup')}>Get started <ArrowRight size={14} /></button>
        </div>
      </header>

      <section className="welcome-hero" id="home">
        <div className="welcome-copy">
          <div className="welcome-eyebrow"><span className="welcome-eyebrow-dot" /> A CALMER WAY TO MANAGE MONEY</div>
          <h1>Feel good about<br />where it <span>goes.</span></h1>
          <p className="welcome-lede">A little more clarity. A lot less money stress. Meet the personal finance space that helps you make sense of today and plan for what matters next.</p>
          <div className="welcome-hero-actions">
            <button className="welcome-primary" onClick={() => setAuthMode('signup')}>Create your free account <ArrowRight size={16} /></button>
            <button className="welcome-secondary" onClick={() => openSignIn()}>Sign in <ArrowRight size={15} /></button>
          </div>
          <div className="welcome-demo-hint"><span className="demo-hint-icon"><Sparkles size={14} /></span><span><small>PUBLIC DEMO LOGIN</small><strong>{demoCredentials.email} <i>/</i> {demoCredentials.password}</strong></span><button onClick={() => openSignIn(true)}>Use demo login <ArrowRight size={13} /></button></div>
          <button className="welcome-demo-entry" onClick={onEnterDemo}>Or explore the dashboard without signing in <ArrowUpRight size={13} /></button>
          <div className="welcome-reassurance"><span className="reassurance-check"><Check size={12} /></span> No bank connection needed <i /> Just a clearer picture</div>
          <div className="welcome-feature-pills"><span><Check size={11} />Budgets</span><span><Check size={11} />Spending insights</span><span><Check size={11} />Savings goals</span></div>
        </div>

        <div className="welcome-visual" aria-label="Illustrative FinTrack dashboard preview">
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="visual-glow" />
          <article className="preview-card">
            <div className="preview-top"><div className="preview-brand-dot"><Wallet size={15} /></div><div><span>YOUR OVERVIEW</span><strong>Good evening, Jordan</strong></div><button aria-label="Preview menu">···</button></div>
            <div className="preview-balance"><div><span>Total balance</span><button aria-label="Balance options">•••</button></div><strong>₹2,45,680<span>.00</span></strong><small><span>↗ 12.8%</span> compared to last month</small></div>
            <div className="preview-chart-heading"><span>Income vs. expenses</span><small>THIS YEAR⌄</small></div>
            <div className="preview-chart">
              <div className="preview-y-labels"><span>₹80k</span><span>₹40k</span><span>₹0</span></div>
              <svg viewBox="0 0 390 120" preserveAspectRatio="none" role="img" aria-label="Illustrative income and expenses chart">
                <defs><linearGradient id="preview-lime-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b7ef68" stopOpacity=".23" /><stop offset="1" stopColor="#b7ef68" stopOpacity="0" /></linearGradient></defs>
                <path d="M0 75 C25 60 35 65 54 55 S85 65 109 40 S145 55 163 38 S205 54 218 30 S258 46 275 24 S313 38 329 20 S367 32 390 12 L390 120 L0 120Z" fill="url(#preview-lime-fill)" />
                <path d="M0 75 C25 60 35 65 54 55 S85 65 109 40 S145 55 163 38 S205 54 218 30 S258 46 275 24 S313 38 329 20 S367 32 390 12" fill="none" stroke="#b7ef68" strokeWidth="2.5" />
                <path d="M0 92 C26 84 38 89 55 78 S89 88 109 68 S143 83 165 71 S198 84 221 61 S257 77 278 60 S311 73 334 52 S366 68 390 48" fill="none" stroke="#859188" strokeWidth="2" strokeDasharray="5 5" />
              </svg>
              <div className="preview-months"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>
            </div>
            <div className="preview-bottom"><div><span className="preview-category-icon"><CircleCheck size={15} /></span><span><strong>Monthly savings</strong><small>You're building a good habit</small></span></div><strong>₹52,550 <i>↗</i></strong></div>
          </article>
          <div className="float-note note-savings"><span className="float-icon"><Sparkles size={16} /></span><span><small>SAVINGS THIS MONTH</small><strong>Looking up <i>↗ 15.6%</i></strong></span></div>
          <div className="float-note note-safe"><span className="safe-check"><Check size={13} /></span><span><strong>Your data stays yours</strong><small>Private by design</small></span></div>
          <div className="visual-caption"><span /> Sample dashboard · illustrative demo data</div>
        </div>
      </section>

      <section className="welcome-highlights" id="how-it-helps">
        <div className="highlights-intro"><span className="welcome-eyebrow">MONEY, MADE A LITTLE SIMPLER</span><h2>Less guessing.<br /><span>More living.</span></h2></div>
        <article className="highlight-item"><span className="highlight-icon"><Fingerprint size={19} /></span><h3>See the whole picture</h3><p>Bring spending, saving, and goals together in one clear view.</p></article>
        <article className="highlight-item"><span className="highlight-icon amber"><Sparkles size={19} /></span><h3>Make progress feel real</h3><p>Gentle budgets and visible milestones help good habits stick.</p></article>
        <article className="highlight-item" id="privacy"><span className="highlight-icon blue"><LockKeyhole size={19} /></span><h3>Your money stays yours</h3><p>Explore the sample dashboard without linking a bank account.</p></article>
      </section>

      <footer className="welcome-footer"><Brand /><span>Made for a more mindful money life.</span><button onClick={() => setAuthMode('signup')}>Start with FinTrack <Plus size={14} /></button></footer>
      {authMode && <AuthDialog key={authMode} mode={authMode} initialDemoCredentials={prefillDemo} onClose={() => setAuthMode('')} onModeChange={setAuthMode} onEnterDemo={onEnterDemo} />}
    </main>
  )
}
