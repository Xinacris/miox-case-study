import { useState } from 'react'
import { DndContext, closestCenter, DragEndEvent, DragStartEvent, DragOverlay, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, useSortable, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useTranslation } from 'react-i18next'
import { StepChip } from '@/components/StepChip'
import { Skeleton } from '@/components/ui/skeleton'
import { getStepKind } from '@/lib/stepUtils'
import type { ProcessDetail, DynamicNode } from '@/types/claim'
import { StickyNote, Paperclip, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useClaimStore } from '@/store/claimStore'

function InsertDropdown({ afterIndex, onClose }: { afterIndex: number; onClose: () => void }) {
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

type GridCols = 2 | 4

/** Presentational chip — used both inline and inside DragOverlay */
function DynamicChipContent({
  node,
  selected,
  isDragging,
  isOverlay,
}: {
  node: DynamicNode
  selected: boolean
  isDragging?: boolean
  isOverlay?: boolean
}) {
  const { t } = useTranslation()
  const isNote = node.type === 'information-note'
  return (
    <div
      className={cn(
        'w-full text-left rounded-[10px] border px-3 py-2.5 flex items-center gap-2.5',
        'bg-white dark:bg-slate-800',
        isDragging && !isOverlay && 'opacity-30',
        isOverlay && 'shadow-xl ring-2 ring-indigo-400 scale-[1.03]',
        selected && !isDragging
          ? 'border-slate-900 dark:border-slate-100 shadow-[0_2px_6px_rgba(0,0,0,0.08)]'
          : 'border-dashed border-slate-300 dark:border-slate-600'
      )}
    >
      <GripVertical className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
      <div className={cn('w-6 h-6 rounded-full flex items-center justify-center shrink-0',
        isNote ? 'bg-amber-100 dark:bg-amber-900/40' : 'bg-purple-100 dark:bg-purple-900/40')}>
        {isNote
          ? <StickyNote className="w-3 h-3 text-amber-600 dark:text-amber-400" />
          : <Paperclip className="w-3 h-3 text-purple-600 dark:text-purple-400" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12px] font-semibold text-slate-900 dark:text-slate-100 truncate">
          {isNote ? (node as { title: string }).title : t('timeline.attachment')}
        </p>
        <p className="text-[10px] text-slate-400">{isNote ? t('timeline.note') : t('timeline.file')}</p>
      </div>
    </div>
  )
}

/** Sortable wrapper */
function DynamicChip({
  node,
  selected,
  onClick,
}: {
  node: DynamicNode
  selected: boolean
  onClick: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: node.id,
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? undefined,
    zIndex: isDragging ? 50 : 'auto',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="touch-none cursor-grab active:cursor-grabbing !mt-4 !mb-2"
      onClick={onClick}
      {...attributes}
      {...listeners}
    >
      <DynamicChipContent node={node} selected={selected} isDragging={isDragging} />
    </div>
  )
}

interface ChipGridProps {
  steps: ProcessDetail[]
  dynamicNodes: DynamicNode[]
  selectedId: string | null
  onSelect: (id: string) => void
  cols: GridCols
  isLoading?: boolean
}

export function ChipGrid({ steps, dynamicNodes, selectedId, onSelect, cols, isLoading }: ChipGridProps) {
  const [openRowMenu, setOpenRowMenu] = useState<number | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const { reorderNodes } = useClaimStore()
  const { t } = useTranslation()

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (over && active.id !== over.id) {
      reorderNodes(active.id as string, over.id as string)
    }
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  if (isLoading) {
    return (
      <div className={`grid gap-1.5 ${cols === 4 ? 'grid-cols-4' : 'grid-cols-2'}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-[10px]" />
        ))}
      </div>
    )
  }

  const gridClass = cols === 4 ? 'grid-cols-4' : 'grid-cols-2'
  const rowSize = cols
  const rows: ProcessDetail[][] = []
  for (let i = 0; i < steps.length; i += rowSize) {
    rows.push(steps.slice(i, i + rowSize))
  }

  // Group dynamic nodes by insertedAt row
  const getRowForInsertedAt = (insertedAt: number) => Math.floor(insertedAt / rowSize)

  const activeNode = activeId ? dynamicNodes.find((n) => n.id === activeId) : null

  // Build a flat interleaved list of elements for proper dnd-kit tracking
  // Each element is either a "row" of process steps or a dynamic node
  type RenderItem =
    | { type: 'step-row'; rowIdx: number; row: ProcessDetail[] }
    | { type: 'dynamic'; node: DynamicNode }
    | { type: 'insert-divider'; rowIdx: number; lastInRow: number }

  const renderItems: RenderItem[] = []
  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const row = rows[rowIdx]
    const lastInRow = rowIdx * rowSize + row.length - 1
    const isLastRow = rowIdx === rows.length - 1

    renderItems.push({ type: 'step-row', rowIdx, row })

    // Dynamic nodes belonging to this row
    const rowDynNodes = dynamicNodes.filter(
      (n) => getRowForInsertedAt(n.insertedAt) === rowIdx
    )
    for (const node of rowDynNodes) {
      renderItems.push({ type: 'dynamic', node })
    }

    if (!isLastRow) {
      renderItems.push({ type: 'insert-divider', rowIdx, lastInRow })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={dynamicNodes.map((n) => n.id)} strategy={verticalListSortingStrategy}>
        {/* Single flat container — all sortable items are siblings here */}
        <div className='space-y-2 md:space-y-0'>
          {renderItems.map((item) => {
            if (item.type === 'step-row') {
              const { rowIdx, row } = item
              return (
                <div key={`row-${rowIdx}`} className={`grid gap-2 ${gridClass}`}>
                  {row.map((step, colIdx) => {
                    const stepIdx = rowIdx * rowSize + colIdx
                    const stepId = `process-${stepIdx}`
                    return (
                      <StepChip
                        key={stepId}
                        stepIndex={stepIdx}
                        title={t(`stepTitles.${step.title}` as any, step.title)}
                        kind={getStepKind(step)}
                        selected={selectedId === stepId}
                        onClick={() => onSelect(stepId)}
                      />
                    )
                  })}
                </div>
              )
            }

            if (item.type === 'dynamic') {
              const { node } = item
              return (
                <DynamicChip
                  key={node.id}
                  node={node}
                  selected={selectedId === node.id}
                  onClick={() => onSelect(node.id)}
                />
              )
            }

            if (item.type === 'insert-divider') {
              const { rowIdx, lastInRow } = item
              return (
                <div key={`divider-${rowIdx}`} className="hidden md:flex justify-center items-center my-1 group opacity-0 hover:opacity-100 transition-opacity !my-1">
                  <div className="relative mx-2">
                    <button
                      className="w-[18px] h-[18px] rounded-full border border-dashed border-indigo-300 bg-white dark:bg-slate-900 flex items-center justify-center text-indigo-400 hover:border-indigo-500 hover:text-indigo-600 transition-colors text-xs leading-none shadow-sm shrink-0 cursor-pointer"
                      onPointerDown={(e) => { e.stopPropagation(); setOpenRowMenu(openRowMenu === rowIdx ? null : rowIdx) }}
                      aria-label="Insert after this row"
                    >
                      +
                    </button>
                    {openRowMenu === rowIdx && (
                      <InsertDropdown afterIndex={lastInRow} onClose={() => setOpenRowMenu(null)} />
                    )}
                  </div>
                  {openRowMenu === rowIdx && (
                    <div className="fixed inset-0 z-10" onPointerDown={() => setOpenRowMenu(null)} />
                  )}
                </div>
              )
            }

            return null
          })}
        </div>
      </SortableContext>

      {/* Drag overlay — renders outside the sortable context for smooth visuals */}
      <DragOverlay dropAnimation={{
        duration: 200,
        easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
      }}>
        {activeNode ? (
          <DynamicChipContent node={activeNode} selected={false} isOverlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
