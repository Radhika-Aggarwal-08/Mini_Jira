import { format, isValid, isPast, parseISO } from 'date-fns'

export function formatDate(dateStr, pattern = 'MMM d, yyyy') {
  if (!dateStr) return '—'
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr
  if (!isValid(date)) return '—'
  return format(date, pattern)
}

export function isOverdue(dateStr) {
  if (!dateStr) return false
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr
  return isValid(date) && isPast(date)
}

export function getInitials(name = '') {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export const PRIORITY_STYLES = {
  low: 'bg-gray-100 text-gray-600 border-gray-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  urgent: 'bg-red-50 text-red-700 border-red-200',
}

export const STATUS_STYLES = {
  pending: 'bg-gray-100 text-gray-600',
  todo: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-50 text-blue-700',
  done: 'bg-emerald-50 text-emerald-700',
}

export const STATUS_LABELS = {
  pending: 'Todo',
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
}

const AVATAR_PALETTE = [
  'bg-indigo-500', 'bg-violet-500', 'bg-blue-500', 'bg-teal-500',
  'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-fuchsia-500',
]

export function avatarColor(seed = '') {
  const code = seed.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return AVATAR_PALETTE[code % AVATAR_PALETTE.length]
}
