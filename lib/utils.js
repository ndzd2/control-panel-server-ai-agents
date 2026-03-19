export function formatRelativeTime(dateStr) {
  if (!dateStr) return 'nigdy'
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return 'nigdy'
  const now = new Date()
  const diffMs = now - date
  const diffSeconds = Math.floor(diffMs / 1000)

  if (diffSeconds < 0) return 'przed chwilą'
  if (diffSeconds < 60) return `${diffSeconds}s temu`

  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes} min temu`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours} godz. temu`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 30) return `${diffDays} dni temu`

  const diffMonths = Math.floor(diffDays / 30)
  if (diffMonths < 12) return `${diffMonths} mies. temu`

  const diffYears = Math.floor(diffMonths / 12)
  return `${diffYears} lat temu`
}

export function formatBytes(mb) {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`
  return `${mb} MB`
}

export function formatCron(schedule) {
  // Handle object format from jobs.json: { kind, expr, tz }
  if (typeof schedule === 'object' && schedule !== null) {
    if (schedule.expr) {
      return formatCron(schedule.expr)
    }
    return String(schedule)
  }

  if (!schedule) return schedule
  const parts = schedule.split(' ')
  if (parts.length !== 5) return schedule

  const [min, hour, dom, month, dow] = parts

  if (min === '0' && hour !== '*' && dom === '*' && month === '*' && dow === '*') {
    return `codziennie o ${hour.padStart(2, '0')}:00`
  }
  if (min !== '*' && hour !== '*' && dom === '*' && month === '*' && dow === '*') {
    return `codziennie o ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`
  }
  if (min === '*/30' || schedule.includes('*/30')) {
    return 'co 30 minut'
  }
  if (min === '*/15') return 'co 15 minut'
  if (min === '*/5') return 'co 5 minut'
  if (hour === '*' && min === '0') return 'co godzinę'
  if (dow !== '*') {
    const days = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb']
    const dayName = days[parseInt(dow)] || dow
    return `co tydzień (${dayName}) o ${hour}:${min.padStart(2, '0')}`
  }
  return schedule
}
