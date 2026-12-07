import { Suspense, lazy, useState } from 'react'
import { Plus } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import AddTransactionModal from './components/AddTransactionModal.jsx'
import Welcome from './pages/Welcome.jsx'
import { FinanceProvider } from './context/FinanceContext.jsx'
import { useFinance } from './context/useFinance.js'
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
  const [page, setPage] = useState('Dashboard')
  const [modalOpen, setModalOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState('This year')
  const [toast, setToast] = useState('')
  const { addTransaction } = useFinance()
  const [eyebrow, subtitle] = pageTitles[page]

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }

  function saveTransaction(transaction) {
    const saved = addTransaction(transaction)
    setModalOpen(false)
    notify(saved
      ? 'Transaction added and saved in this browser'
      : 'Transaction added for this session, but could not be saved in browser storage')
  }

  function enterDemo() {
    setWelcomeVisible(false)
    notify('You are viewing FinTrack with illustrative demo data.')
  }

  if (welcomeVisible) {
    return <Welcome onEnterDemo={enterDemo} />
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
        activePage={page}
        onNavigate={(nextPage) => { setPage(nextPage); setMobileNavOpen(false) }}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <div className="main-shell">
        <Topbar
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
          onExitDemo={() => { setPage('Dashboard'); setWelcomeVisible(true) }}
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
