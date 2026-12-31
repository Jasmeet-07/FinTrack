import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, CircleCheck, Eye, EyeOff, Fingerprint, LockKeyhole, Plus, Sparkles, Wallet, X } from 'lucide-react'
import { demoCredentials } from '../data/demoCredentials.js'
import api from '../services/api.js'

function Brand() {
  return (
    <span className="welcome-brand">
      <span className="welcome-brand-mark"><i /><i /></span>
      <span>fintrack<span>.</span></span>
    </span>
  )
}

function AuthDialog({ mode, onClose, onModeChange, onEnterDemo, onAuthenticated }) {
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [captchaToken, setCaptchaToken] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [resetCode, setResetCode] = useState('')
  const [pendingVerification, setPendingVerification] = useState(null)
  const isSignup = mode === 'signup'
  const isVerify = mode === 'verify'
  const isForgot = mode === 'forgot'
  const isReset = mode === 'reset'

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  useEffect(() => {
    if (mode !== 'signin' || !import.meta.env.VITE_TURNSTILE_SITE_KEY) return
    let widgetId
    let cancelled = false
    const container = document.getElementById('turnstile-widget')
    if (container) container.replaceChildren()
    const renderWidget = () => {
      if (cancelled || !container || widgetId || !window.turnstile) return
      container.replaceChildren()
      widgetId = window.turnstile.render(container, {
        sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
        callback: setCaptchaToken,
        'expired-callback': () => setCaptchaToken(''),
        'error-callback': () => setCaptchaToken(''),
      })
      window.__fintrackTurnstileWidgetId = widgetId
    }
    const existing = document.getElementById('turnstile-script')
    if (existing && window.turnstile) renderWidget()
    else if (existing) existing.addEventListener('load', renderWidget)
    else {
      const script = document.createElement('script')
      script.id = 'turnstile-script'
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
      script.async = true
      script.onload = renderWidget
      document.head.appendChild(script)
    }
    return () => {
      cancelled = true
      if (widgetId && window.turnstile?.remove) window.turnstile.remove(widgetId)
      if (window.__fintrackTurnstileWidgetId === widgetId) {
        delete window.__fintrackTurnstileWidgetId
      }
    }
  }, [mode])

  function changeMode(nextMode) {
    setNotice('')
    setError('')
    onModeChange(nextMode)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')
    setError('')
    setLoading(true)
    try {
      if (isSignup) {
        if (!email.trim() && !mobile.trim()) throw new Error('Provide an email address or mobile number.')
        if (password !== confirmPassword) throw new Error('Passwords do not match.')
        const { data } = await api.post('/auth/register', {
          fullName, email, mobile, countryCode: '+91', password, confirmPassword, termsAccepted,
        })
        setPendingVerification({ email: Boolean(data.verification.email), mobile: Boolean(data.verification.mobile), mockMode: data.verification.mockMode })
        onModeChange('verify')
      } else if (isVerify) {
        if (pendingVerification?.email) await api.post('/auth/verify-email', { email, code: verificationCode })
        else await api.post('/auth/verify-mobile', { mobile: mobile.startsWith('+91') ? mobile : `+91${mobile}`, code: verificationCode })
        setNotice('Contact verified. You can now sign in.')
        setTimeout(() => changeMode('signin'), 700)
      } else if (isForgot) {
        await api.post('/auth/forgot-password', { identifier })
        setNotice('If the account exists, reset instructions were sent.')
        setTimeout(() => changeMode('reset'), 700)
      } else if (isReset) {
        await api.post('/auth/reset-password', { identifier, code: resetCode, password })
        setNotice('Password reset successfully.')
        setTimeout(() => changeMode('signin'), 700)
      } else {
        if (!import.meta.env.VITE_TURNSTILE_SITE_KEY) throw new Error('Cloudflare Turnstile is not configured.')
        if (!captchaToken) throw new Error('Complete the CAPTCHA verification.')
        const { data } = await api.post('/auth/login', { identifier, password, captchaToken, rememberMe })
        onAuthenticated(data.user)
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || requestError.message || 'Unable to complete the request.')
      if (mode === 'signin') {
        setCaptchaToken('')
        if (window.turnstile?.reset) {
          if (window.__fintrackTurnstileWidgetId !== undefined) {
            window.turnstile.reset(window.__fintrackTurnstileWidgetId)
          } else {
            window.turnstile.reset()
          }
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const passwordField = (name, value, setValue, placeholder, required = true) => (
    <label>Password<div className="auth-password">
      <input name={name} type={showPassword ? 'text' : 'password'} autoComplete={isSignup || isReset ? 'new-password' : 'current-password'} placeholder={placeholder} value={value} onChange={(event) => setValue(event.target.value)} required={required} />
      <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button>
    </div></label>
  )

  return (
    <div className="welcome-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="welcome-auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="welcome-modal-close" onClick={onClose} aria-label="Close authentication dialog"><X size={18} /></button>
        <div className="auth-brand"><Brand /></div>
        <span className="auth-kicker">{isSignup ? 'A FRESH START' : 'SECURE ACCOUNT ACCESS'}</span>
        <h2 id="auth-title">{isSignup ? 'Create Your FinTrack Account' : isVerify ? 'Verify your account' : isForgot ? 'Forgot password?' : isReset ? 'Reset your password' : 'Welcome Back'}</h2>
        <p className="auth-intro">{isSignup ? 'Start managing your money smarter.' : isVerify ? 'Enter the 6-digit verification code.' : isForgot ? 'Request a secure password reset code.' : isReset ? 'Enter the reset code and choose a strong password.' : 'Take control of your finances. Sign in to continue.'}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && <label>Full name<input name="name" type="text" autoComplete="name" placeholder="Jordan Davis" value={fullName} onChange={(event) => setFullName(event.target.value)} required /></label>}
          {isSignup && <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@gmail.com" value={email} onChange={(event) => setEmail(event.target.value)} /></label>}
          {isSignup && <label>Mobile number<div className="auth-mobile-row"><select aria-label="Country code" defaultValue="+91"><option value="+91">+91</option></select><input name="mobile" type="tel" inputMode="tel" placeholder="98765 43210" value={mobile} onChange={(event) => setMobile(event.target.value)} /></div></label>}
          {!isSignup && !isVerify && (isForgot || isReset) && <label>Email or mobile number<input name="identifier" type="text" autoComplete="username" placeholder="you@example.com or +91..." value={identifier} onChange={(event) => setIdentifier(event.target.value)} required /></label>}
          {!isSignup && !isVerify && !isForgot && !isReset && <label>Email or mobile number<input name="identifier" type="text" autoComplete="username" placeholder="you@example.com or +91..." value={identifier} onChange={(event) => setIdentifier(event.target.value)} required /></label>}
          {isReset && <label>Reset code<input name="code" type="text" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" placeholder="6-digit code" value={resetCode} onChange={(event) => setResetCode(event.target.value)} required /></label>}
          {isVerify && <label>Verification code<input name="code" type="text" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" placeholder="6-digit code" value={verificationCode} onChange={(event) => setVerificationCode(event.target.value)} required /></label>}
          {isSignup && passwordField('password', password, setPassword, 'At least 8 characters')}
          {isSignup && <label>Confirm password<div className="auth-password"><input name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /><button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></div></label>}
          {mode === 'signin' && passwordField('password', password, setPassword, 'Enter your password')}
          {isReset && passwordField('password', password, setPassword, 'Create a strong password')}
          {mode === 'signin' && <div className="auth-options"><label className="auth-checkbox"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /> Remember me</label><button type="button" onClick={() => changeMode('forgot')}>Forgot password?</button></div>}
          {isSignup && <label className="auth-checkbox"><input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} required /> I agree to the Terms and Conditions</label>}
          {mode === 'signin' && (import.meta.env.VITE_TURNSTILE_SITE_KEY
            ? <div id="turnstile-widget" className="turnstile-widget" />
            : <div className="auth-demo-captcha" role="alert">Cloudflare Turnstile is not configured. Login is blocked.</div>)}
          <button className="welcome-primary auth-submit" type="submit" disabled={loading || (mode === 'signin' && (!captchaToken || !import.meta.env.VITE_TURNSTILE_SITE_KEY))}>{loading ? 'Please wait…' : isSignup ? 'Create Account' : isVerify ? 'Verify account' : isForgot ? 'Send reset code' : isReset ? 'Reset password' : 'Sign In'}<ArrowRight size={16} /></button>
        </form>
        {error && <div className="auth-error" role="alert"><LockKeyhole size={15} /><span>{error}</span></div>}
        {notice && <div className="auth-notice" role="status"><LockKeyhole size={15} /><span>{notice}</span></div>}
        {isVerify && pendingVerification?.mockMode && <div className="auth-notice">Local mock verification is enabled. Check the backend console for the code.</div>}
        {!isSignup && mode === 'signin' && <div className="demo-credentials"><div><span>PUBLIC DEMO ID</span><code>{demoCredentials.email}</code></div><div><span>DEMO PASSWORD</span><code>{demoCredentials.password}</code></div><button type="button" onClick={() => { setIdentifier(demoCredentials.email); setPassword(demoCredentials.password); setNotice('Demo credentials filled in. Sign in to continue.') }}>Use demo credentials</button></div>}
        <p className="auth-switch">{isSignup ? 'Already have an account?' : 'New to FinTrack?'} <button type="button" onClick={() => changeMode(isSignup ? 'signin' : 'signup')}>{isSignup ? 'Sign in' : 'Create an account'}</button></p>
        <button className="auth-demo-link" onClick={onEnterDemo}>Explore the demo instead <ArrowRight size={14} /></button>
        <p className="auth-privacy"><LockKeyhole size={12} /> Your credentials are sent securely to FinTrack.</p>
      </section>
    </div>
  )
}

export default function Welcome({ onEnterDemo, onAuthenticated }) {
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
      {authMode && <AuthDialog key={authMode} mode={authMode} onClose={() => setAuthMode('')} onModeChange={setAuthMode} onEnterDemo={onEnterDemo} onAuthenticated={onAuthenticated} />}
    </main>
  )
}
