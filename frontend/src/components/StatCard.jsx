import { motion } from 'framer-motion'

export default function StatCard({ icon: Icon, label, value, sub, tone = 'default' }) {
  const toneClasses = {
    default: 'text-gray-100',
    good: 'text-primary',
    warn: 'text-accent',
    bad: 'text-danger',
  }
  return (
    <motion.div whileHover={{ y: -3 }} className="glass-card rounded-xl p-4 flex flex-col gap-1 hover:glow-emerald transition-shadow">
      <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wide">
        {Icon && <Icon size={14} />}
        {label}
      </div>
      <div className={`text-2xl font-bold ${toneClasses[tone]}`}>{value}</div>
      {sub && <div className="text-xs text-gray-400">{sub}</div>}
    </motion.div>
  )
}
