export type ProcessStatus = 'Completed' | 'Report Completed' | 'In Progress' | 'Pending'

export interface TowingServiceDetail {
  title: 'Towing Service'
  status: ProcessStatus
  pickupLocation: string
  towingDate: string
}

export interface ClaimNotificationDetail {
  title: 'Claim Notification'
  status: ProcessStatus
  dateTime: string
  reportType: string
  reasonForDamage: string
  reportingParty: string
  contact: string
}

export interface AppraisalDetail {
  title: 'Appraisal'
  status: ProcessStatus
  expertAssignmentDate: string
  expertInfo: string
  contact: string
}

export interface SubstituteRentalDetail {
  title: 'Substitute Rental Vehicle'
  status: ProcessStatus
  vehicleDuration: string
  vehicleModel: string
  extraDuration: string
}

export interface FileReviewDetail {
  title: 'File Review'
  status: ProcessStatus
  reviewReferralDate: string
  reviewCompletionDate: string
}

export interface DeductionReasonDetail {
  title: 'Deduction Reason'
  status: ProcessStatus
  actionRequired: string
  occupationalDeduction: string
  appreciationDeduction: string
  policyDeductible: string
  nonDamageAmount: string
}

export interface PaymentInformationDetail {
  title: 'Payment Information'
  status: ProcessStatus
  paidTo: string
  iban: string
  paymentAmount: string
  note: string
}

export interface ClosedDetail {
  title: 'Closed'
  status: ProcessStatus
  completionDate: string
}

export type ProcessDetail =
  | TowingServiceDetail
  | ClaimNotificationDetail
  | AppraisalDetail
  | SubstituteRentalDetail
  | FileReviewDetail
  | DeductionReasonDetail
  | PaymentInformationDetail
  | ClosedDetail

export interface ClaimData {
  title: string
  fileNo: string
  estimatedRemainingTime: string
  currentStatus: string
  processDetails: ProcessDetail[]
}

// Dynamic nodes injected by user
export interface InformationNoteNode {
  id: string
  type: 'information-note'
  title: string
  content: string
  insertedAt: number
}

export interface AdditionalAttachmentNode {
  id: string
  type: 'additional-attachment'
  title: string
  fileName?: string
  fileStatus?: 'idle' | 'analyzing' | 'valid' | 'invalid'
  analysisResult?: string
  insertedAt: number
}

export type DynamicNode = InformationNoteNode | AdditionalAttachmentNode

export interface TimelineItem {
  id: string
  kind: 'process' | 'dynamic'
  index: number // position in the merged list
  data: ProcessDetail | DynamicNode
}
