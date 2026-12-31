import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, ArrowUpRight, Check, CircleCheck, Eye, EyeOff, Fingerprint, LockKeyhole, Plus, Sparkles, Wallet, X } from 'lucide-react'
import { demoCredentials } from '../data/demoCredentials.js'
import api from '../services/api.js'

const termsSections = [
  ['1. About FinSight', 'FinSight is a personal finance and spending analytics platform for recording income and expenses, organizing transactions, creating budgets, monitoring savings goals, and understanding spending patterns. FinSight is a financial tracking and planning tool, not a banking institution or financial service provider.'],
  ['2. Eligibility and Account Registration', 'Users must be at least 18 years old to independently register, provide accurate information, complete required OTP verification, and protect their login credentials. Fraudulent or suspicious account activity may result in restrictions, subject to applicable law.'],
  ['3. Email and Mobile Verification', 'OTP codes are sent to the registered email or mobile number and remain valid only for the stated period. Users must keep OTPs private and must not share passwords or OTPs through unofficial channels.'],
  ['4. User Responsibilities', 'Users must provide genuine registration details, enter accurate financial information, maintain account security, avoid unauthorized access, and notify FinSight of suspected unauthorized activity.'],
  ['5. Financial Information and Analytics', 'FinSight summarizes and analyzes user-provided data. Results may contain estimates or limitations and do not guarantee financial outcomes or provide investment, tax, legal, or professional advice.'],
  ['6. Demo Access', 'Demo accounts contain fictional or illustrative information for demonstration only. Demo data is separate from registered account data and may be modified or discontinued.'],
  ['7. Privacy and Data Protection', 'FinSight may collect names, contact details, authentication and OTP information, financial records, budgets, savings goals, and technical data needed to operate and secure the service. One user’s private financial records must not be made accessible to another user.'],
  ['8. Account Security', 'FinSight uses password hashing, CAPTCHA, OTP verification, authentication controls, rate limiting, and secure database access where available. No internet platform guarantees absolute security.'],
  ['9. Prohibited Activities', 'Users must not attempt unauthorized access, interfere with the service, exploit vulnerabilities, impersonate others, use the platform fraudulently or unlawfully, access another user’s records, or misuse protected software.'],
  ['10. Third-Party Services', 'FinSight may use third-party email, SMS, CAPTCHA, hosting, analytics, or other technical services. Those providers may have their own terms and privacy policies.'],
  ['11. Service Availability', 'Access may be interrupted by maintenance, technical problems, network or hosting outages, security incidents, or third-party failures. FinSight may update or discontinue features when reasonably necessary.'],
  ['12. Intellectual Property', 'The FinSight name, branding, website design, original content, software, and related materials are protected by applicable law. Users retain applicable rights over the information they provide.'],
  ['13. Account Suspension and Deletion', 'Users may request account deletion through account settings or support. FinSight may restrict or suspend accounts for fraud, security risk, misuse, or terms violations, subject to applicable law.'],
  ['14. Limitation of Liability', 'To the extent permitted by law, FinSight is not responsible for indirect losses arising from inaccurate user-entered information, temporary service interruptions, or unauthorized access resulting from circumstances beyond reasonable control.'],
  ['15. Changes to These Terms', 'FinSight may update these Terms as the platform evolves. Material changes may be communicated through appropriate website notifications or other available methods.'],
  ['16. Governing Law', 'These Terms are governed by the laws of India, subject to applicable legal requirements and jurisdictional rules.'],
]

function TermsDialog({ onClose, onAccept }) {
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [onClose])

  return createPortal(
    <div className="welcome-modal-backdrop terms-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="terms-dialog" role="dialog" aria-modal="true" aria-labelledby="terms-title">
        <button className="welcome-modal-close" onClick={onClose} aria-label="Close Terms and Conditions"><X size={18} /></button>
        <span className="auth-kicker">LEGAL INFORMATION</span>
        <h2 id="terms-title">Terms and Conditions</h2>
        <p className="terms-updated">Last Updated: 31 December 2026</p>
        <p className="terms-intro">These Terms and Conditions govern your access to and use of FinSight. By registering or using FinSight, you agree to comply with these Terms. If you do not agree, discontinue use of the platform.</p>
        <div className="terms-content">
          {termsSections.map(([title, text]) => (
            <section key={title}><h3>{title}</h3><p>{text}</p></section>
          ))}
          <section><h3>17. Contact Information</h3><p>For questions or support, contact <a href="mailto:finsight.verify4you@gmail.com">finsight.verify4you@gmail.com</a> or visit <a href="https://www.jasmeet.cv" target="_blank" rel="noreferrer">jasmeet.cv</a>.</p></section>
        </div>
        <button className="welcome-primary terms-close-button" type="button" onClick={onAccept}>I understand</button>
      </section>
    </div>,
    document.body,
  )
}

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
  const [termsRead, setTermsRead] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [captchaToken, setCaptchaToken] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [resetCode, setResetCode] = useState('')
  const [pendingVerification, setPendingVerification] = useState(null)
  const [termsOpen, setTermsOpen] = useState(false)
  const isSignup = mode === 'signup'
  const isVerify = mode === 'verify'
  const isForgot = mode === 'forgot'
  const isReset = mode === 'reset'

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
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
        if (mobile.trim() && !/^[6-9]\d{9}$/.test(mobile.replace(/\D/g, ''))) {
          throw new Error('Enter a valid 10-digit Indian mobile number.')
        }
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

  return createPortal(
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
          {isSignup && <label>Mobile number<div className="auth-mobile-row"><select aria-label="Country code" defaultValue="+91"><option value="+91">+91</option></select><input name="mobile" type="tel" inputMode="tel" maxLength={10} pattern="[6-9][0-9]{9}" placeholder="98765 43210" value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, '').slice(0, 10))} /></div></label>}
          {!isSignup && !isVerify && (isForgot || isReset) && <label>Email or mobile number<input name="identifier" type="text" autoComplete="username" placeholder="you@example.com or +91..." value={identifier} onChange={(event) => setIdentifier(event.target.value)} required /></label>}
          {!isSignup && !isVerify && !isForgot && !isReset && <label>Email or mobile number<input name="identifier" type="text" autoComplete="username" placeholder="you@example.com or +91..." value={identifier} onChange={(event) => setIdentifier(event.target.value)} required /></label>}
          {isReset && <label>Reset code<input name="code" type="text" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" placeholder="6-digit code" value={resetCode} onChange={(event) => setResetCode(event.target.value)} required /></label>}
          {isVerify && <label>Verification code<input name="code" type="text" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" placeholder="6-digit code" value={verificationCode} onChange={(event) => setVerificationCode(event.target.value)} required /></label>}
          {isSignup && passwordField('password', password, setPassword, 'At least 8 characters')}
          {isSignup && <label>Confirm password<div className="auth-password"><input name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /><button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></div></label>}
          {mode === 'signin' && passwordField('password', password, setPassword, 'Enter your password')}
          {isReset && passwordField('password', password, setPassword, 'Create a strong password')}
          {mode === 'signin' && <div className="auth-options"><label className="auth-checkbox"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /> Remember me</label><button type="button" onClick={() => changeMode('forgot')}>Forgot password?</button></div>}
          {isSignup && <div className="auth-terms-row"><label className="auth-checkbox"><input type="checkbox" checked={termsAccepted} disabled={!termsRead} onChange={(event) => setTermsAccepted(event.target.checked)} required /> I agree to the</label><button type="button" className="auth-terms-link" onClick={() => setTermsOpen(true)}>Terms and Conditions</button></div>}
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
        {termsOpen && <TermsDialog
          onClose={() => setTermsOpen(false)}
          onAccept={() => {
            setTermsRead(true)
            setTermsAccepted(true)
            setTermsOpen(false)
          }}
        />}
      </section>
    </div>,
    document.body,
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
          <div className="welcome-eyebrow"><span className="welcome-eyebrow-dot" /> PERSONAL MONEY, CLEARLY</div>
          <h1>Make every rupee<br /><span>count.</span></h1>
          <p className="welcome-lede">A focused view of what comes in, what goes out, and what you are building toward—without bank links or clutter.</p>
          <div className="welcome-hero-actions">
            <button className="welcome-primary" onClick={() => setAuthMode('signup')}>Create your free account <ArrowRight size={16} /></button>
            <button className="welcome-secondary" onClick={() => openSignIn()}>Sign in <ArrowRight size={15} /></button>
          </div>
          <div className="welcome-demo-hint"><span className="demo-hint-icon"><Sparkles size={14} /></span><span><small>PUBLIC DEMO LOGIN</small><strong>{demoCredentials.email} <i>/</i> {demoCredentials.password}</strong></span><button onClick={() => openSignIn(true)}>Use demo login <ArrowRight size={13} /></button></div>
          <button className="welcome-demo-entry" onClick={onEnterDemo}>Or explore the dashboard without signing in <ArrowUpRight size={13} /></button>
          <div className="welcome-reassurance"><span className="reassurance-check"><Check size={12} /></span> No bank connection needed <i /> Just a clearer picture</div>
          <div className="welcome-feature-pills"><span>Budgets</span><span>Spending insights</span><span>Savings goals</span></div>
        </div>

        <div className="welcome-visual" aria-label="Illustrative FinTrack dashboard preview">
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
          <div className="visual-caption"><span /> Sample dashboard · illustrative demo data</div>
        </div>
      </section>

      <section className="welcome-highlights" id="how-it-helps">
        <div className="highlights-intro"><span className="welcome-eyebrow">MONEY, MADE A LITTLE SIMPLER</span><h2>Less guessing.<br /><span>More living.</span></h2></div>
        <article className="highlight-item"><span className="highlight-icon"><Fingerprint size={19} /></span><h3>See the whole picture</h3><p>Bring spending, saving, and goals together in one clear view.</p></article>
        <article className="highlight-item"><span className="highlight-icon amber"><Sparkles size={19} /></span><h3>Make progress feel real</h3><p>Gentle budgets and visible milestones help good habits stick.</p></article>
        <article className="highlight-item" id="privacy"><span className="highlight-icon blue"><LockKeyhole size={19} /></span><h3>Your money stays yours</h3><p>Explore the sample dashboard without linking a bank account.</p></article>
      </section>

      <footer className="welcome-footer"><Brand /><span>Made with love by Jasmeet and GANG</span><button onClick={() => setAuthMode('signup')}>Start with FinTrack <Plus size={14} /></button></footer>
      {authMode && <AuthDialog key={authMode} mode={authMode} onClose={() => setAuthMode('')} onModeChange={setAuthMode} onEnterDemo={onEnterDemo} onAuthenticated={onAuthenticated} />}
    </main>
  )
}
