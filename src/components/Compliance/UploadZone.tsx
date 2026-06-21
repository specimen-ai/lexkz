import { useState } from 'react'
import { Upload, Lock, FileEdit } from 'lucide-react'

interface UploadZoneProps {
  onSelectExample: (type: string) => void
}

const examples = [
  {
    type: 'privacy',
    icon: Lock,
    title: 'Политика обработки ПДн — ООО «inDrive»',
    subtitle: 'Проверка против Закона о персональных данных РК',
  },
  {
    type: 'nda',
    icon: FileEdit,
    title: 'Шаблон NDA — стандартный',
    subtitle: 'Проверка против ГК РК и Закона о коммерческой тайне',
  },
]

export function UploadZone({ onSelectExample }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-lg mx-auto">
      <label
        className={`flex flex-col items-center justify-center w-full py-16 px-8 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
          isDragOver
            ? 'border-[#28385F] bg-[#FBF6EA]'
            : 'border-gray-300 hover:border-[#28385F] hover:bg-[#FBF6EA]/50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragOver(false) }}
      >
        <Upload size={48} strokeWidth={1.5} className={`mb-4 ${isDragOver ? 'text-[#28385F]' : 'text-gray-400'}`} />
        <span className="text-base font-semibold text-gray-700">Перетащите документ</span>
        <span className="text-[13px] text-gray-500 mt-1">или нажмите для выбора файла</span>
        <span className="text-xs text-gray-400 mt-3">PDF, DOCX, TXT</span>
        <input type="file" className="hidden" accept=".pdf,.docx,.txt" />
      </label>

      <div className="w-full">
        <p className="text-[13px] text-gray-500 mb-3 font-medium">Или выберите пример для демо:</p>
        <div className="flex flex-col gap-2">
          {examples.map((ex) => (
            <button
              key={ex.type}
              onClick={() => onSelectExample(ex.type)}
              className="flex items-center gap-3 w-full p-3.5 bg-white border border-gray-200 rounded-lg text-left hover:border-[#28385F] hover:bg-[#FBF6EA]/30 transition-all group"
            >
              <div className="shrink-0 w-10 h-10 rounded-lg bg-[#1E2A4A]/5 flex items-center justify-center group-hover:bg-[#1E2A4A]/10 transition-colors">
                <ex.icon size={20} className="text-[#1E2A4A]" />
              </div>
              <div>
                <div className="text-[13px] font-medium text-gray-800">{ex.title}</div>
                <div className="text-[11px] text-gray-500 mt-0.5">{ex.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
