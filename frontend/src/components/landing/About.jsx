import { Cpu, Boxes, Radio, Server, Database, BrainCircuit, MessageSquareText, Sprout } from 'lucide-react'
import Reveal from './Reveal'

const ITEMS = [
  { icon: Cpu, title: 'Edge Computing', desc: 'Simulated sensor nodes buffer data locally and run offline irrigation rules -- no internet required to keep farming.' },
  { icon: Boxes, title: 'Digital Twin', desc: 'A live virtual model of every farm: growth stage, soil, weather, pest risk, and a 0-100 crop health score, recomputed every 60 seconds.' },
  { icon: Radio, title: 'MQTT Communication', desc: 'Real-time, lightweight pub/sub messaging between edge nodes and the cloud, built for low-bandwidth rural connectivity.' },
  { icon: Server, title: 'FastAPI Backend', desc: 'A modern, async-ready Python API layer with JWT auth, serving every module from sensors to the chatbot.' },
  { icon: Database, title: 'PostgreSQL Database', desc: 'Durable, relational storage for farms, sensor history, alerts, recommendations, and digital twin state.' },
  { icon: BrainCircuit, title: 'AI Models', desc: 'Crop recommendation, irrigation prediction, yield prediction, and a real CNN-based tomato disease classifier.' },
  { icon: MessageSquareText, title: 'Lightweight LLM', desc: 'A locally-run LLM (via Ollama) answers farming questions -- genuinely offline-capable, built for data-scarce regions.' },
  { icon: Sprout, title: 'Smart Agriculture', desc: 'Bringing edge, cloud, and AI together into one coherent advisory platform for real farmers.' },
]

export default function About() {
  return (
    <section id="about" className="py-24 px-4 bg-void">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-14">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">About the Project</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">One platform, the full stack</h2>
          <p className="text-gray-400 mt-3 max-w-2xl mx-auto">
            AgriTwin AI combines edge computing, cloud infrastructure, digital twin modeling, and AI -- built as a
            real, working IEEE conference project, not a mockup.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ITEMS.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 0.05}>
              <div className="glass-card rounded-2xl p-5 h-full hover:glow-emerald transition-shadow hover:-translate-y-1 duration-300">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4">
                  <Icon size={22} className="text-primary" />
                </div>
                <h3 className="font-semibold text-gray-100 mb-1.5">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
