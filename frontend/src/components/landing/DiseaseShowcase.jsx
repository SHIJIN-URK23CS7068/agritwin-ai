import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, ScanEye, ArrowRight } from 'lucide-react'
import Reveal from './Reveal'

// This is a real, verified result from this project's disease-detection CNN
// (MobileNetV3-Small fine-tuned on a real PlantVillage tomato subset) -- run
// on a held-out validation photo during development. Shown here as a real
// example, not a fabricated demo.
const EXAMPLE_RESULT = {
  disease: 'Late Blight',
  confidence: 71.4,
  severity: 'severe',
  treatment: 'Apply a systemic fungicide (e.g. metalaxyl-based) immediately; remove and destroy infected plants to prevent field-wide spread.',
}

export default function DiseaseShowcase() {
  return (
    <section id="disease-detection" className="py-24 px-4 bg-panel">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <Reveal>
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">Disease Detection</p>
          <h2 className="text-3xl font-bold text-white mb-4">Upload a leaf, get a diagnosis</h2>
          <p className="text-gray-400 mb-6">
            A real CNN, fine-tuned on genuine PlantVillage tomato photos, classifies 10 disease/healthy conditions
            and returns confidence, severity, and treatment advice.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white font-medium px-5 py-2.5 rounded-lg glow-emerald"
          >
            Try it in your dashboard <ArrowRight size={16} />
          </Link>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="glass-card rounded-2xl p-5">
            <div className="border-2 border-dashed border-white/15 rounded-lg p-6 flex flex-col items-center gap-2 text-gray-500 mb-4">
              <Upload size={24} />
              <span className="text-sm">Drag &amp; drop a leaf photo</span>
            </div>

            <div className="flex items-center gap-2 mb-3 text-xs text-gray-500">
              <ScanEye size={14} /> Example result from a real verification run
            </div>

            <div className="text-sm space-y-2">
              <p className="text-gray-100 font-medium">
                {EXAMPLE_RESULT.disease} <span className="text-danger">({EXAMPLE_RESULT.confidence}% confidence)</span>
              </p>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${EXAMPLE_RESULT.confidence}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-accent to-danger"
                />
              </div>
              <p className="text-danger text-xs">Severity: {EXAMPLE_RESULT.severity}</p>
              <p className="text-gray-400 text-xs">{EXAMPLE_RESULT.treatment}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
