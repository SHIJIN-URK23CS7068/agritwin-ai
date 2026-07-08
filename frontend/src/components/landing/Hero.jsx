import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Box, PlayCircle, Thermometer, Droplets, HeartPulse, CloudRain } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Farm3DScene from './Farm3DScene'
import FloatingStatCard from './FloatingStatCard'

const spark = (base, spread) =>
  Array.from({ length: 8 }, (_, i) => ({ v: base + Math.sin(i) * spread + i * (spread / 8) }))

const STAT_CARDS = [
  { icon: Thermometer, label: 'Temperature', value: '24.6°C', color: 'text-accent', stroke: '#f97316', data: spark(24, 3), delay: 0 },
  { icon: Droplets, label: 'Soil Moisture', value: '32%', color: 'text-secondary', stroke: '#38bdf8', data: spark(32, 5), delay: 0.15 },
  { icon: HeartPulse, label: 'Crop Health', value: '85%', color: 'text-primary', stroke: '#22c55e', data: spark(85, 4), delay: 0.3 },
  { icon: CloudRain, label: 'Rainfall', value: '12.5mm', color: 'text-lime', stroke: '#84cc16', data: spark(12, 6), delay: 0.45 },
]

export default function Hero() {
  const { user } = useAuth()

  return (
    <section className="relative min-h-screen overflow-hidden bg-void bg-grid pt-28 pb-16 px-4 sm:px-6">
      <div className="absolute -top-40 -left-40 w-[32rem] h-[32rem] rounded-full bg-primary/15 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[32rem] h-[32rem] rounded-full bg-secondary/15 blur-3xl" />

      <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* left: copy */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-300 mb-6"
          >
            Smart Agriculture &bull; AI Powered &bull; Future Ready
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl font-extrabold leading-[1.05] mb-5"
          >
            <span className="text-white">Agri</span>
            <span className="text-primary">Twin</span> <span className="text-secondary">AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-200 font-medium mb-4"
          >
            Edge-Cloud Digital Twin with Lightweight LLM for Smart Farming
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-gray-400 mb-8 max-w-md"
          >
            Real-time sensor analytics, AI predictions, and intelligent advisory to empower farmers and increase
            productivity.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Link
              to={user ? '/app' : '/register'}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white font-medium px-6 py-3 rounded-xl glow-emerald hover:scale-105 transition-transform"
            >
              Explore Dashboard <ArrowRight size={18} />
            </Link>
            <button
              onClick={() => document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-white/15 text-gray-200 hover:border-primary hover:text-primary transition-colors"
            >
              <Box size={16} /> View Architecture
            </button>
            <button
              onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-white/15 text-gray-200 hover:border-white/40 transition-colors"
            >
              <PlayCircle size={16} /> Learn More
            </button>
          </motion.div>
        </div>

        {/* right: 3D scene + floating sensor cards */}
        <div className="relative h-[420px] sm:h-[480px] lg:h-[560px]">
          <div className="absolute inset-0">
            <Farm3DScene />
          </div>
          <div className="absolute top-2 right-0 sm:right-4 flex flex-col gap-3 pointer-events-none">
            {STAT_CARDS.map((c) => (
              <FloatingStatCard key={c.label} {...c} />
            ))}
          </div>
        </div>
      </div>

      <motion.div
        className="relative mt-10 text-center text-gray-500 text-xs tracking-widest uppercase"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Scroll
      </motion.div>
    </section>
  )
}
