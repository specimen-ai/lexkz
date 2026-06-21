import { useState, useRef, useEffect } from 'react'
import { Send, Scale, FileCheck, GitBranch, ArrowRight, Sparkles } from 'lucide-react'
import { ChatMessage } from './ChatMessage'
import { RichResponse, SecondResponse } from './RichResponse'
import { SourcePanel } from './SourcePanel'

interface Message {
  id: string
  role: 'user' | 'ai'
  text?: string
  rich?: 'first' | 'second'
}

const suggestedPrompts = [
  'Какие основные права работника по Трудовому кодексу РК?',
  'Порядок регистрации ТОО в Казахстане',
  'Найди противоречия в Гражданском кодексе РК',
  'Сравни ограничения рекламы алкоголя в странах СНГ',
]

const capabilities = [
  {
    icon: Scale,
    title: 'Анализ НПА',
    desc: 'Задайте вопрос по любому из 847 нормативных актов Казахстана и получите ответ со ссылками на статьи',
  },
  {
    icon: FileCheck,
    title: 'Проверка соответствия',
    desc: 'Загрузите документ и проверьте его на соответствие законодательству РК',
  },
  {
    icon: GitBranch,
    title: 'Граф связей',
    desc: 'Интерактивная визуализация связей и противоречий между 100 ключевыми НПА',
  },
]

export function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [sourceId, setSourceId] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 50)
  }

  useEffect(scrollToBottom, [messages, isTyping])

  const sendMessage = (text: string) => {
    if (!text.trim()) return
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text }])
    setInput('')
    setIsTyping(true)

    // Demo: first user message gets first rich response, second gets second
    const isFirst = messages.filter(m => m.role === 'user').length === 0
    setTimeout(() => {
      setIsTyping(false)
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        rich: isFirst ? 'first' : 'second',
      }])
    }, 2500)
  }

  const send = () => {
    sendMessage(input.trim())
  }

  const isEmpty = messages.length === 0

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center gap-3 shrink-0">
          <h2 className="text-base font-semibold">Анализ НПА</h2>
          <span className="text-[11px] font-medium bg-[#FBF6EA] text-[#28385F] px-2.5 py-1 rounded-full">
            847 НПА в базе
          </span>
        </div>

        {/* Messages or Welcome */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6">
          {isEmpty ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto">
              {/* Hero */}
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ background: '#1E2A4A' }}
                >
                  <span className="font-bold leading-none" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '27px', color: '#C8973A' }}>§</span>
                </div>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Aequa</h1>
              <p className="text-sm text-gray-500 mb-8">
                AI-анализ законодательства Республики Казахстан
              </p>

              {/* Capability cards */}
              <div className="grid grid-cols-3 gap-3 w-full mb-8">
                {capabilities.map((cap) => {
                  const Icon = cap.icon
                  return (
                    <div
                      key={cap.title}
                      className="border border-gray-200 rounded-xl p-4 hover:border-[#28385F]/30 hover:shadow-sm transition-all"
                    >
                      <Icon className="h-5 w-5 text-[#28385F] mb-2" />
                      <div className="text-[13px] font-semibold text-gray-900 mb-1">{cap.title}</div>
                      <div className="text-[12px] text-gray-500 leading-relaxed">{cap.desc}</div>
                    </div>
                  )
                })}
              </div>

              {/* Suggested prompts */}
              <div className="w-full">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-3">
                  <Sparkles className="h-3.5 w-3.5" />
                  Попробуйте спросить
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {suggestedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt)}
                      className="group flex items-center gap-2 text-left border border-gray-200 rounded-lg px-4 py-3 text-[13px] text-gray-600 hover:border-[#28385F]/40 hover:bg-[#FBF6EA]/50 hover:text-[#1E2A4A] transition-all"
                    >
                      <span className="flex-1">{prompt}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-[#28385F] transition-colors shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto flex flex-col gap-5">
              {messages.map(msg => (
                <ChatMessage key={msg.id} role={msg.role}>
                  {msg.text && <p>{msg.text}</p>}
                  {msg.rich === 'first' && <RichResponse onCitationClick={setSourceId} />}
                  {msg.rich === 'second' && <SecondResponse onCitationClick={setSourceId} />}
                </ChatMessage>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2.5 text-[13px] text-gray-500">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                  Aequa анализирует...
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input */}
        <div className="px-6 py-4 bg-gray-50/80 shrink-0">
          <div className="max-w-3xl mx-auto relative">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder="Задайте вопрос о законодательстве РК..."
              className="w-full px-4 py-3.5 pr-12 border border-gray-200 rounded-xl bg-white text-sm outline-none focus:border-[#28385F] focus:ring-2 focus:ring-[#28385F]/10 transition-all"
            />
            <button onClick={send}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg bg-[#1E2A4A] text-white hover:bg-[#14203B] transition-colors">
              <Send size={16} />
            </button>
          </div>
          <div className="max-w-3xl mx-auto mt-2 text-center">
            <p className="text-[11px] text-gray-400">
              Ответы AI носят информационный характер и не являются юридической консультацией
            </p>
          </div>
        </div>
      </div>

      <SourcePanel sourceId={sourceId} onClose={() => setSourceId(null)} />
    </div>
  )
}
