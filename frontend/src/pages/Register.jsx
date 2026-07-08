import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Leaf } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', password: '', preferred_language: 'en' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(form)
      navigate('/app')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-void bg-grid px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 via-transparent to-primary/10 pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm glass-card glow-sky rounded-2xl p-8 relative"
      >
        <Link to="/" className="flex items-center gap-2 justify-center mb-6 text-gradient font-bold text-2xl">
          <Leaf size={26} className="text-primary" /> AgriTwin
        </Link>
        <h1 className="text-lg font-semibold mb-4 text-center text-gray-100">Create your farmer account</h1>
        {error && <p className="text-danger text-sm mb-3 text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Full name"
            required
            value={form.full_name}
            onChange={(e) => update('full_name', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            type="password"
            placeholder="Password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
          >
            {submitting ? 'Creating account...' : 'Register'}
          </motion.button>
        </form>
        <p className="text-sm text-center mt-4 text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="text-secondary font-medium">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
