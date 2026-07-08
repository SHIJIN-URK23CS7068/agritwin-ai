import { motion } from 'framer-motion'
import { Sprout, Droplets, TrendingUp, ScanEye } from 'lucide-react'
import Reveal from './Reveal'

const MODELS = [
  {
    icon: Sprout,
    title: 'Crop Recommendation',
    tag: 'Random Forest',
    metric: '96%',
    metricLabel: 'validation accuracy',
    desc: 'Recommends the best-suited crop from soil N-P-K, temperature, humidity, pH, and rainfall.',
    note: 'Trained on domain-informed synthetic data (published agronomic ranges), not measured field records.',
    color: 'primary',
  },
  {
    icon: Droplets,
    title: 'Irrigation Prediction',
    tag: 'Random Forest Regressor',
    metric: 'R² 0.96',
    metricLabel: 'on validation split',
    desc: 'Predicts liters/sqm needed from soil moisture, temperature, humidity, and rainfall.',
    note: 'Trained on a designed synthetic heuristic -- reproduces the intended irrigation logic.',
    color: 'secondary',
  },
  {
    icon: TrendingUp,
    title: 'Yield Prediction',
    tag: 'Random Forest Regressor',
    metric: 'R² 0.97',
    metricLabel: 'on validation split',
    desc: 'Estimates tonnes/hectare from crop, area, soil pH, rainfall, and fertilizer use.',
    note: 'Same synthetic-data discipline as the models above -- honestly disclosed, not a benchmark claim.',
    color: 'accent',
  },
  {
    icon: ScanEye,
    title: 'Disease Detection',
    tag: 'MobileNetV3-Small (CNN)',
    metric: '78%',
    metricLabel: 'validation accuracy',
    desc: 'Classifies 10 tomato leaf conditions from an uploaded photo -- disease name, confidence, severity, treatment.',
    note: 'Trained on real PlantVillage photos (small-scale: 15 train / 5 val per class).',
    color: 'lime',
  },
]

const colorMap = {
  primary: { text: 'text-primary', from: 'from-primary/20' },
  secondary: { text: 'text-secondary', from: 'from-secondary/20' },
  accent: { text: 'text-accent', from: 'from-accent/20' },
  lime: { text: 'text-lime', from: 'from-lime/20' },
}

export default function AIModels() {
  return (
    <section id="ai-models" className="py-24 px-4 bg-void">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-14">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">AI Models</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Four real, working models</h2>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {MODELS.map(({ icon: Icon, title, tag, metric, metricLabel, desc, note, color }, i) => (
            <Reveal key={title} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -6 }}
                className={`glass-card rounded-2xl p-6 h-full bg-gradient-to-br ${colorMap[color].from} to-transparent hover:glow-emerald transition-shadow`}
              >
                <div className="flex items-center justify-between mb-4">
                  <motion.div
                    animate={{ rotate: [0, 8, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center"
                  >
                    <Icon size={24} className={colorMap[color].text} />
                  </motion.div>
                  <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-gray-400">{tag}</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-100 mb-1">{title}</h3>
                <p className="text-sm text-gray-400 mb-4">{desc}</p>

                <div className="flex items-end gap-2 mb-3">
                  <span className={`text-3xl font-bold ${colorMap[color].text}`}>{metric}</span>
                  <span className="text-xs text-gray-500 mb-1">{metricLabel}</span>
                </div>

                <p className="text-xs text-gray-500 italic">{note}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
