import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Building2, CirclePlus, CreditCard, MoreHorizontal, Wallet as WalletIcon } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency.js'
import { useFinance } from '../context/useFinance.js'

const initialWallets = [
  { name: 'HDFC Bank', kind: 'Primary account', number: '•••• 4821', balance: 148260, color: 'lime', icon: Building2 },
  { name: 'Everyday card', kind: 'Credit card', number: '•••• 9024', balance: 42380, color: 'violet', icon: CreditCard },
  { name: 'Pocket cash', kind: 'Cash wallet', number: 'INR', balance: 5500, color: 'amber', icon: WalletIcon },
]

export default function Wallets({ notify }) {
  const { transactions, mode } = useFinance()
  const [wallets, setWallets] = useState(mode === 'demo' ? initialWallets : [])
  function addWallet() {
    const name = window.prompt('Name your new wallet (for example, Travel fund):')
    if (!name?.trim()) return
    setWallets((items) => [...items, { name: name.trim(), kind: 'Personal wallet', number: `•••• ${String(Date.now()).slice(-4)}`, balance: 0, color: 'lime', icon: WalletIcon }])
    notify('Your new wallet has been created.')
  }
  return (
    <div className="subpage">
      <section className="wallet-total-banner"><div><span className="eyebrow">{mode === 'demo' ? 'DEMO MODE · SAMPLE DATA' : 'ALL YOUR MONEY, ONE VIEW'}</span><p>Total across your wallets</p><h2>{mode === 'demo' ? '₹2,45,680' : '₹0'}<span>.00</span></h2><div className="wallet-total-change">{mode === 'demo' ? '↗ 12.8% compared to last month' : 'No wallets created yet'}</div></div><div className="wallet-banner-icon"><WalletIcon size={34} /></div></section>
      <div className="section-title-row"><div><span className="eyebrow">YOUR ACCOUNTS</span><h3>Wallets <span className="count-badge">{wallets.length}</span></h3></div><button className="primary-button" onClick={addWallet}><CirclePlus size={16} /> Add wallet</button></div>
      <section className="wallet-grid">{wallets.map((wallet) => {
        const Icon = wallet.icon
        return <article className="wallet-card" key={wallet.name}><div className="wallet-card-top"><span className={`wallet-card-icon ${wallet.color}`}><Icon size={19} /></span><button className="icon-button" onClick={() => notify(`${wallet.name} options are ready.`)} aria-label={`${wallet.name} options`}><MoreHorizontal size={19} /></button></div><small>{wallet.kind}</small><h3>{wallet.name}</h3><div className="wallet-number">{wallet.number}</div><div className="wallet-card-bottom"><div><span>Available balance</span><strong>{formatCurrency(wallet.balance)}</strong></div><span className="wallet-card-arrow">↗</span></div></article>
      })}</section>
      <section className="panel wallet-activity"><div className="panel-heading"><div><span className="eyebrow">MOVEMENT</span><h3>Recent wallet activity</h3></div><span className="subdued-caption">Most recent first</span></div><div className="activity-list">{transactions.slice(0, 4).map((transaction) => <div className="activity-row" key={transaction.id}><span className={`activity-icon ${transaction.type}`} >{transaction.type === 'income' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span><div className="activity-name"><strong>{transaction.name}</strong><small>{transaction.method} · {transaction.category}</small></div><div className={`activity-amount ${transaction.type}`}>{transaction.type === 'income' ? '+' : '−'}{formatCurrency(transaction.amount)}</div></div>)}</div></section>
    </div>
  )
}
