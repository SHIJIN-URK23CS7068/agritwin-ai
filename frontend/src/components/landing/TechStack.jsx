import { motion } from 'framer-motion'
import {
  FileCode2, Server, Database, Radio, Container, Atom, Palette, Sparkles,
  Brain, Scale, MessageSquareText, ScanEye,
} from 'lucide-react'
import Reveal from './Reveal'

// Reflects the actual stack used in this repo -- no aspirational/unused
// technologies listed (e.g. no TensorFlow/Three.js since this build uses
// PyTorch and CSS/Framer Motion animation instead).
const STACK = [
  { icon: FileCode2, label: 'Python' },
  { icon: Server, label: 'FastAPI' },
  { icon: Database, label: 'PostgreSQL' },
  { icon: Radio, label: 'MQTT' },
  { icon: Container, label: 'Docker' },
  { icon: Atom, label: 'React' },
  { icon: Palette, label: 'Tailwind CSS' },
  { icon: Sparkles, label: 'Framer Motion' },
  { icon: Brain, label: 'PyTorch' },
  { icon: Scale, label: 'scikit-learn' },
  { icon: MessageSquareText, label: 'Ollama' },
  { icon: ScanEye, label: 'MobileNetV3' },
]

export default function TechStack() {
  return (
    <section id="tech-stack" className="py-24 px-4 bg-gradient-to-b from-panel to-void">
      <div className="max-w-5xl mx-auto">
        <Reveal className="text-center mb-14">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">Technology Stack</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Built with real, production tools</h2>
        </Reveal>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {STACK.map(({ icon: Icon, label }, i) => (
            <Reveal key={label} delay={i * 0.04}>
              <motion.div
                whileHover={{ y: -4, scale: 1.05 }}
                className="glass-card rounded-xl p-4 flex flex-col items-center gap-2 text-center hover:glow-sky transition-shadow"
              >
                <Icon size={26} className="text-secondary" />
                <span className="text-xs text-gray-400">{label}</span>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
