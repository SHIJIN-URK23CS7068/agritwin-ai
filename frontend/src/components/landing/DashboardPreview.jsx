import { Droplets, Thermometer, Wind, FlaskConical, HeartPulse, Waves, Sprout, Bug } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import Reveal from './Reveal'
import Counter from './Counter'

const TILES = [
  { icon: Droplets, label: 'Soil Moisture', value: 42, suffix: '%', color: 'text-secondary' },
  { icon: Thermometer, label: 'Temperature', value: 27, suffix: '°C', color: 'text-accent' },
  { icon: Wind, label: 'Humidity', value: 68, suffix: '%', color: 'text-secondary' },
  { icon: FlaskConical, label: 'Soil pH', value: 6, suffix: '.5', color: 'text-lime' },
  { icon: HeartPulse, label: 'Crop Health', value: 92, suffix: '/100', color: 'text-primary' },
  { icon: Waves, label: 'Water Usage', value: 210, suffix: 'L', color: 'text-secondary' },
  { icon: Sprout, label: 'Growth Stage', value: 3, suffix: '/5', color: 'text-lime' },
  { icon: Bug, label: 'Disease Risk', value: 8, suffix: '%', color: 'text-danger' },
]

const SPARKLINE = [12, 19, 14, 22, 28, 24, 30, 27, 33, 29, 35, 31].map((v, i) => ({ i, v }))

export default function DashboardPreview() {
  return (
    <section id="dashboard-preview" className="py-24 px-4 bg-panel">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-4">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">Digital Twin &amp; Live Dashboard</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Every farm, mirrored in real time</h2>
        </Reveal>
        <Reveal delay={0.1} className="text-center mb-12">
          <span className="inline-block text-xs px-3 py-1 rounded-full bg-accent/15 text-accent border border-accent/30">
            Illustrative preview -- sign in to see your farm's real, live-updating digital twin
          </span>
        </Reveal>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {TILES.map(({ icon: Icon, label, value, suffix, color }, i) => (
            <Reveal key={label} delay={i * 0.05}>
              <div className="glass-card rounded-xl p-4 hover:glow-emerald transition-shadow">
                <Icon size={16} className={`${color} mb-2`} />
                <div className={`text-2xl font-bold ${color}`}>
                  <Counter value={value} suffix={suffix} />
                </div>
                <div className="text-xs text-gray-400 mt-1">{label}</div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-sm text-gray-400 mb-2">Sensor history (sample)</p>
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={SPARKLINE}>
                <Line type="monotone" dataKey="v" stroke="#10b981" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
