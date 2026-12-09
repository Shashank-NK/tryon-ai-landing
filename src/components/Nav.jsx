import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Logo, Magnetic } from './ui'
import { useAuth } from '../lib/auth'
import { scrollToId } from '../lib/smooth'

const sections = [['how', 'How it works'], ['results', 'Results'], ['models', 'AI models'], ['features', 'Features'], ['faq', 'FAQ']]

export function Nav() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  const go = (id) => {
    setOpen(false)
    // on another page: go home and let SmoothScroll scroll once the section exists
    if (pathname !== '/') nav('/', { state: { section: id } }); else scrollToId(id)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-[max(4vw,12px)] pt-3">
      <motion.nav initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto flex max-w-[1240px] items-center gap-6 rounded-full px-5 py-2.5 transition-all duration-500 ${scrolled || open ? 'glass' : 'border border-transparent'}`}
        aria-label="Main">
        <Logo />
        <div className="ml-auto hidden items-center gap-7 text-[15px] md:flex">
          {sections.map(([id, label]) => (
            <button key={id} onClick={() => go(id)} className="cursor-pointer text-mute transition-colors hover:text-cream">{label}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <Magnetic><Link to="/dashboard" onClick={() => setOpen(false)} className="btn btn-solid min-h-10 px-5 text-sm">Dashboard</Link></Magnetic>
          ) : (
            <>
              <Link to="/login" className="hidden px-3 text-[15px] text-mute transition-colors hover:text-cream sm:inline">Log in</Link>
              <Magnetic><Link to="/signup" onClick={() => setOpen(false)} className="btn btn-solid min-h-10 px-5 text-sm">Try it now</Link></Magnetic>
            </>
          )}
          <button className="grid h-10 w-10 cursor-pointer place-items-center rounded-full md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-cream transition-all ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-px w-5 bg-cream transition-all ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </motion.nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="glass mx-auto mt-2 grid max-w-[1240px] gap-1 rounded-3xl p-3 md:hidden">
            {sections.map(([id, label]) => (
              <button key={id} onClick={() => go(id)} className="cursor-pointer rounded-2xl px-4 py-3 text-left text-lg hover:bg-cream/5">{label}</button>
            ))}
            {!user && <Link to="/login" onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 text-lg hover:bg-cream/5">Log in</Link>}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-night px-[max(5vw,16px)] pb-8 pt-14 text-sm text-mute">
      <div className="mx-auto grid max-w-[1240px] gap-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-3">
          <Logo className="text-cream" />
          <p className="max-w-[28ch]">Virtual try-on for shoppers and fashion brands.</p>
        </div>
        <div>
          <h4 className="mb-3 font-medium text-cream">Product</h4>
          <ul className="grid gap-2"><li><Link to="/tryon" className="hover:text-cream">Try-on studio</Link></li><li><Link to="/tryon?mode=models" className="hover:text-cream">AI models</Link></li><li><Link to="/dashboard" className="hover:text-cream">Dashboard</Link></li></ul>
        </div>
        <div>
          <h4 className="mb-3 font-medium text-cream">Account</h4>
          <ul className="grid gap-2"><li><Link to="/signup" className="hover:text-cream">Create account</Link></li><li><Link to="/login" className="hover:text-cream">Log in</Link></li></ul>
        </div>
        <div>
          <h4 className="mb-3 font-medium text-cream">Contact</h4>
          <ul className="grid gap-2"><li>hello@tryonai.example</li><li>Bengaluru, India</li></ul>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5 sm:col-span-2 lg:col-span-4">
          <span>© 2026 TryOn AI</span><span>Contact details are sample text</span>
        </div>
      </div>
    </footer>
  )
}
