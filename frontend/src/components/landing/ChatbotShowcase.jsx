import { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageSquareText, Mic, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import Reveal from './Reveal'

// These are the actual fallback responses the chatbot service returns when
// Ollama isn't reachable (see backend/app/services/llm_service.py) -- real
// copy, not fabricated example text.
const EXAMPLE_EXCHANGES = [
  {
    q: 'My soil looks dry, when should I irrigate?',
    a: "Irrigation tip: water early morning or evening to reduce evaporation loss. As a rough guide, irrigate when soil moisture drops below ~25-30%, and check your farm's Digital Twin card for a live reading.",
  },
  {
    q: 'What fertilizer should I use for tomatoes?',
    a: 'Fertilizer tip: base application on your soil test (N-P-K) and crop growth stage -- nitrogen-heavy early/vegetative stage, more potassium/phosphorus during flowering/fruiting.',
  },
]

const SUGGESTED = ['How do I treat leaf mold?', 'Is frost a risk this week?', 'What crop suits my soil pH?']

export default function ChatbotShowcase() {
  const [typing, setTyping] = useState(false)

  return (
    <section id="chatbot" className="py-24 px-4 bg-void">
      <div className="max-w-3xl mx-auto">
        <Reveal className="text-center mb-4">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">AI Chatbot</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ask AgriTwin anything</h2>
        </Reveal>
        <Reveal delay={0.05} className="text-center mb-10">
          <p className="text-gray-400 max-w-xl mx-auto">
            A lightweight LLM (Ollama, running locally) answers farming questions offline-first --
            genuinely useful in low-connectivity regions. The exchanges below are real system responses.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4 text-gray-100 font-medium">
              <MessageSquareText size={18} className="text-secondary" /> AgriTwin Assistant
            </div>

            <div className="space-y-3 mb-4">
              {EXAMPLE_EXCHANGES.map((ex, i) => (
                <div key={i} className="space-y-2">
                  <div className="text-sm px-3 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white ml-auto max-w-[80%] w-fit">
                    {ex.q}
                  </div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="text-sm px-3 py-2 rounded-lg bg-white/10 text-gray-200 max-w-[85%] w-fit"
                  >
                    {ex.a}
                  </motion.div>
                </div>
              ))}
              {typing && (
                <div className="flex gap-1 px-3 py-2 rounded-lg bg-white/10 w-fit">
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="w-1.5 h-1.5 rounded-full bg-gray-400"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.15 }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {SUGGESTED.map((s) => (
                <button
                  key={s}
                  onMouseEnter={() => setTyping(true)}
                  onMouseLeave={() => setTyping(false)}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-gray-400 hover:text-secondary hover:bg-white/10 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                disabled
                placeholder="Sign in to start chatting about your farm..."
                className="flex-1 px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-400 text-sm placeholder:text-gray-600"
              />
              <button disabled title="Voice input -- coming soon" className="px-3 py-2 rounded-lg bg-white/5 text-gray-600">
                <Mic size={16} />
              </button>
              <Link to="/login" className="px-3 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white">
                <Send size={16} />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
