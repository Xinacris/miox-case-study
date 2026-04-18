import { z } from 'zod'

const ProcessStatusSchema = z.enum(['Completed', 'Report Completed', 'In Progress', 'Pending'])

const TowingServiceSchema = z.object({
  title: z.literal('Towing Service'),
  status: ProcessStatusSchema,
  pickupLocation: z.string(),
  towingDate: z.string(),
})

const ClaimNotificationSchema = z.object({
  title: z.literal('Claim Notification'),
  status: ProcessStatusSchema,
  dateTime: z.string(),
  reportType: z.string(),
  reasonForDamage: z.string(),
  reportingParty: z.string(),
  contact: z.string(),
})

const AppraisalSchema = z.object({
  title: z.literal('Appraisal'),
  status: ProcessStatusSchema,
  expertAssignmentDate: z.string(),
  expertInfo: z.string(),
  contact: z.string(),
})

const SubstituteRentalSchema = z.object({
  title: z.literal('Substitute Rental Vehicle'),
  status: ProcessStatusSchema,
  vehicleDuration: z.string(),
  vehicleModel: z.string(),
  extraDuration: z.string(),
})

const FileReviewSchema = z.object({
  title: z.literal('File Review'),
  status: ProcessStatusSchema,
  reviewReferralDate: z.string(),
  reviewCompletionDate: z.string(),
})

const DeductionReasonSchema = z.object({
  title: z.literal('Deduction Reason'),
  status: ProcessStatusSchema,
  actionRequired: z.string(),
  occupationalDeduction: z.string(),
  appreciationDeduction: z.string(),
  policyDeductible: z.string(),
  nonDamageAmount: z.string(),
})

const PaymentInformationSchema = z.object({
  title: z.literal('Payment Information'),
  status: ProcessStatusSchema,
  paidTo: z.string(),
  iban: z.string(),
  paymentAmount: z.string(),
  note: z.string(),
})

const ClosedSchema = z.object({
  title: z.literal('Closed'),
  status: ProcessStatusSchema,
  completionDate: z.string(),
})

export const ProcessDetailSchema = z.discriminatedUnion('title', [
  TowingServiceSchema,
  ClaimNotificationSchema,
  AppraisalSchema,
  SubstituteRentalSchema,
  FileReviewSchema,
  DeductionReasonSchema,
  PaymentInformationSchema,
  ClosedSchema,
])

export const ClaimDataSchema = z.object({
  title: z.string(),
  fileNo: z.string(),
  estimatedRemainingTime: z.string(),
  currentStatus: z.string(),
  processDetails: z.array(ProcessDetailSchema),
})
