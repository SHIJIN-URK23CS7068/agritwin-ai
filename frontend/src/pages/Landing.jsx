import LandingNav from '../components/landing/LandingNav'
import Hero from '../components/landing/Hero'
import About from '../components/landing/About'
import Architecture from '../components/landing/Architecture'
import DashboardPreview from '../components/landing/DashboardPreview'
import AIModels from '../components/landing/AIModels'
import ChatbotShowcase from '../components/landing/ChatbotShowcase'
import DiseaseShowcase from '../components/landing/DiseaseShowcase'
import TechStack from '../components/landing/TechStack'
import Stats from '../components/landing/Stats'
import Team from '../components/landing/Team'
import Contact from '../components/landing/Contact'
import Footer from '../components/landing/Footer'

export default function Landing() {
  return (
    <div className="bg-void">
      <LandingNav />
      <Hero />
      <About />
      <Architecture />
      <DashboardPreview />
      <AIModels />
      <ChatbotShowcase />
      <DiseaseShowcase />
      <TechStack />
      <Stats />
      <Team />
      <Contact />
      <Footer />
    </div>
  )
}
