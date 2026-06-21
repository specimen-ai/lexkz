import type { ReactNode } from 'react'

interface ChatMessageProps {
  role: 'user' | 'ai'
  children: ReactNode
}

export function ChatMessage({ role, children }: ChatMessageProps) {
  return (
    <div className="flex gap-3 animate-[fadeIn_0.3s_ease]">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
        role === 'user'
          ? 'bg-[#1E2A4A] text-white'
          : 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white'
      }`}>
        {role === 'user' ? 'А' : 'L'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold mb-1">{role === 'user' ? 'Вы' : 'Aequa'}</div>
        <div className="text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  )
}
