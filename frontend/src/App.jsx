import { motion } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Starfield from './components/Starfield.jsx'
import { wakeBackend } from './api.js'
import { loadCityData } from './lib/cityData.js'
import Landing from './views/Landing.jsx'

const importAnalytics = () => import('./views/Analytics.jsx')
const importScanner = () => import('./views/Scanner.jsx')

const VIEWS = {
  analytics: lazy(importAnalytics),
  scanner: lazy(importScanner),
  insights: lazy(() => import('./views/Insights.jsx')),
}

export default function App() {
  const [view, setView] = useState('orbit')
  // Tabs stay mounted once opened, so a scan result survives switching tabs.
  const [opened, setOpened] = useState([])

  // While the globe is showing: fetch the data and code the tabs need, and wake the AI server.
  useEffect(() => {
    wakeBackend()
    loadCityData().catch(() => {}) // the Analytics tab reports errors itself
    importAnalytics().catch(() => {})
    importScanner().catch(() => {})
  }, [])

  const navigate = useCallback((next) => {
    setView(next)
    if (next !== 'orbit') setOpened((list) => (list.includes(next) ? list : [...list, next]))
    window.scrollTo(0, 0)
  }, [])
  const explore = useCallback(() => navigate('analytics'), [navigate])
  const scan = useCallback(() => navigate('scanner'), [navigate])

  return (
    <>
      <Starfield />
      {view === 'orbit' && <Landing onExplore={explore} onScan={scan} />}

      <div className="relative" hidden={view === 'orbit'}>
        <Navbar view={view} onNavigate={navigate} />
        {opened.map((id) => {
          const View = VIEWS[id]
          return (
            <motion.main
              key={id}
              hidden={view !== id}
              className="mx-auto max-w-7xl px-4 py-6"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={view === id ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <Suspense fallback={<p className="py-20 text-center text-slate-400">Loading…</p>}>
                <View active={view === id} />
              </Suspense>
            </motion.main>
          )
        })}
      </div>
    </>
  )
}
