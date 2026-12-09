import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { useAuth, emailOk, passwordProblems } from '../lib/auth'
import { Art, PreviewBanner } from '../components/ui'
import { figure, garments } from '../lib/figure'

import AuroraBackground from '../components/AuroraBackground'

/* Split layout: form on the left, 3D silk and a look on the right. */
function Shell({ title, sub, children, foot }) {
  return (
    <div className="grid min-h-[100svh] lg:grid-cols-2">
      <div className="flex flex-col justify-center px-[max(6vw,16px)] pb-12 pt-28">
        <div className="mx-auto grid w-full max-w-[420px] gap-7">
          <div className="grid gap-3">
            <h1 className="text-[clamp(40px,5vw,56px)]">{title}</h1>
            {sub && <p className="text-mute">{sub}</p>}
          </div>
          {children}
          {foot && <p className="text-sm text-mute">{foot}</p>}
        </div>
      </div>
      <div className="grain relative hidden overflow-hidden lg:sticky lg:top-0 lg:block lg:h-[100svh]">
        <AuroraBackground />
        <div className="absolute inset-0 grid place-items-center p-12">
          <motion.div initial={{ opacity: 0, y: 16, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: -4 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-[min(340px,70%)]">
            <Art svg={figure(garments.blazer, '#e9e4dc')} className="aspect-[3/4] overflow-hidden rounded-[28px] shadow-[0_40px_100px_-20px_rgba(60,45,30,.28)]" />
            <div className="glass absolute -bottom-6 -right-10 rounded-2xl px-4 py-3 text-sm">
              <b className="block font-medium text-ember">Oversized blazer</b>Generated in 14 s
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

function Field({ id, label, error, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} className="input" aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...props} />
      <AnimatePresence>{error && <motion.span id={`${id}-err`} className="err" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.span>}</AnimatePresence>
    </div>
  )
}

function Submit({ busy, children }) {
  return (
    <button type="submit" className="btn btn-solid w-full" disabled={busy}>
      {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-label="Working" /> : children}
    </button>
  )
}

// on computers, open each form with the cursor already in its first field (phones skip this so the keyboard doesn't pop up)
const fineMouse = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

const previewNote = 'Preview mode: accounts are kept only in this browser until the server is connected. No password is stored.'

export function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const x = {}
    if (!emailOk(f.email)) x.email = 'Enter a valid email address.'
    if (!f.password) x.password = 'Enter your password.'
    setErr(x)
    if (Object.keys(x).length) return
    setBusy(true)
    await login(f.email.trim().toLowerCase())
    nav(loc.state?.from || '/dashboard', { replace: true })
  }

  return (
    <Shell title="Welcome back." sub="Log in to continue trying on."
      foot={<>New to TryOn AI? <Link to="/signup" className="text-cream underline underline-offset-4">Create an account</Link></>}>
      <form className="grid gap-5" onSubmit={submit} noValidate>
        <Field autoFocus={fineMouse} id="email" label="Email" type="email" autoComplete="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <div className="grid gap-2">
          <Field id="password" label="Password" type="password" autoComplete="current-password" value={f.password} error={err.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <Link to="/forgot" className="justify-self-end text-sm text-mute hover:text-cream">Forgot password?</Link>
        </div>
        <Submit busy={busy}>Log in</Submit>
      </form>
      <PreviewBanner>{previewNote}</PreviewBanner>
    </Shell>
  )
}

export function Signup() {
  const { signup } = useAuth()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [f, setF] = useState({ type: params.get('type') === 'business' ? 'business' : 'individual', name: '', business: '', email: '', password: '', agree: false })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Enter your full name.'
    if (f.type === 'business' && f.business.trim().length < 2) x.business = 'Enter your business name.'
    if (!emailOk(f.email)) x.email = 'Enter a valid email address.'
    const p = passwordProblems(f.password)
    if (p.length) x.password = `Use ${p.join(' and ')}.`
    if (!f.agree) x.agree = 'Please accept the terms to continue.'
    setErr(x)
    if (Object.keys(x).length) return
    setBusy(true)
    await signup({ name: f.name.trim(), email: f.email.trim().toLowerCase(), type: f.type, business: f.business.trim() })
    nav('/dashboard', { replace: true })
  }

  return (
    <Shell title="Create your account." sub="Start trying on in under a minute."
      foot={<>Already have an account? <Link to="/login" className="text-cream underline underline-offset-4">Log in</Link></>}>
      <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
        <div role="radiogroup" aria-label="Account type" className="relative grid grid-cols-2 rounded-full border border-line p-1">
          {['individual', 'business'].map((t) => (
            <button type="button" role="radio" aria-checked={f.type === t} key={t} onClick={() => setF({ ...f, type: t })}
              className={`relative z-10 min-h-10 cursor-pointer rounded-full text-sm font-medium transition-colors ${f.type === t ? 'text-night' : 'text-mute hover:text-cream'}`}>
              {f.type === t && <motion.span layoutId="acct" className="absolute inset-0 -z-10 rounded-full bg-cream" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              {t === 'individual' ? 'For me' : 'For my brand'}
            </button>
          ))}
        </div>
        <Field autoFocus={fineMouse} id="name" label="Full name" autoComplete="name" value={f.name} error={err.name} onChange={set('name')} />
        <AnimatePresence initial={false}>
          {f.type === 'business' && (
            // the form's 20px grid gap is cancelled with -20px margin while collapsed,
            // so the field opens and closes in one smooth motion with no jump at either end
            <motion.div initial={{ height: 0, opacity: 0, marginTop: -20 }} animate={{ height: 'auto', opacity: 1, marginTop: 0 }} exit={{ height: 0, opacity: 0, marginTop: -20 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
              <Field autoFocus={fineMouse} id="business" label="Business name" autoComplete="organization" value={f.business} error={err.business} onChange={set('business')} />
            </motion.div>
          )}
        </AnimatePresence>
        <Field id="email" label="Email" type="email" autoComplete="email" value={f.email} error={err.email} onChange={set('email')} />
        <Field id="password" label="Password" type="password" autoComplete="new-password" value={f.password} error={err.password} onChange={set('password')} placeholder="8+ characters, a letter and a number" />
        <div className="grid gap-1">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-mute">
            <input type="checkbox" checked={f.agree} onChange={set('agree')} className="mt-0.5 h-5 w-5 flex-none accent-[#1f1b17]" />
            I agree to the terms and to my photos being processed only to create my try-ons.
          </label>
          {err.agree && <span className="err">{err.agree}</span>}
        </div>
        <Submit busy={busy}>Create account</Submit>
      </form>
      <PreviewBanner>{previewNote}</PreviewBanner>
    </Shell>
  )
}

export function Forgot() {
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!emailOk(email)) return setErr('Enter a valid email address.')
    setErr(''); setBusy(true)
    await new Promise((r) => setTimeout(r, 800))
    setBusy(false); setSent(true)
  }
  return (
    <Shell title="Reset your password." sub="Enter your account email and we'll send you a reset link."
      foot={<Link to="/login" className="text-cream underline underline-offset-4">Back to log in</Link>}>
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="ok" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 rounded-3xl border border-line bg-coal p-6">
            <h2 className="text-3xl">Check your inbox.</h2>
            <p className="text-mute">If an account exists for {email}, a reset link is on its way. It expires in 30 minutes.</p>
            <PreviewBanner>Preview mode: no email is sent yet. <Link to="/reset" className="underline underline-offset-4">Open the reset page</Link> to see the next step.</PreviewBanner>
          </motion.div>
        ) : (
          <motion.form key="f" className="grid gap-5" onSubmit={submit} noValidate exit={{ opacity: 0 }}>
            <Field autoFocus={fineMouse} id="email" label="Email" type="email" autoComplete="email" value={email} error={err} onChange={(e) => setEmail(e.target.value)} />
            <Submit busy={busy}>Send reset link</Submit>
          </motion.form>
        )}
      </AnimatePresence>
    </Shell>
  )
}

export function Reset() {
  const nav = useNavigate()
  const [f, setF] = useState({ password: '', confirm: '' })
  const [err, setErr] = useState({})
  const [done, setDone] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    const p = passwordProblems(f.password)
    if (p.length) x.password = `Use ${p.join(' and ')}.`
    if (f.confirm !== f.password) x.confirm = "The passwords don't match."
    setErr(x)
    if (!Object.keys(x).length) setDone(true)
  }
  return (
    <Shell title="Choose a new password." sub="Pick something you haven't used here before.">
      {done ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 rounded-3xl border border-line bg-coal p-6">
          <h2 className="text-3xl">Password updated.</h2>
          <p className="text-mute">You can now log in with your new password.</p>
          <button className="btn btn-solid justify-self-start" onClick={() => nav('/login')}>Go to log in</button>
        </motion.div>
      ) : (
        <form className="grid gap-5" onSubmit={submit} noValidate>
          <Field autoFocus={fineMouse} id="password" label="New password" type="password" autoComplete="new-password" value={f.password} error={err.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <Field id="confirm" label="Confirm new password" type="password" autoComplete="new-password" value={f.confirm} error={err.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
          <Submit>Update password</Submit>
        </form>
      )}
    </Shell>
  )
}
