import * as TabsPrimitive from '@radix-ui/react-tabs'
import { cn } from '../../utils/cn'

export const Tabs = TabsPrimitive.Root

export function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn('inline-flex items-center gap-1 rounded-lg bg-gray-100 p-1', className)}
      {...props}
    />
  )
}

export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'rounded-md px-3.5 py-1.5 text-sm font-medium text-gray-500 transition-colors',
        'data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-subtle',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }) {
  return <TabsPrimitive.Content className={cn('mt-5 animate-fade-in', className)} {...props} />
}
