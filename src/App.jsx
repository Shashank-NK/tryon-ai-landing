import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { SmoothScroll } from './lib/smooth'
import { useAuth } from './lib/auth'
import { Nav } from './components/Nav'
import Home from './pages/Home'
import { Login, Signup, Forgot, Reset } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import TryOn from './pages/TryOn'
import Account from './pages/Account'

// Every page enters and leaves with a soft lift and fade.
function Page({ children }) {
  return (
    <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.main>
  )
}

function Private({ children }) {
  const { user } = useAuth()
  const loc = useLocation()
  return user ? children : <Navigate to="/login" replace state={{ from: loc.pathname }} />
}

export default function App() {
  const location = useLocation()
  const appShell = ['/dashboard', '/tryon', '/account'].some((p) => location.pathname.startsWith(p))
  return (
    <>
      <SmoothScroll />
      {!appShell && <Nav />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname.split('/')[1]}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/login" element={<Page><Login /></Page>} />
          <Route path="/signup" element={<Page><Signup /></Page>} />
          <Route path="/forgot" element={<Page><Forgot /></Page>} />
          <Route path="/reset" element={<Page><Reset /></Page>} />
          <Route path="/dashboard" element={<Private><Page><Dashboard /></Page></Private>} />
          <Route path="/tryon" element={<Private><Page><TryOn /></Page></Private>} />
          <Route path="/account" element={<Private><Page><Account /></Page></Private>} />
          <Route path="/account/data" element={<Private><Page><Account /></Page></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  )
}
