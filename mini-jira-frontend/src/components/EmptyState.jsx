import { cn } from '../utils/cn'

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-16 text-center',
        className
      )}
    >
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-subtle">
          <Icon className="h-5 w-5 text-gray-400" />
        </div>
      )}
      <div className="space-y-1">
        <p className="font-display text-sm font-semibold text-gray-800">{title}</p>
        {description && <p className="max-w-sm text-sm text-gray-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}
