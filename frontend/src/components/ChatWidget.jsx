import { useEffect, useRef, useState } from 'react'
import { Send, MessageCircle } from 'lucide-react'
import { api } from '../api/client'

export default function ChatWidget({ farmId }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    api.chatHistory(farmId).then(setMessages)
  }, [farmId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim()) return
    const userMessage = input
    setInput('')
    setMessages((m) => [...m, { role: 'user', content: userMessage, id: `local-${Date.now()}` }])
    setSending(true)
    try {
      const res = await api.sendChatMessage({ farm_id: farmId, message: userMessage, language: 'en' })
      setMessages((m) => [...m, { role: 'assistant', content: res.reply, id: `local-${Date.now()}-a` }])
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: `Error: ${err.message}`, id: `local-${Date.now()}-e` }])
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="glass-card rounded-xl p-4 flex flex-col h-[420px]">
      <h2 className="font-semibold flex items-center gap-2 mb-3 text-gray-100">
        <MessageCircle size={16} className="text-secondary" /> Ask AgriTwin
      </h2>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {messages.length === 0 && (
          <p className="text-sm text-gray-400">Ask about diseases, fertilizers, irrigation, pests, or weather.</p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`text-sm px-3 py-2 rounded-lg max-w-[85%] ${
              m.role === 'user'
                ? 'bg-gradient-to-r from-primary to-secondary text-white ml-auto'
                : 'bg-white/10 text-gray-200'
            }`}
          >
            {m.content}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={handleSend} className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a question..."
          className="flex-1 px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500 text-sm"
        />
        <button
          type="submit"
          disabled={sending}
          className="bg-gradient-to-r from-primary to-secondary text-white px-3 py-2 rounded-lg disabled:opacity-50"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}
