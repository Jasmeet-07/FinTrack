import {
  BarChart3, ChevronDown, CircleHelp, CreditCard, LayoutDashboard, LogOut,
  PieChart, Settings, Target, Wallet, X, ArrowLeftRight,
} from 'lucide-react'

const links = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Transactions', icon: ArrowLeftRight },
  { label: 'Wallets', icon: Wallet },
  { label: 'Budgets', icon: PieChart },
  { label: 'Analytics', icon: BarChart3 },
  { label: 'Savings Goals', icon: Target },
]

export default function Sidebar({ activePage, onNavigate, mobileOpen, onClose, user }) {
  const displayName = user?.fullName || 'Jordan Davis'
  const displayEmail = user?.email || user?.mobileNumber || 'jordan@email.com'
  const initials = displayName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  return (
    <>
      {mobileOpen && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><span /></div>
          <span className="brand-name">fintrack<span>.</span></span>
          <button className="icon-button sidebar-close" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-icon">P</div>
          <div className="workspace-copy"><strong>Personal space</strong><small>Free plan</small></div>
          <ChevronDown size={15} />
        </div>
        <p className="nav-caption">MENU</p>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-link ${activePage === label ? 'active' : ''}`} onClick={() => onNavigate(label)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === 'Transactions' && <span className="nav-count">6</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-note">
          <div className="note-icon"><CircleHelp size={17} /></div>
          <div><strong>Need a hand?</strong><small>Visit our help center</small></div>
          <button className="quiet-arrow" aria-label="Open help center" onClick={() => window.open('mailto:hello@fintrack.app')}>↗</button>
        </div>
        <nav className="side-nav bottom-nav" aria-label="Account navigation">
          <button className={`nav-link ${activePage === 'Settings' ? 'active' : ''}`} onClick={() => onNavigate('Settings')}>
            <Settings size={18} strokeWidth={1.8} /><span>Settings</span>
          </button>
        </nav>
        <button className="sidebar-profile" onClick={() => onNavigate('Settings')}>
          <div className="avatar avatar-small">{initials}</div>
          <div className="profile-copy"><strong>{displayName}</strong><small>{displayEmail}</small></div>
          <LogOut size={16} className="profile-more" />
        </button>
        <div className="sidebar-footer"><CreditCard size={13} /> Your data stays yours</div>
      </aside>
    </>
  )
}
