import { useState } from 'react'
import { FileText, CheckCircle2, XCircle, Scale, Tv, Building2, ChevronRight, Search, Lightbulb } from 'lucide-react'
import { comparisonData } from '../../lib/data'

interface RichResponseProps {
  onCitationClick: (id: number) => void
}

function Ref({ id, onClick }: { id: number; onClick: (id: number) => void }) {
  return (
    <button onClick={() => onClick(id)}
      className="inline-flex items-center justify-center w-5 h-5 bg-[#C8973A] text-white rounded text-[11px] font-semibold mx-0.5 align-middle hover:bg-[#1E2A4A] transition-colors cursor-pointer">
      {id}
    </button>
  )
}

function Chip({ icon: Icon, text, tooltip }: { icon: typeof Scale; text: string; tooltip: string }) {
  return (
    <div className="group relative inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium cursor-pointer hover:border-[#28385F] hover:bg-[#FBF6EA] hover:-translate-y-px hover:shadow-sm transition-all">
      <Icon size={14} className="text-[#1E2A4A]" />
      {text}
      <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#0E1322] text-gray-200 px-3 py-1.5 rounded-md text-[11px] whitespace-nowrap z-50">
        {tooltip}
      </div>
    </div>
  )
}

export function RichResponse({ onCitationClick }: RichResponseProps) {
  const [explainOpen, setExplainOpen] = useState(false)

  return (
    <div>
      {/* Summary */}
      <div className="bg-gray-100 border-l-[3px] border-[#1E2A4A] rounded-r-lg p-3.5 my-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          <FileText size={13} /> Найденный НПА
        </div>
        <span className="text-[13px]">
          Кодекс РК <strong>«О здоровье народа и системе здравоохранения»</strong> от 7 июля 2020 года №360-VI, <strong>статья 159</strong>{' '}
          <Ref id={1} onClick={onCitationClick} />
        </span>
      </div>

      {/* Citation */}
      <div className="bg-[#FBF6EA] border-l-[3px] border-[#C8973A] rounded-r-lg p-3.5 my-3 font-mono text-[13px] leading-relaxed text-[#1E2A4A]">
        <strong>Ст. 159, п.3:</strong> «Розничная реализация алкогольной продукции запрещается в торговых объектах с 23 часов 00 минут до 08 часов 00 минут следующих суток, за исключением реализации в ресторанах, барах и кафе.»
      </div>

      <p className="my-3 text-sm">Ваше предложение — сдвинуть ограничение с <strong>23:00</strong> на <strong>22:00</strong>. Вот анализ последствий:</p>

      {/* Pros/Cons */}
      <div className="grid grid-cols-2 gap-3 my-4">
        <div className="rounded-lg overflow-hidden">
          <div className="flex items-center gap-1.5 px-3.5 py-2.5 bg-emerald-50 text-emerald-700 text-[13px] font-semibold">
            <CheckCircle2 size={16} /> Аргументы ЗА
          </div>
          <div>
            {[
              'Снижение ночных правонарушений на 15-20% (опыт Турции, 2013)',
              'Соответствие Концепции здорового образа жизни РК до 2030',
            ].map((t, i) => (
              <div key={i} className="flex gap-2 px-3.5 py-2 border-b border-gray-100 text-[13px]">
                <span className="text-emerald-500 shrink-0">•</span><span>{t}</span>
              </div>
            ))}
            <div className="flex gap-2 px-3.5 py-2 text-[13px]">
              <span className="text-emerald-500 shrink-0">•</span>
              <span>Поддержка 67% населения (опрос МЗ РК, 2024) <Ref id={2} onClick={onCitationClick} /></span>
            </div>
          </div>
        </div>
        <div className="rounded-lg overflow-hidden">
          <div className="flex items-center gap-1.5 px-3.5 py-2.5 bg-red-50 text-red-700 text-[13px] font-semibold">
            <XCircle size={16} /> Аргументы ПРОТИВ
          </div>
          <div>
            {[
              'Потери малого бизнеса: ~12% выручки магазинов у дома',
              'Рост теневой торговли — опыт РФ (2012) показал +8%',
            ].map((t, i) => (
              <div key={i} className="flex gap-2 px-3.5 py-2 border-b border-gray-100 text-[13px]">
                <span className="text-red-500 shrink-0">•</span><span>{t}</span>
              </div>
            ))}
            <div className="flex gap-2 px-3.5 py-2 text-[13px]">
              <span className="text-red-500 shrink-0">•</span>
              <span>Противоречие с Предпринимательским кодексом, ст.194 (свобода торговли) <Ref id={3} onClick={onCitationClick} /></span>
            </div>
          </div>
        </div>
      </div>

      {/* Affected Laws */}
      <div className="my-4">
        <div className="text-[13px] font-semibold text-gray-500 mb-2">Затронутые НПА (4)</div>
        <div className="flex flex-wrap gap-2">
          <Chip icon={Scale} text="Кодекс о здоровье народа, ст.159" tooltip="Прямое изменение: пункт 3 статьи 159" />
          <Chip icon={FileText} text="Предпринимательский кодекс, ст.194" tooltip="Потенциальный конфликт: ограничение свободы торговли" />
          <Chip icon={Tv} text="Закон о рекламе, ст.13" tooltip="Косвенное влияние: реклама алкоголя" />
          <Chip icon={Building2} text="Закон о местном самоуправлении, ст.31" tooltip="Регионы могут устанавливать доп. ограничения" />
        </div>
      </div>

      {/* Explainability */}
      <div className="my-4 border border-gray-200 rounded-lg overflow-hidden">
        <button onClick={() => setExplainOpen(!explainOpen)}
          className="w-full flex items-center gap-2 px-3.5 py-2.5 bg-gray-50 hover:bg-gray-100 transition-colors text-[13px] font-semibold text-left">
          <ChevronRight size={14} className={`transition-transform ${explainOpen ? 'rotate-90' : ''}`} />
          <Search size={14} className="text-gray-400" />
          Как получен результат (Explainability)
        </button>
        <div className={`overflow-hidden transition-all duration-300 ${explainOpen ? 'max-h-48 px-3.5 py-3' : 'max-h-0'}`}>
          <p className="text-[13px] leading-relaxed text-gray-600">
            Система проанализировала <strong>4 связанных НПА</strong> и <strong>12 перекрёстных ссылок</strong>.
            Использован граф зависимостей для определения затронутых актов. Аргументы сформированы на основе:
            (1) текста НПА, (2) международного опыта аналогичных реформ, (3) данных о влиянии на бизнес.
            Основной конфликт: ограничение торговли vs свобода предпринимательской деятельности (ст.194 ПК РК).
            Confidence score: <strong>0.89</strong>.
          </p>
        </div>
      </div>
    </div>
  )
}

export function SecondResponse({ onCitationClick: _ }: RichResponseProps) {
  const effectColor: Record<string, string> = { positive: 'text-emerald-600', warning: 'text-amber-600', neutral: 'text-gray-400' }

  return (
    <div>
      <p className="mb-3 text-sm">Вот сравнительный анализ ограничений на продажу алкоголя по времени в разных странах:</p>
      <div className="overflow-hidden rounded-lg border border-gray-200 my-3">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left px-3.5 py-2.5 font-semibold text-xs border-b-2 border-gray-200">Страна</th>
              <th className="text-left px-3.5 py-2.5 font-semibold text-xs border-b-2 border-gray-200">Ограничение</th>
              <th className="text-left px-3.5 py-2.5 font-semibold text-xs border-b-2 border-gray-200">Год</th>
              <th className="text-left px-3.5 py-2.5 font-semibold text-xs border-b-2 border-gray-200">Эффект</th>
            </tr>
          </thead>
          <tbody>
            {comparisonData.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                <td className="px-3.5 py-2.5 border-b border-gray-100">
                  <span className="inline-flex items-center justify-center w-6 h-4 bg-gray-200 rounded text-[10px] font-semibold mr-1.5">{row.flag}</span>
                  {row.country}
                </td>
                <td className="px-3.5 py-2.5 border-b border-gray-100">{row.restriction}</td>
                <td className="px-3.5 py-2.5 border-b border-gray-100">{row.year}</td>
                <td className={`px-3.5 py-2.5 border-b border-gray-100 ${effectColor[row.effectType]}`}>{row.effect}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-gray-100 border-l-[3px] border-[#1E2A4A] rounded-r-lg p-3.5 mt-4">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          <Lightbulb size={13} /> Вывод
        </div>
        <p className="text-[13px]">
          Сдвиг на 22:00 — умеренная мера, соответствующая практике Турции и Эстонии.
          Наиболее жёсткая модель — Литва (20:00), показавшая максимальное снижение потребления (−23%).
          Для РК рекомендуется поэтапный подход: сначала 22:00, затем оценка результатов через 12 месяцев.
        </p>
      </div>
    </div>
  )
}
