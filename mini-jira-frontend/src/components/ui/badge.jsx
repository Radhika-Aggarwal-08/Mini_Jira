import { cn } from '../../utils/cn'

const VARIANTS = {
  default: 'bg-primary-50 text-primary-700 border-primary-100',
  secondary: 'bg-gray-100 text-gray-600 border-gray-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  warning: 'bg-amber-50 text-amber-700 border-amber-100',
  destructive: 'bg-red-50 text-red-700 border-red-100',
  outline: 'bg-transparent text-gray-600 border-gray-200',
}

export function Badge({ className, variant = 'default', ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
        VARIANTS[variant],
        className
      )}
      {...props}
    />
  )
}
