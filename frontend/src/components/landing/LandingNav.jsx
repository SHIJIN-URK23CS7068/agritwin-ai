import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Leaf, Menu, X } from 'lucide-react'
import { GithubIcon } from '../icons/BrandIcons'
import { useAuth } from '../../context/AuthContext'

const GITHUB_URL = 'https://github.com/' // TODO: point this at your repo once pushed

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'ai-models', label: 'AI Models' },
  { id: 'dashboard-preview', label: 'Dashboard' },
  { id: 'tech-stack', label: 'Tech Stack' },
  { id: 'contact', label: 'Contact' },
]

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export default function LandingNav() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-void/70 border-b border-white/10"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-gradient">
          <Leaf size={22} className="text-primary" /> AgriTwin AI
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm text-gray-300">
          {SECTIONS.map((s) => (
            <button key={s.id} onClick={() => scrollTo(s.id)} className="hover:text-primary transition-colors">
              {s.label}
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white">
            <GithubIcon size={20} />
          </a>
          <Link
            to={user ? '/app' : '/login'}
            className="bg-gradient-to-r from-primary to-secondary text-white text-sm font-medium px-4 py-2 rounded-lg glow-emerald"
          >
            {user ? 'Open Dashboard' : 'Sign In'}
          </Link>
        </div>

        <button className="md:hidden text-gray-300" onClick={() => setOpen((o) => !o)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-3 text-sm text-gray-300">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                scrollTo(s.id)
                setOpen(false)
              }}
              className="text-left hover:text-primary"
            >
              {s.label}
            </button>
          ))}
          <Link to={user ? '/app' : '/login'} className="text-primary font-medium">
            {user ? 'Open Dashboard' : 'Sign In'}
          </Link>
        </div>
      )}
    </motion.nav>
  )
}
