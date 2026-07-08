import { Leaf } from 'lucide-react'
import { GithubIcon } from '../icons/BrandIcons'

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'ai-models', label: 'AI Models' },
  { id: 'tech-stack', label: 'Tech Stack' },
]

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-panel to-void border-t border-white/10 pt-14 pb-8 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-10 mb-10">
        <div>
          <div className="flex items-center gap-2 font-bold text-lg text-gradient mb-3">
            <Leaf size={20} className="text-primary" /> AgriTwin AI
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Edge-Cloud Digital Twin with Lightweight LLM for Smart Farming -- a B.Tech final-year IEEE conference
            project.
          </p>
        </div>

        <div>
          <h4 className="text-gray-200 font-medium mb-3 text-sm uppercase tracking-wide">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button onClick={() => scrollTo(s.id)} className="text-gray-400 hover:text-primary transition-colors">
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-gray-200 font-medium mb-3 text-sm uppercase tracking-wide">Resources</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="https://github.com/" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-primary transition-colors flex items-center gap-1.5">
                <GithubIcon size={14} /> GitHub Repository
              </a>
            </li>
            <li>
              <span className="text-gray-500">Documentation -- see project README</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto border-t border-white/10 pt-6 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} AgriTwin AI. Built for an IEEE conference submission.
      </div>
    </footer>
  )
}
