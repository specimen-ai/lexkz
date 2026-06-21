import { useState } from 'react'
import { Search, BarChart3, Link, Zap } from 'lucide-react'
import { GraphCanvas } from './GraphCanvas'
import { GraphDetail } from './GraphDetail'
import type { GraphNode } from '../../types'

const filterDefs = [
  { key: 'ref' as const, color: 'bg-gray-400', label: 'Ссылается' },
  { key: 'amend' as const, color: 'bg-blue-600', label: 'Дополняет' },
  { key: 'conflict' as const, color: 'bg-red-600', label: 'Противоречит' },
]

export function GraphScreen() {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({ ref: true, amend: true, conflict: true })

  const toggleFilter = (key: 'ref' | 'amend' | 'conflict') => {
    setFilters(p => ({ ...p, [key]: !p[key] }))
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="px-5 py-3 bg-white border-b border-gray-200 flex items-center gap-3 shrink-0">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Поиск закона..."
            className="pl-9 pr-3 py-2 w-[280px] border border-gray-200 rounded-full text-[13px] outline-none focus:border-[#28385F] transition-colors"
          />
        </div>

        <div className="flex gap-2 ml-2">
          {filterDefs.map(f => (
            <button key={f.key} onClick={() => toggleFilter(f.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-medium transition-all ${
                filters[f.key]
                  ? 'border-[#28385F] bg-[#FBF6EA] text-[#1E2A4A]'
                  : 'border-gray-200 text-gray-500'
              }`}>
              <span className={`w-2 h-2 rounded-full ${f.color}`} />
              {f.label}
            </button>
          ))}
        </div>

        <div className="ml-auto flex gap-4 text-[12px] text-gray-500">
          <span className="flex items-center gap-1"><BarChart3 size={14} /> 15 НПА</span>
          <span className="flex items-center gap-1"><Link size={14} /> 25 связей</span>
          <span className="flex items-center gap-1 text-red-500"><Zap size={14} /> 3 противоречия</span>
        </div>
      </div>

      {/* Graph */}
      <div className="flex-1 bg-[#0B0F1A] relative overflow-hidden">
        <GraphCanvas searchQuery={searchQuery} filters={filters} onNodeClick={setSelectedNode} />

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-[#0E1322]/85 backdrop-blur-sm rounded-lg p-3 z-10">
          <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Типы связей</div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-[11px] text-gray-400">
              <span className="w-5 h-0.5 bg-gray-500" /> Ссылается на
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-400">
              <span className="w-5 h-0.5 bg-blue-600" /> Дополняет / изменяет
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-400">
              <span className="w-5 h-0 border-t-2 border-dashed border-red-600" style={{ width: 20 }} /> Противоречит
            </div>
          </div>
        </div>

        <GraphDetail node={selectedNode} onClose={() => setSelectedNode(null)} />
      </div>
    </div>
  )
}
