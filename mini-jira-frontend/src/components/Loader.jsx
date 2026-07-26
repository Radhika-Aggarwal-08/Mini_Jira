import { Loader2 } from 'lucide-react'
import { cn } from '../utils/cn'

export function Loader({ className, label = 'Loading…' }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16 text-gray-400', className)}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <p className="text-sm">{label}</p>
    </div>
  )
}
