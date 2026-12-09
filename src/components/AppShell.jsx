import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Logo } from './ui'
import { useAuth } from '../lib/auth'

const icons = {
  home: <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  studio: <path d="M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  out: <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10" />,
}
export const Icon = ({ d, size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>

const links = [['/dashboard', 'Overview', icons.home], ['/tryon', 'Try-on studio', icons.studio]]

// Opens from the avatar: profile details, privacy & data, log out.
function ProfileMenu() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const initials = (user?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [open])

  const item = 'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-[15px] text-cream hover:bg-cream/[.06]'

  return (
    <div ref={box} className="relative lg:mt-auto">
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}
        className={`flex w-full cursor-pointer items-center gap-3 rounded-full p-1 text-left transition-colors hover:bg-cream/[.05] lg:rounded-2xl lg:p-2 ${open ? 'bg-cream/[.05]' : ''}`}>
        <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-ember text-sm font-semibold text-night">{initials}</span>
        <span className="hidden min-w-0 flex-1 lg:block">
          <span className="block truncate text-sm font-medium">{user?.name}</span>
          <span className="block truncate text-xs text-mute">{user?.type === 'business' ? user.business || 'Business' : 'Personal'}</span>
        </span>
        <svg className={`hidden flex-none text-mute transition-transform lg:block ${open ? 'rotate-180' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 15l6-6 6 6" /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 border border-line bg-coal top-full z-50 mt-2 w-64 origin-top-right rounded-2xl p-1.5 shadow-2xl lg:bottom-full lg:left-0 lg:right-auto lg:top-auto lg:mb-2 lg:mt-0 lg:w-full lg:origin-bottom">
            <div className="px-3 pb-2 pt-2.5">
              <div className="truncate text-sm font-medium">{user?.name}</div>
              <div className="truncate text-xs text-mute">{user?.email}</div>
            </div>
            <div className="my-1 h-px bg-line" />
            <Link role="menuitem" to="/account" className={item}><Icon d={icons.user} size={18} />Profile details</Link>
            <Link role="menuitem" to="/account/data" className={item}><Icon d={icons.shield} size={18} />Privacy & data</Link>
            <div className="my-1 h-px bg-line" />
            <button role="menuitem" className={item} onClick={() => { logout(); nav('/') }}><Icon d={icons.out} size={18} />Log out</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function AppShell({ children, wide = false }) {
  return (
    <div className="min-h-[100svh] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-40 flex items-center gap-3 border-b border-line bg-night/85 px-4 py-3 backdrop-blur-xl lg:h-[100svh] lg:flex-col lg:items-stretch lg:gap-8 lg:border-b-0 lg:border-r lg:px-4 lg:py-7">
        <Logo className="lg:px-2" />
        <nav className="ml-auto flex gap-1 lg:ml-0 lg:grid" aria-label="App">
          {links.map(([to, label, d]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `relative flex min-h-11 items-center gap-3 rounded-full px-4 text-[15px] transition-colors ${isActive ? 'text-night' : 'text-mute hover:text-cream'}`}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="side" className="absolute inset-0 -z-10 rounded-full bg-cream" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <Icon d={d} /><span className="hidden sm:inline">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <ProfileMenu />
      </aside>
      <div className={wide ? 'min-w-0' : 'px-[max(4vw,16px)] py-8 lg:py-12'}>
        {wide ? children : <div className="mx-auto max-w-[1120px]">{children}</div>}
      </div>
    </div>
  )
}
