import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import './app.css'
import RestingPage from './RestingPage.jsx'
import TodayPage from './pages/TodayPage.jsx'
import MessagesPage from './pages/MessagesPage.jsx'
import CleaningPage from './pages/CleaningPage.jsx'
import UsagePage from './pages/UsagePage.jsx'

export default function App() {
  const [resting, setResting] = useState(false)

  useEffect(() => {
    const showResting = () => setResting(true)
    window.addEventListener('hostdesk-resting', showResting)
    return () => window.removeEventListener('hostdesk-resting', showResting)
  }, [])

  if (resting) return <RestingPage />

  return (
    <HashRouter>
      <div className="app">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">HD</span>
            Host Desk
          </div>
          <nav className="nav">
            <NavLink to="/" end>Today</NavLink>
            <NavLink to="/messages">Messages</NavLink>
            <NavLink to="/cleaning">Cleaning</NavLink>
            <NavLink to="/usage">Usage</NavLink>
          </nav>
        </header>
        <main className="page">
          <Routes>
            <Route path="/" element={<TodayPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/cleaning" element={<CleaningPage />} />
            <Route path="/usage" element={<UsagePage />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}
