import { useState, useEffect, useRef, useCallback } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react'
import type { DocSection, ComplianceFinding } from '../../types'

interface ResultViewProps {
  sections: DocSection[]
  findings: ComplianceFinding[]
}

type Severity = 'critical' | 'warning' | 'ok'

const severityConfig = {
  critical: { icon: AlertCircle, label: 'Критично', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  warning: { icon: AlertTriangle, label: 'Требует внимания', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  ok: { icon: CheckCircle2, label: 'Соответствует', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
} as const

const highlightClass: Record<string, string> = {
  red: 'border-l-4 border-red-500 bg-red-50',
  yellow: 'border-l-4 border-amber-500 bg-amber-50',
  none: 'border-l-4 border-transparent',
}

function DonutChart() {
  const [score, setScore] = useState(0)
  const r = 48
  const c = 2 * Math.PI * r

  useEffect(() => {
    let frame: number
    const start = performance.now()
    function tick(now: number) {
      const p = Math.min((now - start) / 1200, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setScore(Math.round(eased * 78))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="flex flex-col items-center gap-2 mb-6 pb-6 border-b border-gray-200">
      <div className="relative w-[120px] h-[120px]">
        <svg width="120" height="120" className="-rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#E5E7EB" strokeWidth="10" />
          <circle cx="60" cy="60" r={r} fill="none" stroke="#D97706" strokeWidth="10"
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (score / 100) * c} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[28px] font-bold text-gray-900">{score}</span>
          <span className="text-[11px] text-gray-500">из 100</span>
        </div>
      </div>
      <span className="text-sm font-semibold">Compliance Score</span>
    </div>
  )
}

export function ResultView({ sections, findings }: ResultViewProps) {
  const [highlighted, setHighlighted] = useState<string | null>(null)
  const [openGroups, setOpenGroups] = useState<Record<Severity, boolean>>({ critical: true, warning: true, ok: false })
  const refs = useRef<Record<string, HTMLDivElement | null>>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const highlight = useCallback((id: string) => {
    if (timer.current) clearTimeout(timer.current)
    setHighlighted(id)
    refs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    timer.current = setTimeout(() => setHighlighted(null), 3000)
  }, [])

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const grouped: Record<Severity, ComplianceFinding[]> = {
    critical: findings.filter(f => f.severity === 'critical'),
    warning: findings.filter(f => f.severity === 'warning'),
    ok: findings.filter(f => f.severity === 'ok'),
  }

  return (
    <div className="flex h-full min-h-0 gap-0">
      {/* Document */}
      <div className="flex-1 overflow-y-auto p-6 border-r border-gray-200">
        <h3 className="text-base font-semibold mb-1">Политика обработки персональных данных</h3>
        <p className="text-xs text-gray-500 mb-5">ООО «inDrive» · 12 страниц · Последнее обновление: 15.01.2026</p>
        <div className="flex flex-col gap-4">
          {sections.map(s => (
            <div key={s.id} ref={el => { refs.current[s.id] = el }}
              className={`rounded-lg p-3.5 transition-all duration-300 ${highlightClass[s.highlight]} ${highlighted === s.id ? 'ring-2 ring-[#1E2A4A] ring-offset-2' : ''}`}>
              <h4 className="text-sm font-semibold mb-2">{s.title}</h4>
              <p className="text-[13px] leading-relaxed text-gray-700">{s.content}</p>
              {s.note && <p className={`text-xs italic mt-2 ${s.highlight === 'red' ? 'text-red-700' : 'text-amber-700'}`}>{s.note}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Findings */}
      <div className="w-[380px] shrink-0 bg-gray-50/80 p-6 overflow-y-auto">
        <DonutChart />
        <div className="flex flex-col gap-3">
          {(Object.keys(grouped) as Severity[]).map(sev => {
            const cfg = severityConfig[sev]
            const items = grouped[sev]
            const open = openGroups[sev]
            const Icon = cfg.icon
            return (
              <div key={sev} className={`rounded-lg border ${cfg.border} overflow-hidden`}>
                <button onClick={() => setOpenGroups(p => ({ ...p, [sev]: !p[sev] }))}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 ${cfg.bg} transition-colors`}>
                  <ChevronRight size={14} className={`text-gray-400 transition-transform ${open ? 'rotate-90' : ''}`} />
                  <Icon size={16} className={cfg.color} />
                  <span className={`text-[13px] font-semibold ${cfg.color}`}>{cfg.label}</span>
                  <span className={`ml-auto text-[11px] font-semibold ${cfg.color}`}>({items.length})</span>
                </button>
                {open && (
                  <div className="bg-white divide-y divide-gray-100">
                    {items.map(f => (
                      <button key={f.id} onClick={() => highlight(f.docSectionId)}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-gray-50 transition-colors">
                        <span className="block text-[12px] font-medium text-gray-800">{f.title}</span>
                        {f.description && <span className="block text-[11px] text-gray-500">{f.description}</span>}
                        <span className="block text-[11px] text-blue-600 mt-0.5">{f.lawRef}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
