interface BodyRowProps {
  label: string
  value: string
  valueClassName?: string
}

export function BodyRow({ label, value, valueClassName }: BodyRowProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-4">
      <span className="text-[11px] text-slate-400 dark:text-slate-500 min-w-[140px] shrink-0">{label}</span>
      <span className={`text-[12px] font-medium text-slate-800 dark:text-slate-200 ${valueClassName ?? ''}`}>{value}</span>
    </div>
  )
}
