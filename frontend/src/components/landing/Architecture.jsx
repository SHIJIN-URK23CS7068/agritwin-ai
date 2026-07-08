import { motion } from 'framer-motion'
import { Cpu, Radio, Server, Database, Boxes, BrainCircuit, MessageSquareText, LayoutDashboard } from 'lucide-react'
import Reveal from './Reveal'

const STEPS = [
  { icon: Cpu, title: 'Edge Simulator', desc: 'Synthetic multi-sensor readings, local SQLite buffer, offline-first' },
  { icon: Radio, title: 'MQTT Broker', desc: 'Real-time pub/sub between edge and cloud' },
  { icon: Server, title: 'FastAPI Cloud', desc: 'JWT-authenticated REST API, background ingestion' },
  { icon: Database, title: 'PostgreSQL', desc: 'Durable relational storage for every module' },
  { icon: Boxes, title: 'Digital Twin Engine', desc: 'Per-farm state recomputed every 60 seconds' },
  { icon: BrainCircuit, title: 'AI Models', desc: 'Crop recommendation, irrigation, yield, disease CNN' },
  { icon: MessageSquareText, title: 'LLM Chatbot', desc: 'Locally-run Ollama, farming Q&A' },
  { icon: LayoutDashboard, title: 'React Dashboard', desc: 'Live charts, maps, alerts, and chat' },
]

export default function Architecture() {
  return (
    <section id="architecture" className="py-24 px-4 bg-gradient-to-b from-void to-panel">
      <div className="max-w-3xl mx-auto">
        <Reveal className="text-center mb-16">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">System Architecture</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Data flows from soil to screen</h2>
        </Reveal>

        <div className="relative">
          {STEPS.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="relative flex gap-5 pb-10 last:pb-0">
              {i < STEPS.length - 1 && (
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.15 }}
                  style={{ transformOrigin: 'top' }}
                  className="absolute left-[27px] top-14 bottom-0 w-0.5 bg-gradient-to-b from-primary to-secondary"
                />
              )}
              <Reveal delay={i * 0.1} className="flex gap-5 w-full">
                <div className="w-14 h-14 shrink-0 rounded-2xl glass-card glow-emerald flex items-center justify-center z-10">
                  <Icon size={24} className="text-primary" />
                </div>
                <div className="glass-card rounded-2xl p-4 flex-1">
                  <h3 className="font-semibold text-gray-100">{title}</h3>
                  <p className="text-sm text-gray-400 mt-1">{desc}</p>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
