import type { ProcessDetail } from '@/types/claim'

export type StepKind = 'done' | 'progress' | 'pending' | 'action'

export function getStepKind(step: ProcessDetail): StepKind {
  if (step.status === 'Completed' || step.status === 'Report Completed') return 'done'
  if (step.status === 'In Progress') return 'progress'
  if ('actionRequired' in step && step.status === 'Pending') return 'action'
  return 'pending'
}

export function getStepKindLabel(kind: StepKind): string {
  return { done: 'Done', progress: 'In progress', pending: 'Pending', action: 'Action needed' }[kind]
}
