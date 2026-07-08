import { motion } from 'framer-motion'
import { LineChart, Line, ResponsiveContainer } from 'recharts'

export default function FloatingStatCard({ icon: Icon, label, value, color, stroke, data, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        x: { delay, duration: 0.6 },
        y: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay },
      }}
      className="glass-card rounded-2xl px-4 py-3 w-48"
    >
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 ${color}`}>
          <Icon size={16} />
        </div>
        <div>
          <div className="text-lg font-bold text-gray-100 leading-none">{value}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">{label}</div>
        </div>
      </div>
      <div className="h-6 mt-1 -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <Line type="monotone" dataKey="v" stroke={stroke} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}
