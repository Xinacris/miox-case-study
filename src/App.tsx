import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useClaimData } from '@/hooks/useClaimData'
import { useClaimStore } from '@/store/claimStore'
import { Hero } from '@/components/Hero'
import { ChipGrid } from '@/components/ChipGrid'
import { FocusPanel } from '@/components/focus/FocusPanel'
import { ShieldCheck, Moon, Sun } from 'lucide-react'
import { getStepKind } from '@/lib/stepUtils'

export default function App() {
  const { t, i18n } = useTranslation()
  const { data, isLoading, isError } = useClaimData()
  const {
    selectedStepId,
    setSelectedStep,
    dynamicNodes,
    darkMode,
    toggleDarkMode,
    language,
    setLanguage,
  } = useClaimStore()
  const focusRef = useRef<HTMLDivElement>(null)

  // Apply dark class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // Apply language on load (already handled by store rehydration but let's be safe)
  useEffect(() => {
    if (language) {
      i18n.changeLanguage(language)
    }
  }, [language, i18n])

  // Auto-select first action → progress → 0
  useEffect(() => {
    if (!data || selectedStepId) return
    const steps = data.processDetails
    const actionIdx = steps.findIndex((s) => getStepKind(s) === 'action')
    const progressIdx = steps.findIndex((s) => getStepKind(s) === 'progress')
    const idx = actionIdx >= 0 ? actionIdx : progressIdx >= 0 ? progressIdx : 0
    setSelectedStep(`process-${idx}`)
  }, [data, selectedStepId, setSelectedStep])

  const handleSelect = (id: string) => {
    setSelectedStep(id)
    if (window.innerWidth < 1280) {
      setTimeout(() => focusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    }
  }

  const selectedProcessMatch = selectedStepId?.match(/^process-(\d+)$/)
  const selectedProcessIndex = selectedProcessMatch ? parseInt(selectedProcessMatch[1]) : null
  const selectedStep = selectedProcessIndex !== null ? data?.processDetails[selectedProcessIndex] : undefined
  const selectedDynamic =
    selectedStepId && !selectedProcessMatch
      ? dynamicNodes.find((n) => n.id === selectedStepId)
      : undefined

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 h-12 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100">
            {t('header.title')}
          </span>
          <span className="ml-auto text-[11px] text-slate-400 font-mono">{t('header.brand')}</span>
          <button
            onClick={() => setLanguage(language === 'tr' ? 'en' : 'tr')}
            className="ml-3 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors uppercase"
            aria-label="Toggle language"
          >
            {language === 'tr' ? 'TR' : 'EN'}
          </button>
          <button
            onClick={toggleDarkMode}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={t('header.toggleDark')}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <Hero data={data} isLoading={isLoading} />

      {isError && (
        <div className="max-w-[1280px] mx-auto px-4 mt-4">
          <div className="rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-4 text-sm text-red-700 dark:text-red-300">
            {t('error.loadFailed')}
          </div>
        </div>
      )}

      <main className="max-w-[1280px] mx-auto px-4 md:px-8 py-5 md:py-6">
        <div className="xl:grid xl:grid-cols-[420px_1fr] xl:gap-7 xl:items-start">
          {/* Chip grid */}
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.5px] mb-3">
              {t('timeline.allSteps')}
            </p>
            <div className="md:hidden xl:block">
              <ChipGrid steps={data?.processDetails ?? []} dynamicNodes={dynamicNodes}
                selectedId={selectedStepId} onSelect={handleSelect} cols={2} isLoading={isLoading} />
            </div>
            <div className="hidden md:block xl:hidden">
              <ChipGrid steps={data?.processDetails ?? []} dynamicNodes={dynamicNodes}
                selectedId={selectedStepId} onSelect={handleSelect} cols={4} isLoading={isLoading} />
            </div>
          </div>

          {/* Focus panel */}
          <div ref={focusRef} className="mt-5 xl:mt-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.5px] mb-3">
              {t('timeline.stepDetail')}
            </p>
            <FocusPanel
              step={selectedStep}
              dynamicNode={selectedDynamic}
              stepIndex={selectedProcessIndex ?? 0}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
