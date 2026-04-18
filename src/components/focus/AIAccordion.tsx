import { Sparkles, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useClaimStore } from '@/store/claimStore'

interface AIAccordionProps {
  stepId: string
  stepTitle: string
  stepData?: Record<string, unknown>
}

export function AIAccordion({ stepId, stepTitle, stepData }: AIAccordionProps) {
  const { t } = useTranslation()
  const { aiAccordionOpen, toggleAIAccordion, aiState, requestAIExplanation } = useClaimStore()
  const isOpen = aiAccordionOpen.has(stepId)
  const ai = aiState[stepId]

  const handleToggle = () => {
    toggleAIAccordion(stepId)
    if (!isOpen && !ai?.explanation) {
      requestAIExplanation(stepId, stepTitle, stepData)
    }
  }

  return (
    <div
      className={`rounded-lg border transition-all duration-200 ${
        isOpen
          ? 'bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600'
          : 'border-transparent'
      }`}
      style={{ padding: isOpen ? '12px' : '0' }}
    >
      {/* Toggle row */}
      <button
        onClick={handleToggle}
        className="w-full flex items-center gap-2 text-left"
      >
        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
        <span className="text-[12px] font-semibold text-slate-700 dark:text-slate-300 flex-1">{t('ai.explainWithAI')}</span>
        {isOpen ? (
          <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        )}
      </button>

      {/* Expanded content */}
      {isOpen && (
        <div className="mt-3 overflow-hidden">
          {ai?.loading && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-3">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span className="text-[11px] text-slate-400">{t('ai.generating')}</span>
              </div>
              <div className="h-2 rounded bg-slate-200 dark:bg-slate-700 w-[98%]" />
              <div className="h-2 rounded bg-slate-200 dark:bg-slate-700 w-[92%]" />
              <div className="h-2 rounded bg-slate-200 dark:bg-slate-700 w-[80%] mb-3" />
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.5px] mb-1.5">{t('ai.whatNext')}</div>
              <div className="h-2 rounded bg-slate-200 dark:bg-slate-700 w-[70%]" />
            </div>
          )}

          {ai?.explanation && (
            <div className="space-y-3">
              <p className="text-[12px] text-slate-600 dark:text-slate-400 leading-relaxed">{ai.explanation}</p>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.5px] mb-1.5">
                  {t('ai.whatNext')}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('ai.nextInfo')}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
