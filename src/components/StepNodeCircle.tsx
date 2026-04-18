import { cn } from '@/lib/utils'
import type { StepKind } from '@/lib/stepUtils'

const kindStyles = {
  done:     'bg-green-100  border-green-500  text-green-700  dark:bg-green-900/30  dark:border-green-600  dark:text-green-400',
  progress: 'bg-amber-100  border-amber-500  text-amber-700  dark:bg-amber-900/30  dark:border-amber-500  dark:text-amber-400',
  pending:  'bg-white      border-slate-300  text-slate-500  dark:bg-slate-800     dark:border-slate-600  dark:text-slate-400',
  action:   'bg-indigo-100 border-indigo-500 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-500 dark:text-indigo-400',
}

interface StepNodeCircleProps {
  kind: StepKind
  n: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function StepNodeCircle({ kind, n, size = 'md', className }: StepNodeCircleProps) {
  const sizeClass = { sm: 'w-6 h-6 text-[10px]', md: 'w-7 h-7 text-[11px]', lg: 'w-8 h-8 text-xs' }[size]
  const label = kind === 'done' ? '✓' : kind === 'progress' ? '●' : String(n)
  return (
    <div className={cn('rounded-full border-[1.5px] flex items-center justify-center font-bold shrink-0', sizeClass, kindStyles[kind], className)}>
      {label}
    </div>
  )
}
