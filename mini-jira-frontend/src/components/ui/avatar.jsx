import { cn } from '../../utils/cn'
import { getInitials, avatarColor } from '../../utils/format'

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-12 w-12 text-base',
}

export function Avatar({ name, size = 'md', className }) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white',
        avatarColor(name),
        SIZES[size],
        className
      )}
      title={name}
    >
      {getInitials(name)}
    </div>
  )
}
