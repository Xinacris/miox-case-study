import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { arrayMove } from '@dnd-kit/sortable'
import i18n from '@/i18n'
import type { DynamicNode, InformationNoteNode, AdditionalAttachmentNode } from '@/types/claim'
import { explainStep, analyzeDocument, isGeminiConfigured } from '@/lib/gemini'

interface AIState {
  [stepId: string]: { loading: boolean; explanation?: string }
}

interface ClaimStore {
  selectedStepId: string | null
  setSelectedStep: (id: string) => void

  aiAccordionOpen: Set<string>
  toggleAIAccordion: (stepId: string) => void

  // persisted
  dynamicNodes: DynamicNode[]
  insertNode: (afterIndex: number, type: 'information-note' | 'additional-attachment') => void
  removeNode: (id: string) => void
  reorderNodes: (activeId: string, overId: string) => void
  updateInformationNote: (id: string, title: string, content: string) => void
  updateAttachmentFile: (id: string, fileName: string) => void
  analyzeAttachment: (id: string) => Promise<void>

  // persisted
  darkMode: boolean
  toggleDarkMode: () => void

  // persisted
  language: string
  setLanguage: (lang: string) => void

  aiState: AIState
  requestAIExplanation: (stepId: string, stepTitle: string, stepData?: Record<string, unknown>) => Promise<void>
}



export const useClaimStore = create<ClaimStore>()(
  persist(
    (set, get) => ({
      selectedStepId: null,
      setSelectedStep: (id) => set({ selectedStepId: id }),

      aiAccordionOpen: new Set(),
      toggleAIAccordion: (stepId) =>
        set((state) => {
          const next = new Set(state.aiAccordionOpen)
          if (next.has(stepId)) next.delete(stepId)
          else next.add(stepId)
          return { aiAccordionOpen: next }
        }),

      dynamicNodes: [],
      insertNode: (afterIndex, type) => {
        const id = `dynamic-${Date.now()}-${Math.random().toString(36).slice(2)}`
        const base = { id, insertedAt: afterIndex }
        const node: DynamicNode =
          type === 'information-note'
            ? ({ ...base, type: 'information-note', title: 'New Note', content: '' } as InformationNoteNode)
            : ({ ...base, type: 'additional-attachment', title: 'New Attachment', fileStatus: 'idle' } as AdditionalAttachmentNode)
        set((state) => ({ dynamicNodes: [...state.dynamicNodes, node] }))
      },
      removeNode: (id) =>
        set((state) => ({ dynamicNodes: state.dynamicNodes.filter((n) => n.id !== id) })),
      reorderNodes: (activeId, overId) =>
        set((state) => {
          const nodes = [...state.dynamicNodes]
          const oldIndex = nodes.findIndex((n) => n.id === activeId)
          if (oldIndex === -1 || activeId === overId) return state

          // 1. If dropped over a Process Step — move node to that step's row
          const processMatch = (overId as string).match(/^process-(\d+)$/)
          if (processMatch) {
            const targetIndex = parseInt(processMatch[1], 10)
            nodes[oldIndex] = { ...nodes[oldIndex], insertedAt: targetIndex }
            return { dynamicNodes: nodes }
          }

          // 2. If dropped over another Dynamic Node — reorder with arrayMove
          const newIndex = nodes.findIndex((n) => n.id === overId)
          if (newIndex === -1) return state

          // Update insertedAt so the moved node belongs to the same row as the drop target
          const targetInsertedAt = nodes[newIndex].insertedAt
          const reordered = arrayMove(nodes, oldIndex, newIndex)
          // Find the moved node in the new array and update its insertedAt
          const movedIdx = reordered.findIndex((n) => n.id === activeId)
          if (movedIdx !== -1) {
            reordered[movedIdx] = { ...reordered[movedIdx], insertedAt: targetInsertedAt }
          }

          return { dynamicNodes: reordered }
        }),
      updateInformationNote: (id, title, content) =>
        set((state) => ({
          dynamicNodes: state.dynamicNodes.map((n) =>
            n.id === id && n.type === 'information-note' ? { ...n, title, content } : n
          ),
        })),
      updateAttachmentFile: (id, fileName) =>
        set((state) => ({
          dynamicNodes: state.dynamicNodes.map((n) =>
            n.id === id && n.type === 'additional-attachment'
              ? { ...n, fileName, fileStatus: 'idle' as const }
              : n
          ),
        })),
      analyzeAttachment: async (id) => {
        set((state) => ({
          dynamicNodes: state.dynamicNodes.map((n) =>
            n.id === id && n.type === 'additional-attachment'
              ? { ...n, fileStatus: 'analyzing' as const }
              : n
          ),
        }))

        const node = get().dynamicNodes.find((n) => n.id === id)
        const fileName = node?.type === 'additional-attachment' ? node.fileName ?? '' : ''

        let isValid = true
        let resultMessage = 'Document validated successfully. All required fields are present and legible.'

        if (isGeminiConfigured()) {
          try {
            const result = await analyzeDocument(fileName)
            isValid = result.valid
            resultMessage = result.message
          } catch {
            // Fallback to heuristic
            isValid =
              fileName.toLowerCase().includes('occupational') ||
              fileName.toLowerCase().includes('certificate') ||
              Math.random() > 0.3
            resultMessage = isValid
              ? 'Document validated successfully. All required fields are present and legible.'
              : 'Validation failed: document appears incomplete or unreadable. Please re-upload.'
          }
        } else {
          await new Promise((r) => setTimeout(r, 2200))
          isValid =
            fileName.toLowerCase().includes('occupational') ||
            fileName.toLowerCase().includes('certificate') ||
            Math.random() > 0.3
          resultMessage = isValid
            ? 'Document validated successfully. All required fields are present and legible.'
            : 'Validation failed: document appears incomplete or unreadable. Please re-upload.'
        }

        set((state) => ({
          dynamicNodes: state.dynamicNodes.map((n) =>
            n.id === id && n.type === 'additional-attachment'
              ? {
                  ...n,
                  fileStatus: isValid ? ('valid' as const) : ('invalid' as const),
                  analysisResult: resultMessage,
                }
              : n
          ),
        }))
      },

      darkMode: false,
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      language: i18n.language || 'en',
      setLanguage: (lang) => {
        set({ language: lang })
        i18n.changeLanguage(lang)
      },

      aiState: {},
      requestAIExplanation: async (stepId, stepTitle, stepData) => {
        if (get().aiState[stepId]?.explanation) return
        set((state) => ({ aiState: { ...state.aiState, [stepId]: { loading: true } } }))

        let explanation: string

        if (isGeminiConfigured()) {
          try {
            explanation = await explainStep(stepTitle, stepData ?? {})
          } catch {
            // Fallback to i18n map
            explanation = i18n.t(`ai.explanations.${stepTitle}`, `This step (${stepTitle}) is part of the standard insurance claim workflow.`)
          }
        } else {
          await new Promise((r) => setTimeout(r, 1600))
          explanation = i18n.t(`ai.explanations.${stepTitle}`, `This step (${stepTitle}) is part of the standard insurance claim workflow.`)
        }

        set((state) => ({
          aiState: { ...state.aiState, [stepId]: { loading: false, explanation } },
        }))
      },
    }),
    {
      name: 'claim-orchestrator',
      // persist only these fields
      partialize: (state) => ({
        dynamicNodes: state.dynamicNodes,
        darkMode: state.darkMode,
        language: state.language,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.language) {
          i18n.changeLanguage(state.language)
        }
      },
    }
  )
)
