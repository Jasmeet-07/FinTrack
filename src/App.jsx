import { Suspense, lazy, useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import AddTransactionModal from './components/AddTransactionModal.jsx'
import Welcome from './pages/Welcome.jsx'
import { FinanceProvider } from './context/FinanceContext.jsx'
import { useFinance } from './context/useFinance.js'
import api from './services/api.js'
import './App.css'

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Transactions = lazy(() => import('./pages/Transactions.jsx'))
const Wallets = lazy(() => import('./pages/Wallets.jsx'))
const Budgets = lazy(() => import('./pages/Budgets.jsx'))
const Analytics = lazy(() => import('./pages/Analytics.jsx'))
const Goals = lazy(() => import('./pages/Goals.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))

const pageTitles = {
  Dashboard: ['Overview', 'Your financial overview'],
  Transactions: ['Activity', 'All your transactions in one place'],
  Wallets: ['Your accounts', 'A clear view of where your money lives'],
  Budgets: ['Plan with purpose', 'Keep your spending on track'],
  Analytics: ['The big picture', 'Understand your money habits'],
  'Savings Goals': ['Future you says thanks', 'Small steps, meaningful progress'],
  Settings: ['Your preferences', 'Make FinTrack work for you'],
}

function AppContent() {
  const [welcomeVisible, setWelcomeVisible] = useState(true)
  const [authenticatedUser, setAuthenticatedUser] = useState(null)
  const [page, setPage] = useState('Dashboard')
  const [modalOpen, setModalOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState('This year')
  const [toast, setToast] = useState('')
  const { addTransaction, setMode } = useFinance()
  const [eyebrow, subtitle] = pageTitles[page]

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => {
        setAuthenticatedUser(data.user)
        setMode('authenticated')
        setWelcomeVisible(false)
      })
      .catch(() => {})
  }, [setMode])

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }

  async function saveTransaction(transaction) {
    const saved = await addTransaction(transaction)
    setModalOpen(false)
    notify(saved
      ? (authenticatedUser ? 'Transaction added to your account' : 'Transaction added to demo session')
      : 'Unable to save transaction')
  }

  function enterDemo() {
    setAuthenticatedUser(null)
    setMode('demo')
    setWelcomeVisible(false)
    notify('You are viewing FinTrack with illustrative demo data.')
  }

  function enterAuthenticatedDashboard(user) {
    setAuthenticatedUser(user)
    setMode('authenticated')
    setWelcomeVisible(false)
    notify(`Welcome back, ${user.fullName}.`)
  }

  async function exitDashboard() {
    if (authenticatedUser) {
      try { await api.post('/auth/logout') } catch {}
    }
    setAuthenticatedUser(null)
    setMode('demo')
    setPage('Dashboard')
    setWelcomeVisible(true)
  }

  if (welcomeVisible) {
    return <Welcome onEnterDemo={enterDemo} onAuthenticated={enterAuthenticatedDashboard} />
  }

  const pageProps = { onAddTransaction: () => setModalOpen(true), onNavigate: setPage, search, period, notify }
  const views = {
    Dashboard: <Dashboard {...pageProps} />,
    Transactions: <Transactions {...pageProps} />,
    Wallets: <Wallets {...pageProps} />,
    Budgets: <Budgets {...pageProps} />,
    Analytics: <Analytics {...pageProps} />,
    'Savings Goals': <Goals {...pageProps} />,
    Settings: <Settings {...pageProps} />,
  }

  return (
    <div className="app-shell">
      <Sidebar
        user={authenticatedUser}
        activePage={page}
        onNavigate={(nextPage) => { setPage(nextPage); setMobileNavOpen(false) }}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <div className="main-shell">
        <Topbar
          user={authenticatedUser}
          page={page}
          eyebrow={eyebrow}
          subtitle={subtitle}
          search={search}
          onSearch={setSearch}
          period={period}
          onPeriodChange={setPeriod}
          onAddTransaction={() => setModalOpen(true)}
          onMenuClick={() => setMobileNavOpen((open) => !open)}
          onNavigate={setPage}
          onExitDemo={exitDashboard}
        />
        <main className="page-content" key={page}>
          <Suspense fallback={<div className="page-loading" role="status">Getting your finances ready…</div>}>
            {views[page]}
          </Suspense>
        </main>
      </div>
      <button className="mobile-add" type="button" onClick={() => setModalOpen(true)} aria-label="Add transaction">
        <Plus size={22} />
      </button>
      {modalOpen && <AddTransactionModal onClose={() => setModalOpen(false)} onSave={saveTransaction} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  )
}
