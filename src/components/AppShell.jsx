import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Logo } from './ui'
import { useAuth } from '../lib/auth'

const icons = {
  home: <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  studio: <><path d="M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z" /></>,
  out: <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10" />,
}
const Icon = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>

const links = [['/dashboard', 'Overview', icons.home], ['/tryon', 'Try-on studio', icons.studio]]

export default function AppShell({ children }) {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const out = () => { logout(); nav('/') }
  const initials = (user?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="min-h-[100svh] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-40 flex items-center gap-3 border-b border-line bg-night/85 px-4 py-3 backdrop-blur-xl lg:h-[100svh] lg:flex-col lg:items-stretch lg:gap-8 lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
        <Logo />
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
        <div className="flex items-center gap-3 lg:mt-auto lg:border-t lg:border-line lg:pt-5">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-ember text-sm font-semibold text-night" aria-hidden="true">{initials}</span>
          <div className="hidden min-w-0 lg:block">
            <div className="truncate text-sm font-medium">{user?.name}</div>
            <div className="truncate text-xs text-mute">{user?.type === 'business' ? user.business || 'Business' : 'Personal'}</div>
          </div>
          <button onClick={out} className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-mute hover:bg-white/5 hover:text-cream lg:ml-auto" aria-label="Log out" title="Log out"><Icon d={icons.out} /></button>
        </div>
      </aside>
      <div className="px-[max(4vw,16px)] py-8 lg:py-12">
        <div className="mx-auto max-w-[1120px]">{children}</div>
      </div>
    </div>
  )
}
