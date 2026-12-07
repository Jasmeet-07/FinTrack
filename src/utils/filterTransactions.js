export function filterTransactions(transactions, search, typeFilter = 'All', period = 'This year') {
  const query = search.trim().toLowerCase()
  const now = new Date()
  return transactions.filter((item) => {
    const matchesText = !query || [item.name, item.category, item.method, item.status].join(' ').toLowerCase().includes(query)
    const matchesType = typeFilter === 'All' || item.type === typeFilter.toLowerCase()
    const date = new Date(`${item.date}T00:00:00`)
    const dayDiff = (new Date(now.getFullYear(), now.getMonth(), now.getDate()) - date) / 86400000
    const matchesPeriod = period === 'This year'
      ? date.getFullYear() === now.getFullYear()
      : period === 'This month'
        ? date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        : period === 'Last 7 days' ? dayDiff >= 0 && dayDiff <= 7
          : period === 'Last 30 days' ? dayDiff >= 0 && dayDiff <= 30 : true
    return matchesText && matchesType && matchesPeriod
  })
}
