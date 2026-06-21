import { useState, useEffect, useCallback } from 'react'
import { Loader2 } from 'lucide-react'
import { UploadZone } from './UploadZone'
import { ResultView } from './ResultView'
import { docSections, complianceFindings } from '../../lib/data'

type State = 'upload' | 'loading' | 'result'

const steps = [
  { text: 'Индексируем документ...', pct: 20 },
  { text: 'Извлекаем ключевые положения...', pct: 45 },
  { text: 'Ищем релевантные НПА...', pct: 70 },
  { text: 'Проверяем соответствие...', pct: 90 },
  { text: 'Формируем отчёт...', pct: 100 },
]

export function ComplianceScreen() {
  const [state, setState] = useState<State>('upload')
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)

  const startLoading = useCallback(() => {
    setState('loading')
    setStep(0)
    setProgress(0)
  }, [])

  useEffect(() => {
    if (state !== 'loading') return
    const iv = setInterval(() => {
      setStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(iv)
          setTimeout(() => setState('result'), 400)
          return prev
        }
        return prev + 1
      })
    }, 700)
    return () => clearInterval(iv)
  }, [state])

  useEffect(() => {
    if (state !== 'loading') return
    const target = steps[step]?.pct ?? 0
    const iv = setInterval(() => {
      setProgress(p => {
        if (p >= target) { clearInterval(iv); return target }
        return Math.min(p + 3, target)
      })
    }, 30)
    return () => clearInterval(iv)
  }, [state, step])

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b border-gray-200 bg-white shrink-0">
        <h2 className="text-base font-semibold">Проверка документа на соответствие НПА</h2>
        <p className="text-[13px] text-gray-500 mt-0.5">Загрузите документ для анализа на соответствие законодательству РК</p>
      </div>

      <div className="flex-1 overflow-hidden">
        {state === 'upload' && (
          <div className="flex items-center justify-center h-full p-10">
            <UploadZone onSelectExample={() => startLoading()} />
          </div>
        )}

        {state === 'loading' && (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-5">
              <Loader2 size={48} className="animate-spin text-[#1E2A4A]" />
              <p className="text-sm font-medium text-gray-600">{steps[step]?.text}</p>
              <div className="w-60 h-1 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#1E2A4A] to-[#28385F] rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        )}

        {state === 'result' && <ResultView sections={docSections} findings={complianceFindings} />}
      </div>
    </div>
  )
}
