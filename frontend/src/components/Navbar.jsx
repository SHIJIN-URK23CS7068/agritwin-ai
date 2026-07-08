import { Link, useNavigate } from 'react-router-dom'
import { Leaf, Moon, Sun, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-white/80 dark:bg-void/80 backdrop-blur-md sticky top-0 z-40">
      <Link to="/app" className="flex items-center gap-2 font-bold text-lg text-gradient">
        <Leaf size={22} className="text-primary" />
        AgriTwin
      </Link>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {user && (
          <>
            <span className="hidden sm:inline text-sm text-gray-500 dark:text-gray-400">{user.full_name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20"
            >
              <LogOut size={16} /> Logout
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
