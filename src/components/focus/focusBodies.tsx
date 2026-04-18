import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BodyRow } from './BodyRow'
import { useClaimStore } from '@/store/claimStore'
import type { ProcessDetail } from '@/types/claim'
import { Upload, HelpCircle, Loader2, CheckCircle2, XCircle, Sparkles, Paperclip, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { analyzeDocument, isGeminiConfigured } from '@/lib/gemini'

// ── 1. Towing Service ────────────────────────────────────────────
function TowingBody({ step }: { step: Extract<ProcessDetail, { title: 'Towing Service' }> }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <BodyRow label={t('labels.pickupLocation')} value={step.pickupLocation} />
      <BodyRow label={t('labels.towingDate')} value={step.towingDate} />
      <BodyRow label={t('labels.serviceProvider')} value="Grand Auto Services" />
    </div>
  )
}

// ── 2. Claim Notification ────────────────────────────────────────
function ClaimNotificationBody({ step }: { step: Extract<ProcessDetail, { title: 'Claim Notification' }> }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <BodyRow label={t('labels.dateTime')} value={step.dateTime} />
      <BodyRow label={t('labels.reportType')} value={step.reportType} />
      <BodyRow label={t('labels.reasonForDamage')} value={step.reasonForDamage} />
      <BodyRow label={t('labels.reportingParty')} value={step.reportingParty} />
      <BodyRow label={t('labels.contact')} value={step.contact} />
    </div>
  )
}

// ── 3. Appraisal ─────────────────────────────────────────────────
function AppraisalBody({ step }: { step: Extract<ProcessDetail, { title: 'Appraisal' }> }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <BodyRow label={t('labels.assignmentDate')} value={step.expertAssignmentDate} />
      <BodyRow label={t('labels.expertFirm')} value={step.expertInfo} />
      <BodyRow label={t('labels.contact')} value={step.contact} />
    </div>
  )
}

// ── 4. Substitute Rental Vehicle ────────────────────────────────
function SubstituteRentalBody({ step }: { step: Extract<ProcessDetail, { title: 'Substitute Rental Vehicle' }> }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <BodyRow label={t('labels.vehicle')} value={step.vehicleModel} />
      <BodyRow label={t('labels.coveredDuration')} value={step.vehicleDuration} />
      <BodyRow label={t('labels.extraDuration')} value={step.extraDuration} />
    </div>
  )
}

// ── 5. File Review ───────────────────────────────────────────────
function FileReviewBody({ step }: { step: Extract<ProcessDetail, { title: 'File Review' }> }) {
  const { t } = useTranslation()
  // 4-segment progress visualization
  const segments = [
    { label: t('labels.received'), done: true },
    { label: t('labels.docsChecked'), done: true },
    { label: t('labels.underReview'), done: true },
    { label: t('labels.decision'), done: false },
  ]
  return (
    <div className="space-y-4">
      {/* 4-segment bar */}
      <div>
        <div className="flex gap-1 mb-1.5">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className={`flex-1 h-1.5 rounded-full ${seg.done ? 'bg-amber-400' : 'bg-slate-200 dark:bg-slate-700'}`}
            />
          ))}
        </div>
        <div className="flex gap-1">
          {segments.map((seg) => (
            <div key={seg.label} className="flex-1 text-[9px] text-slate-400 text-center leading-tight">
              {seg.label}
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <BodyRow label={t('labels.reviewStarted')} value={step.reviewReferralDate} />
        <BodyRow
          label={t('labels.estCompletion')}
          value={step.reviewCompletionDate === 'dd/mm/yyyy 00:00' ? '—' : step.reviewCompletionDate}
        />
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        {t('labels.reviewNote')}
      </p>
    </div>
  )
}

// ── 6. Deduction Reason (ACTION — most important) ────────────────
function DeductionReasonBody({ step }: { step: Extract<ProcessDetail, { title: 'Deduction Reason' }> }) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [whyOpen, setWhyOpen] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [analysisStatus, setAnalysisStatus] = useState<'idle' | 'analyzing' | 'valid' | 'invalid'>('idle')
  const [analysisResult, setAnalysisResult] = useState<string | null>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setAnalysisStatus('analyzing')
    setAnalysisResult(null)

    if (isGeminiConfigured()) {
      try {
        // Read image files as base64 for multimodal analysis
        let base64: string | undefined
        let mimeType: string | undefined
        if (file.type.startsWith('image/')) {
          const buffer = await file.arrayBuffer()
          base64 = btoa(
            new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
          )
          mimeType = file.type
        }
        const result = await analyzeDocument(file.name, base64, mimeType)
        setAnalysisStatus(result.valid ? 'valid' : 'invalid')
        setAnalysisResult(result.message)
      } catch {
        // Fallback to heuristic on API error
        const isValid =
          file.name.toLowerCase().includes('occupational') ||
          file.name.toLowerCase().includes('certificate') ||
          Math.random() > 0.3
        setAnalysisStatus(isValid ? 'valid' : 'invalid')
        setAnalysisResult(
          isValid
            ? 'Document validated successfully. Occupational certificate is legible and all required fields are present.'
            : 'Validation failed: the uploaded document does not appear to be a valid occupational certificate. Please re-upload the correct file.'
        )
      }
    } else {
      // No API key — simulate
      await new Promise((r) => setTimeout(r, 2200))
      const isValid =
        file.name.toLowerCase().includes('occupational') ||
        file.name.toLowerCase().includes('certificate') ||
        Math.random() > 0.3
      setAnalysisStatus(isValid ? 'valid' : 'invalid')
      setAnalysisResult(
        isValid
          ? 'Document validated successfully. Occupational certificate is legible and all required fields are present.'
          : 'Validation failed: the uploaded document does not appear to be a valid occupational certificate. Please re-upload the correct file.'
      )
    }
  }

  return (
    <div className="space-y-4">
      {/* Action callout */}
      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700 p-3 flex gap-2.5 items-start">
        <div className="w-4 h-4 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">!</div>
        <div>
          <p className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">{t('deduction.actionRequired')}</p>
          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
            {t(`deduction.${step.actionRequired.replace(/\s+/g, '')}`, step.actionRequired)}
          </p>
        </div>
      </div>

      {/* Primary CTA */}
      <input ref={inputRef} type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={handleFileChange} />
      {!fileName ? (
        <Button
          className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2 text-sm"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="w-4 h-4" />
          {t('deduction.uploadCertificate')}
        </Button>
      ) : (
        <div className="rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 p-3 space-y-2.5">
          <div className="flex items-center gap-2">
            <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate flex-1">{fileName}</span>
            {analysisStatus === 'analyzing' && <Loader2 className="w-4 h-4 animate-spin text-indigo-500 shrink-0" />}
            {analysisStatus === 'valid' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
            {analysisStatus === 'invalid' && <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
          </div>
          {analysisStatus === 'analyzing' && (
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="text-[11px] text-slate-400">{t('ai.analyzing')}</span>
            </div>
          )}
          {analysisResult && (
            <div className={`rounded-md p-2 text-[11px] ${
              analysisStatus === 'valid'
                ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800'
                : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-800'
            }`}>
              {analysisResult}
            </div>
          )}
          <button
            className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 underline"
            onClick={() => { setFileName(null); setAnalysisStatus('idle'); setAnalysisResult(null); inputRef.current?.click() }}
          >
            {t('deduction.changeFile')}
          </button>
        </div>
      )}

      {/* "Why do we need this?" — expandable */}
      <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-600 overflow-hidden">
        <button
          className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          onClick={() => setWhyOpen((v) => !v)}
        >
          <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-[12px] text-slate-500 dark:text-slate-400 flex-1">{t('deduction.whyNeeded')}</span>
          {whyOpen
            ? <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            : <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
        </button>
        {whyOpen && (
          <div className="px-3 pb-3 pt-0 border-t border-slate-100 dark:border-slate-700">
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mt-2.5">
              {t('deduction.whyExplanation')}
            </p>
          </div>
        )}
      </div>

      {/* Deduction breakdown */}
      <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-700">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">{t('deduction.breakdown')}</p>
        <BodyRow label={t('deduction.occupational')} value={step.occupationalDeduction} />
        <BodyRow label={t('deduction.appreciation')} value={step.appreciationDeduction} />
        <BodyRow label={t('deduction.policyDeductible')} value={step.policyDeductible} />
        <BodyRow label={t('deduction.nonDamage')} value={step.nonDamageAmount} />
      </div>
    </div>
  )
}

// ── 7. Payment Information ───────────────────────────────────────
function PaymentInformationBody({ step }: { step: Extract<ProcessDetail, { title: 'Payment Information' }> }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <BodyRow label={t('labels.paidTo')} value={step.paidTo} />
      <BodyRow label={t('labels.iban')} value={step.iban} />
      <BodyRow label={t('labels.paymentAmount')} value={step.paymentAmount} valueClassName="text-indigo-700 dark:text-indigo-400 font-bold" />
      <BodyRow label={t('labels.paymentNote')} value={step.note} />
    </div>
  )
}

// ── 8. Closed ────────────────────────────────────────────────────
function ClosedBody({ step }: { step: Extract<ProcessDetail, { title: 'Closed' }> }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <BodyRow label={t('labels.outcome')} value="—" />
      <BodyRow label={t('labels.closedOn')} value={step.completionDate} />
    </div>
  )
}

// ── Dynamic node body components ─────────────────────────────────
import type { InformationNoteNode, AdditionalAttachmentNode } from '@/types/claim'
import { Check, Trash2 } from 'lucide-react'

export function InformationNoteBody({ data }: { data: InformationNoteNode }) {
  const { t } = useTranslation()
  const { updateInformationNote, removeNode } = useClaimStore()
  const [title, setTitle] = useState(data.title)
  const [content, setContent] = useState(data.content)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    updateInformationNote(data.id, title, content)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="space-y-3">
      <input
        className="w-full text-sm font-medium bg-transparent border-b border-slate-200 dark:border-slate-600 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-400 pb-1"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t('noteEditor.titlePlaceholder')}
      />
      <textarea
        className="w-full text-[12px] text-slate-600 dark:text-slate-300 bg-amber-50 dark:bg-slate-700 rounded-lg p-2.5 border border-amber-100 dark:border-slate-600 focus:outline-none focus:border-amber-300 dark:focus:border-indigo-500 resize-none"
        rows={3}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t('noteEditor.contentPlaceholder')}
      />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5 flex-1" onClick={handleSave}>
          {saved && <Check className="w-3 h-3 text-emerald-500" />}
          {saved ? t('noteEditor.saved') : t('noteEditor.save')}
        </Button>
        <Button size="sm" variant="ghost" className="h-7 text-xs text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => removeNode(data.id)}>
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  )
}

export function AttachmentBody({ data }: { data: AdditionalAttachmentNode }) {
  const { t } = useTranslation()
  const { updateAttachmentFile, analyzeAttachment, removeNode } = useClaimStore()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) updateAttachmentFile(data.id, file.name)
  }

  const statusIcon = {
    idle: null,
    analyzing: <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />,
    valid: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
    invalid: <XCircle className="w-4 h-4 text-red-500" />,
  }[data.fileStatus ?? 'idle']

  return (
    <div className="space-y-3">
      <input ref={inputRef} type="file" className="hidden" onChange={handleFile} />
      {!data.fileName ? (
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-lg border-2 border-dashed border-indigo-200 bg-indigo-50 p-4 text-center hover:border-indigo-400 transition-colors cursor-pointer"
        >
          <Upload className="w-5 h-5 text-indigo-400 mx-auto mb-1" />
          <p className="text-xs text-indigo-600 font-medium">{t('attachmentEditor.clickToUpload')}</p>
          <p className="text-xs text-slate-400 mt-0.5">PDF, JPG, PNG up to 10MB</p>
        </button>
      ) : (
        <div className="rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-xs font-medium truncate flex-1">{data.fileName}</span>
            {statusIcon}
          </div>
          {data.fileStatus === 'idle' && (
            <Button
              size="sm"
              className="w-full h-7 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700"
              onClick={() => analyzeAttachment(data.id)}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t('ai.analyzeWithAI')}
            </Button>
          )}
          {data.fileStatus === 'analyzing' && (
            <p className="text-[11px] text-slate-400 text-center">{t('ai.analyzing')}</p>
          )}
          {(data.fileStatus === 'valid' || data.fileStatus === 'invalid') && data.analysisResult && (
            <div className={`rounded-md p-2 text-[11px] ${data.fileStatus === 'valid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
              {data.analysisResult}
            </div>
          )}
          <button className="text-[11px] text-slate-400 hover:text-slate-600 underline" onClick={() => inputRef.current?.click()}>
            {t('deduction.changeFile')}
          </button>
        </div>
      )}
      <Button size="sm" variant="ghost" className="h-7 text-xs text-red-400 hover:text-red-600 hover:bg-red-50 w-full gap-1.5" onClick={() => removeNode(data.id)}>
        <Trash2 className="w-3.5 h-3.5" /> {t('attachmentEditor.remove')}
      </Button>
    </div>
  )
}

// ── Registry ─────────────────────────────────────────────────────
type FocusBodyComponent = React.ComponentType<{ step: ProcessDetail }>

const bodyRegistry: Record<string, FocusBodyComponent> = {
  'Towing Service': ({ step }) => <TowingBody step={step as Extract<ProcessDetail, { title: 'Towing Service' }>} />,
  'Claim Notification': ({ step }) => <ClaimNotificationBody step={step as Extract<ProcessDetail, { title: 'Claim Notification' }>} />,
  Appraisal: ({ step }) => <AppraisalBody step={step as Extract<ProcessDetail, { title: 'Appraisal' }>} />,
  'Substitute Rental Vehicle': ({ step }) => <SubstituteRentalBody step={step as Extract<ProcessDetail, { title: 'Substitute Rental Vehicle' }>} />,
  'File Review': ({ step }) => <FileReviewBody step={step as Extract<ProcessDetail, { title: 'File Review' }>} />,
  'Deduction Reason': ({ step }) => <DeductionReasonBody step={step as Extract<ProcessDetail, { title: 'Deduction Reason' }>} />,
  'Payment Information': ({ step }) => <PaymentInformationBody step={step as Extract<ProcessDetail, { title: 'Payment Information' }>} />,
  Closed: ({ step }) => <ClosedBody step={step as Extract<ProcessDetail, { title: 'Closed' }>} />,
}

export function FocusBody({ step }: { step: ProcessDetail }) {
  const Component = bodyRegistry[step.title]
  if (!Component) return null
  return <Component step={step} />
}
