import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import AppShell from '../components/AppShell'
import { useToast } from '../components/ui'
import { useAuth, emailOk } from '../lib/auth'
import { HISTORY_KEY, PRODUCTS_KEY } from '../lib/store'

const tabs = [['/account', 'Profile details'], ['/account/data', 'Privacy & data']]

function ProfileForm({ toast }) {
  const { user, updateProfile } = useAuth()
  const [f, setF] = useState({ name: user.name, email: user.email, business: user.business || '' })
  const [err, setErr] = useState({})
  const dirty = f.name !== user.name || f.email !== user.email || f.business !== (user.business || '')
  const save = (e) => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Enter your full name.'
    if (!emailOk(f.email)) x.email = 'Enter a valid email address.'
    if (user.type === 'business' && f.business.trim().length < 2) x.business = 'Enter your business name.'
    setErr(x)
    if (Object.keys(x).length) return
    updateProfile({ name: f.name.trim(), email: f.email.trim().toLowerCase(), business: f.business.trim() })
    toast('Profile saved')
  }
  const field = (id, label, key, type = 'text') => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} className="input" value={f[key]} aria-invalid={!!err[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
      {err[key] && <span className="err">{err[key]}</span>}
    </div>
  )
  return (
    <form onSubmit={save} noValidate className="grid gap-6">
      <div className="grid gap-5 rounded-[24px] border border-line bg-coal p-6 sm:grid-cols-2 sm:p-8">
        {field('n', 'Full name', 'name')}
        {field('e', 'Email', 'email', 'email')}
        {user.type === 'business' && <div className="sm:col-span-2">{field('b', 'Business name', 'business')}</div>}
        <div className="field sm:col-span-2">
          <span className="text-sm text-mute">Account type</span>
          <span className="text-cream">{user.type === 'business' ? 'Business' : 'Personal'}</span>
        </div>
      </div>
      <div className="flex gap-3">
        <button className="btn btn-solid" disabled={!dirty}>Save changes</button>
        {dirty && <button type="button" className="btn btn-ghost" onClick={() => { setF({ name: user.name, email: user.email, business: user.business || '' }); setErr({}) }}>Discard</button>}
      </div>
    </form>
  )
}

function Danger({ title, body, action, confirmText, onConfirm }) {
  const [ask, setAsk] = useState(false)
  return (
    <div className="grid gap-4 rounded-[24px] border border-line bg-coal p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-8">
      <div className="grid gap-1.5"><h3 className="text-2xl">{title}</h3><p className="max-w-[38em] text-sm text-mute">{body}</p></div>
      <AnimatePresence mode="wait" initial={false}>
        {ask ? (
          <motion.div key="ask" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex flex-wrap gap-2">
            <button className="btn border-[#ff6b5a] text-[#ff8a7a] hover:bg-[#ff6b5a] hover:text-night" onClick={() => { setAsk(false); onConfirm() }}>{confirmText}</button>
            <button className="btn btn-ghost" onClick={() => setAsk(false)}>Cancel</button>
          </motion.div>
        ) : (
          <motion.button key="btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="btn btn-ghost justify-self-start" onClick={() => setAsk(true)}>{action}</motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

function DataPanel({ toast }) {
  const { logout } = useAuth()
  const nav = useNavigate()
  const clear = () => { try { localStorage.setItem(HISTORY_KEY, '[]'); localStorage.removeItem(PRODUCTS_KEY) } catch { /* ignore */ } }
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 rounded-[24px] border border-line bg-coal p-6 sm:p-8">
        <h3 className="text-2xl">How your photos are used</h3>
        <ul className="grid gap-2 text-sm text-mute">
          <li>Your uploads and looks are visible only to you.</li>
          <li>Photos are sent to our try-on provider only to create your looks, and are not used to train AI models.</li>
          <li>Deleting a look removes it from your account straight away.</li>
        </ul>
      </div>
      <Danger title="Delete all photos and looks" body="Removes every uploaded photo, garment, generated look and product from your account. This can't be undone."
        action="Delete all photos" confirmText="Yes, delete everything" onConfirm={() => { clear(); toast('All photos and looks deleted') }} />
      <Danger title="Delete account" body="Deletes your account and everything in it, then logs you out. This can't be undone."
        action="Delete account" confirmText="Yes, delete my account" onConfirm={() => { clear(); logout(); nav('/') }} />
    </div>
  )
}

export default function Account() {
  const { pathname } = useLocation()
  const [toast, toastNode] = useToast()
  const onData = pathname === '/account/data'
  return (
    <AppShell>
      <div className="grid gap-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6">
          <h1 className="text-[clamp(44px,6vw,72px)]">Your account.</h1>
          <nav className="flex gap-1 border-b border-line" aria-label="Account">
            {tabs.map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `relative px-4 pb-3 text-[15px] transition-colors ${isActive ? 'text-cream' : 'text-mute hover:text-cream'}`}>
                {({ isActive }) => (<>{label}{isActive && <motion.span layoutId="acctTab" className="absolute inset-x-0 -bottom-px h-0.5 bg-ember" />}</>)}
              </NavLink>
            ))}
          </nav>
        </motion.div>
        <AnimatePresence mode="wait">
          <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            {onData ? <DataPanel toast={toast} /> : <ProfileForm toast={toast} />}
          </motion.div>
        </AnimatePresence>
      </div>
      {toastNode}
    </AppShell>
  )
}
