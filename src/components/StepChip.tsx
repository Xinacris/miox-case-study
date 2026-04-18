import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { StepNodeCircle } from '@/components/StepNodeCircle'
import { useClaimStore } from '@/store/claimStore'
import type { StepKind } from '@/lib/stepUtils'
import { getStepKindLabel } from '@/lib/stepUtils'
import { StickyNote, Paperclip } from 'lucide-react'

interface StepChipProps {
  stepIndex: number
  title: string
  kind: StepKind
  selected: boolean
  onClick: () => void
}

function MobileInsertDropdown({ afterIndex, onClose }: { afterIndex: number; onClose: () => void }) {
  const { insertNode } = useClaimStore()
  const { t } = useTranslation()
  return (
    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 z-30 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600 shadow-lg overflow-hidden flex flex-col min-w-[172px]">
      <button
        className="flex items-center gap-2.5 px-4 py-2.5 text-xs hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors text-left"
        onPointerDown={(e) => { e.stopPropagation(); insertNode(afterIndex, 'information-note'); onClose() }}
      >
        <StickyNote className="w-3.5 h-3.5 text-amber-500" />
        <span className="font-medium text-slate-800 dark:text-slate-200">{t('insert.informationNote')}</span>
      </button>
      <button
        className="flex items-center gap-2.5 px-4 py-2.5 text-xs hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors text-left border-t border-slate-100 dark:border-slate-700"
        onPointerDown={(e) => { e.stopPropagation(); insertNode(afterIndex, 'additional-attachment'); onClose() }}
      >
        <Paperclip className="w-3.5 h-3.5 text-purple-500" />
        <span className="font-medium text-slate-800 dark:text-slate-200">{t('insert.additionalAttachment')}</span>
      </button>
    </div>
  )
}

export function StepChip({ stepIndex, title, kind, selected, onClick }: StepChipProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { t } = useTranslation()
  const stepId = `process-${stepIndex}`
  const { isOver, setNodeRef } = useDroppable({
    id: stepId,
  })

  const borderColor = selected
    ? 'border-slate-700 dark:border-slate-200'
    : kind === 'action'
      ? 'border-indigo-500'
      : 'border-slate-200 dark:border-slate-700'

  return (
    <div className="relative group" ref={setNodeRef}>
      <button
        onClick={onClick}
        className={cn(
          'w-full text-left rounded-[10px] border px-3 py-2.5 flex items-center gap-2.5 transition-all',
          'hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
          'bg-white dark:bg-slate-800 active:scale-[0.99]',
          borderColor,
          selected && 'shadow-[0_2px_6px_rgba(0,0,0,0.08)]',
          isOver && 'ring-2 ring-indigo-400 bg-indigo-50 dark:bg-indigo-900/30'
        )}
      >
        <StepNodeCircle kind={kind} n={stepIndex + 1} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-slate-900 dark:text-slate-100 truncate">{title}</p>
          <p className={cn(
            'text-[10px]',
            kind === 'done' ? 'text-green-600' :
              kind === 'progress' ? 'text-amber-600' :
                kind === 'action' ? 'text-indigo-600' : 'text-slate-400'
          )}>
            {t(`status.${kind}`, getStepKindLabel(kind))}
          </p>
        </div>
        {kind === 'action' && (
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
        )}
      </button>

      {/* Mobile insert — visible below selected chip, hidden on md+ */}
      {selected && (
        <div className="md:hidden flex justify-center mt-1 relative">
          <div className="relative">
            <button
              className="w-[18px] h-[18px] rounded-full border border-dashed border-indigo-300 bg-white dark:bg-slate-900 flex items-center justify-center text-indigo-400 hover:border-indigo-500 hover:text-indigo-600 transition-colors text-xs leading-none shadow-sm"
              onPointerDown={(e) => { e.stopPropagation(); setMenuOpen((v) => !v) }}
              aria-label="Insert after this step"
            >
              +
            </button>
            {menuOpen && (
              <MobileInsertDropdown afterIndex={stepIndex} onClose={() => setMenuOpen(false)} />
            )}
          </div>
          {menuOpen && (
            <div className="fixed inset-0 z-10" onPointerDown={() => setMenuOpen(false)} />
          )}
        </div>
      )}
    </div>
  )
}
