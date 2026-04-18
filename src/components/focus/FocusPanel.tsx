import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import { StepNodeCircle } from '@/components/StepNodeCircle'
import { StatusPill } from '@/components/StatusPill'
import { AIAccordion } from './AIAccordion'
import { FocusBody, InformationNoteBody, AttachmentBody } from './focusBodies'
import type { ProcessDetail, DynamicNode } from '@/types/claim'
import type { StepKind } from '@/lib/stepUtils'
import { getStepKind, getStepKindLabel } from '@/lib/stepUtils'
import { StickyNote, Paperclip } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

interface FocusPanelProps {
  step?: ProcessDetail
  dynamicNode?: DynamicNode
  stepIndex?: number
  isLoading?: boolean
}

export function FocusPanel({ step, dynamicNode, stepIndex = 0, isLoading }: FocusPanelProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="rounded-xl border-2 border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-full" />
          <div className="flex-1 space-y-1">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="h-5 w-40" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-px w-full" />
        <div className="space-y-2">
          <Skeleton className="h-3 w-[80%]" />
          <Skeleton className="h-3 w-[65%]" />
          <Skeleton className="h-3 w-[70%]" />
        </div>
      </div>
    )
  }

  // Dynamic node panel
  if (dynamicNode) {
    const isDynamic = true
    return (
      <div className="rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-4 md:p-5">
        <div className="flex items-center gap-3 mb-3">
          {dynamicNode.type === 'information-note' ? (
            <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center">
              <StickyNote className="w-4 h-4 text-amber-600" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-300 flex items-center justify-center">
              <Paperclip className="w-4 h-4 text-purple-600" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wide">
              {t('timeline.userAdded')} · {dynamicNode.type === 'information-note' ? t('timeline.note').toUpperCase() : t('timeline.attachment').toUpperCase()}
            </p>
            <p className="text-[15px] font-bold text-slate-900 dark:text-slate-100">
              {dynamicNode.type === 'information-note'
                ? (dynamicNode as { title: string }).title
                : 'Additional Attachment'}
            </p>
          </div>
        </div>
        <div className="border-t border-dashed border-slate-200 pt-4">
          {dynamicNode.type === 'information-note' ? (
            <InformationNoteBody data={dynamicNode as import('@/types/claim').InformationNoteNode} />
          ) : (
            <AttachmentBody data={dynamicNode as import('@/types/claim').AdditionalAttachmentNode} />
          )}
        </div>
        {isDynamic && null /* no AI accordion for dynamic nodes */}
      </div>
    )
  }

  if (!step) return null

  const kind: StepKind = getStepKind(step)
  const stepId = `process-${stepIndex}`
  const borderColor = kind === 'action' ? 'border-indigo-500' : 'border-slate-900'

  return (
    <div
      className={cn(
        'rounded-xl border-2 bg-white dark:bg-slate-800',
        'p-4 md:p-5',
        borderColor
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <StepNodeCircle kind={kind} n={stepIndex + 1} size="lg" />
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wide">
            {t('timeline.focus', { n: stepIndex + 1 })}
          </p>
          <p className="text-[16px] md:text-[18px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
            {t(`stepTitles.${step.title}` as any, step.title)}
          </p>
        </div>
        <StatusPill kind={kind} label={t(`status.${kind}`, getStepKindLabel(kind))} size="sm" />
      </div>

      {/* Divider */}
      <div className="border-t border-dashed border-slate-200 dark:border-slate-700 mb-4" />

      {/* Body */}
      <FocusBody step={step} />

      {/* AI Accordion */}
      <div className="mt-4">
        <AIAccordion stepId={stepId} stepTitle={step.title} stepData={step as unknown as Record<string, unknown>} />
      </div>
    </div>
  )
}
