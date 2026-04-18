import { cn } from '@/lib/utils'
import type { StepKind } from '@/lib/stepUtils'

const kindConfig = {
  done: {
    dot: 'bg-green-500',
    pill: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  },
  progress: {
    dot: 'bg-amber-500',
    pill: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  },
  pending: {
    dot: 'bg-slate-400 dark:bg-slate-500',
    pill: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  },
  action: {
    dot: 'bg-indigo-500',
    pill: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300',
  },
}

interface StatusPillProps {
  kind: StepKind
  label: string
  size?: 'sm' | 'md'
  className?: string
}

export function StatusPill({ kind, label, size = 'md', className }: StatusPillProps) {
  const cfg = kindConfig[kind]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]',
        cfg.pill,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', cfg.dot)} />
      {label}
    </span>
  )
}
