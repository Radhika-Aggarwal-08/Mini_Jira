import { CalendarDays } from 'lucide-react'
import { Badge } from './ui/badge'
import { Avatar } from './ui/avatar'
import { formatDate, isOverdue, PRIORITY_STYLES } from '../utils/format'
import { cn } from '../utils/cn'

export function TaskCard({ task, assigneeName, onClick, draggable, onDragStart }) {
  const overdue = task.status !== 'done' && isOverdue(task.due_date)

  return (
    <div
      role="button"
      tabIndex={0}
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-lg border border-gray-100 bg-white p-3.5 shadow-subtle transition-all',
        'hover:-translate-y-0.5 hover:shadow-card active:cursor-grabbing'
      )}
    >
      <p className="line-clamp-2 text-sm font-medium text-gray-800">{task.title}</p>

      <div className="mt-3 flex items-center justify-between">
        <Badge className={cn('border', PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium)} variant="outline">
          {task.priority}
        </Badge>
        <Avatar name={assigneeName} size="xs" />
      </div>

      {task.due_date && (
        <div
          className={cn(
            'mt-2.5 flex items-center gap-1.5 text-xs',
            overdue ? 'font-medium text-red-500' : 'text-gray-400'
          )}
        >
          <CalendarDays className="h-3 w-3" />
          {formatDate(task.due_date)}
          {overdue && <span>· Overdue</span>}
        </div>
      )}
    </div>
  )
}
