import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, Menu, Plus, Search, Settings, UserRound, X } from 'lucide-react'

export default function Topbar({
  page, eyebrow, subtitle, search, onSearch, period, onPeriodChange, onAddTransaction, onMenuClick, onNavigate, onExitDemo, user,
}) {
  const displayName = user?.fullName || 'Jordan Davis'
  const displayEmail = user?.email || user?.mobileNumber || 'jordan@email.com'
  const initials = displayName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  const [dropdown, setDropdown] = useState('')
  const searchInput = useRef(null)
  useEffect(() => {
    function handleSearchShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInput.current?.focus()
      }
    }
    window.addEventListener('keydown', handleSearchShortcut)
    return () => window.removeEventListener('keydown', handleSearchShortcut)
  }, [])
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-menu" onClick={onMenuClick} aria-label="Open navigation"><Menu size={19} /></button>
        <div className="topbar-heading">
          <div className="breadcrumb"><span>FinTrack</span><span className="crumb-slash">/</span><strong>{page}</strong></div>
          <h1>{eyebrow}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="topbar-actions">
        <label className="search-box">
          <Search size={16} />
          <input ref={searchInput} value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search anything..." aria-label="Search transactions" />
          {search && <button type="button" className="search-clear" onClick={() => onSearch('')} aria-label="Clear search"><X size={14} /></button>}
          {!search && <kbd>⌘ K</kbd>}
        </label>
        <label className="period-select-wrap">
          <span className="sr-only">Date range</span>
          <select value={period} onChange={(event) => onPeriodChange(event.target.value)} aria-label="Date range">
            <option>This year</option><option>This month</option><option>Last 30 days</option><option>Last 7 days</option>
          </select>
        </label>
        <div className="top-action-wrap">
          <button className={`icon-button notification-button ${dropdown === 'notifications' ? 'selected' : ''}`} onClick={() => setDropdown(dropdown === 'notifications' ? '' : 'notifications')} aria-label="Notifications">
            <Bell size={18} /><i />
          </button>
          {dropdown === 'notifications' && (
            <div className="popover notification-popover">
              <div className="popover-heading"><strong>Notifications</strong><span className="unread-dot" /></div>
              <div className="notification-item"><div className="notification-dot" /><div><strong>Rent is coming up</strong><small>Due in 3 days · ₹18,500</small></div></div>
              <div className="notification-item"><div className="notification-dot muted" /><div><strong>You're on a roll!</strong><small>You've saved 15% more this month.</small></div></div>
              <button className="popover-link" onClick={() => setDropdown('')}>You're all caught up</button>
            </div>
          )}
        </div>
        <button className="primary-button top-add" onClick={onAddTransaction}><Plus size={16} /> <span>Add transaction</span></button>
        <div className="top-action-wrap">
          <button className="profile-menu-button" onClick={() => setDropdown(dropdown === 'profile' ? '' : 'profile')} aria-label="Profile menu">
            <div className="avatar">{initials}</div><ChevronDown size={14} />
          </button>
          {dropdown === 'profile' && (
            <div className="popover profile-popover">
              <div className="profile-popover-name"><strong>{displayName}</strong><small>{displayEmail}</small></div>
              <button onClick={() => { onNavigate('Settings'); setDropdown('') }}><UserRound size={15} /> My profile</button>
              <button onClick={() => { onNavigate('Settings'); setDropdown('') }}><Settings size={15} /> Preferences</button>
              <button onClick={() => { setDropdown(''); onExitDemo() }}><UserRound size={15} /> Exit demo</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
