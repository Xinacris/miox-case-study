import { useTranslation } from 'react-i18next'
import { ProgressRing } from '@/components/ProgressRing'
import { StatusPill } from '@/components/StatusPill'
import { Skeleton } from '@/components/ui/skeleton'
import type { ClaimData } from '@/types/claim'

interface HeroProps {
  data?: ClaimData
  isLoading?: boolean
}

export function Hero({ data, isLoading }: HeroProps) {
  const { t } = useTranslation()
  if (isLoading || !data) {
    return (
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-5 md:px-8 md:py-6 flex gap-5 items-center">
        <Skeleton className="w-[110px] h-[110px] rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-5 w-52" />
          <Skeleton className="h-5 w-24" />
        </div>
      </div>
    )
  }

  const done = data.processDetails.filter(
    (s) => s.status === 'Completed' || s.status === 'Report Completed'
  ).length
  const total = data.processDetails.length
  const activeStep = data.processDetails.find((s) => s.status === 'In Progress')
  const hasAction = data.processDetails.some(
    (s) => 'actionRequired' in s && s.status === 'Pending'
  )
  const statusKind = activeStep ? 'progress' : hasAction ? 'action' : 'pending'

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1280px] mx-auto px-4 py-5 md:px-8 md:py-6 flex gap-5 md:gap-7 items-center">
        {/* Ring */}
        <ProgressRing done={done} total={total} size={window.innerWidth < 768 ? 110 : 140} />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-slate-400 font-medium tracking-[0.5px] uppercase mb-1 font-mono">
            {t('hero.fileNo', { fileNo: data.fileNo })}
          </p>
          <h1 className="text-xl md:text-[26px] font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-tight mb-2">
            {t(`hero.${data.title.toLowerCase().replace(/\s+/g, '')}`, data.title)}
          </h1>
          <div className="mb-3">
            <StatusPill
              kind={statusKind}
              label={t(`status.${data.currentStatus.toLowerCase() === 'completed' ? 'done' :
                data.currentStatus.toLowerCase().includes('progress') ? 'progress' :
                  hasAction ? 'action' : 'pending'}` as any, data.currentStatus)}
              size="md"
            />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] md:text-[22px] font-bold text-slate-900 dark:text-slate-100 leading-none">
              {data.estimatedRemainingTime}
            </span>
            <span className="text-[11px] text-slate-400">{t('hero.remaining')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
