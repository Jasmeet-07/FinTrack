export const initialTransactions = [
  { id: 'tx-1', name: 'Monthly Salary', category: 'Income', date: '2026-12-01', method: 'Bank transfer', amount: 85000, type: 'income', status: 'Completed' },
  { id: 'tx-2', name: 'Amazon Shopping', category: 'Shopping', date: '2026-12-06', method: 'HDFC •••• 4821', amount: 2499, type: 'expense', status: 'Completed' },
  { id: 'tx-3', name: 'Grocery Store', category: 'Food', date: '2026-12-05', method: 'UPI', amount: 1850, type: 'expense', status: 'Completed' },
  { id: 'tx-4', name: 'Netflix Subscription', category: 'Entertainment', date: '2026-12-03', method: 'HDFC •••• 4821', amount: 649, type: 'expense', status: 'Completed' },
  { id: 'tx-5', name: 'Uber Ride', category: 'Transport', date: '2026-12-02', method: 'UPI', amount: 420, type: 'expense', status: 'Completed' },
  { id: 'tx-6', name: 'Electricity Bill', category: 'Bills', date: '2026-11-29', method: 'UPI', amount: 2140, type: 'expense', status: 'Pending' },
]

export const monthlyData = [
  { month: 'Jan', income: 68000, expenses: 38000 },
  { month: 'Feb', income: 72000, expenses: 42000 },
  { month: 'Mar', income: 70000, expenses: 36000 },
  { month: 'Apr', income: 76000, expenses: 44000 },
  { month: 'May', income: 74000, expenses: 39000 },
  { month: 'Jun', income: 79000, expenses: 47000 },
  { month: 'Jul', income: 77000, expenses: 41000 },
  { month: 'Aug', income: 82000, expenses: 46000 },
  { month: 'Sep', income: 80000, expenses: 40000 },
  { month: 'Oct', income: 83000, expenses: 43000 },
  { month: 'Nov', income: 81000, expenses: 38000 },
  { month: 'Dec', income: 85000, expenses: 32450 },
]

export const spendingCategories = [
  { name: 'Food', amount: 8450, color: '#b7ef68' },
  { name: 'Shopping', amount: 6280, color: '#8b9b79' },
  { name: 'Transport', amount: 4420, color: '#658276' },
  { name: 'Entertainment', amount: 3650, color: '#d5a866' },
  { name: 'Bills', amount: 5580, color: '#8f86b1' },
  { name: 'Others', amount: 4070, color: '#59635d' },
]

export const budgets = [
  { name: 'Food & dining', spent: 8450, limit: 12000, color: '#b7ef68', icon: 'utensils' },
  { name: 'Shopping', spent: 6280, limit: 10000, color: '#d6a86a', icon: 'shopping' },
  { name: 'Transport', spent: 4420, limit: 6000, color: '#7fa899', icon: 'car' },
]

export const goals = [
  { name: 'Emergency Fund', saved: 40000, target: 100000, due: 'Dec 2027', icon: 'shield', color: '#b7ef68' },
  { name: 'New MacBook', saved: 52000, target: 80000, due: 'Mar 2027', icon: 'laptop', color: '#d6a86a' },
  { name: 'Weekend getaway', saved: 12500, target: 25000, due: 'Feb 2027', icon: 'plane', color: '#8b9bdb' },
]
