import { motion } from 'framer-motion'
import { LinkedinIcon, GithubIcon } from '../icons/BrandIcons'
import Reveal from './Reveal'

// Fill in your real LinkedIn/GitHub profile URLs here.
const MEMBER = {
  name: 'Shijin',
  role: 'Developer -- AgriTwin AI',
  institution: 'Karunya Institute of Technology and Sciences',
  linkedin: '#',
  github: '#',
}

export default function Team() {
  return (
    <section id="team" className="py-24 px-4 bg-void">
      <div className="max-w-4xl mx-auto">
        <Reveal className="text-center mb-14">
          <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-2">Team</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Built by</h2>
        </Reveal>

        <Reveal className="flex justify-center">
          <motion.div
            whileHover={{ y: -6, scale: 1.02 }}
            className="glass-card rounded-2xl p-8 text-center max-w-xs hover:glow-emerald transition-shadow"
          >
            <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold bg-gradient-to-br from-primary to-secondary text-white">
              {MEMBER.name.charAt(0)}
            </div>
            <h3 className="font-semibold text-lg text-gray-100">{MEMBER.name}</h3>
            <p className="text-sm text-secondary mt-0.5">{MEMBER.role}</p>
            <p className="text-xs text-gray-500 mt-1">{MEMBER.institution}</p>
            <div className="flex justify-center gap-4 mt-4">
              <a href={MEMBER.linkedin} className="text-gray-400 hover:text-secondary transition-colors">
                <LinkedinIcon size={18} />
              </a>
              <a href={MEMBER.github} className="text-gray-400 hover:text-white transition-colors">
                <GithubIcon size={18} />
              </a>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  )
}
