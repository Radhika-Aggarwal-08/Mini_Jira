import { forwardRef } from 'react'
import { cn } from '../../utils/cn'

const VARIANTS = {
  default: 'bg-primary text-primary-foreground hover:bg-primary-700 shadow-subtle',
  secondary: 'bg-white text-foreground border border-gray-200 hover:bg-gray-50 shadow-subtle',
  ghost: 'text-foreground hover:bg-gray-100',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-red-700 shadow-subtle',
  outline: 'border border-gray-200 bg-transparent hover:bg-gray-50',
  link: 'text-primary underline-offset-4 hover:underline p-0 h-auto',
}

const SIZES = {
  default: 'h-9 px-4 text-sm',
  sm: 'h-8 px-3 text-xs',
  lg: 'h-11 px-6 text-sm',
  icon: 'h-9 w-9',
}

export const Button = forwardRef(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:pointer-events-none disabled:opacity-50',
          VARIANTS[variant],
          SIZES[size],
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'
