import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
import Reveal from './Reveal'

const CONTACT_EMAIL = 'shijinp@karunya.edu.in'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  function handleSubmit(e) {
    e.preventDefault()
    const subject = encodeURIComponent(`AgriTwin AI -- message from ${form.name || 'website visitor'}`)
    const body = encodeURIComponent(`${form.message}\n\n-- \n${form.name} (${form.email})`)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" className="py-24 px-4 bg-gradient-to-b from-void to-panel">
      <div className="max-w-xl mx-auto">
        <Reveal className="text-center mb-10">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">Get in Touch</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Questions about the project?</h2>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
            <input
              required
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <input
              required
              type="email"
              placeholder="Your email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <textarea
              required
              placeholder="Message"
              rows={4}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-secondary text-white font-medium py-2.5 rounded-lg glow-emerald"
            >
              Send Message <Send size={16} />
            </motion.button>
            <p className="text-xs text-gray-500 text-center">Opens your email client, addressed to {CONTACT_EMAIL}.</p>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
