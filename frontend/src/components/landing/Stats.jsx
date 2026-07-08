import { useEffect, useState } from 'react'
import { Sprout, Radio, BrainCircuit, Boxes, Bell } from 'lucide-react'
import { api } from '../../api/client'
import Reveal from './Reveal'
import Counter from './Counter'

const FIELDS = [
  { key: 'farms_monitored', label: 'Farms Monitored', icon: Sprout },
  { key: 'sensor_readings', label: 'Sensor Readings', icon: Radio },
  { key: 'ai_predictions', label: 'AI Predictions', icon: BrainCircuit },
  { key: 'digital_twins', label: 'Digital Twins', icon: Boxes },
  { key: 'alerts_generated', label: 'Alerts Generated', icon: Bell },
]

export default function Stats() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.publicStats().then(setStats).catch(() => setStats(null))
  }, [])

  return (
    <section className="py-20 px-4 bg-void">
      <div className="max-w-5xl mx-auto">
        <Reveal className="text-center mb-4">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">Platform Activity</p>
          <h2 className="text-3xl font-bold text-white">Real numbers from the live system</h2>
        </Reveal>
        <Reveal delay={0.05} className="text-center mb-12">
          <span className="text-xs text-gray-500">
            Pulled live from the database -- this is a growing dev/demo instance, not a production-scale deployment.
          </span>
        </Reveal>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {FIELDS.map(({ key, label, icon: Icon }, i) => (
            <Reveal key={key} delay={i * 0.06}>
              <div className="glass-card rounded-2xl p-5 text-center hover:glow-emerald transition-shadow">
                <Icon size={20} className="text-primary mx-auto mb-2" />
                <div className="text-3xl font-bold text-gradient">
                  <Counter value={stats?.[key] ?? 0} />
                </div>
                <div className="text-xs text-gray-400 mt-1">{label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
