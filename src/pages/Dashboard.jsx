import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import AppShell from '../components/AppShell'
import { Art, Magnetic, PreviewBanner, Spot } from '../components/ui'
import { useAuth, emailOk } from '../lib/auth'
import { figure, garments } from '../lib/figure'
import { HISTORY_KEY, PRODUCTS_KEY, sampleHistory, useStoredList, checkImage, thumb, download, fmtDate } from '../lib/store'

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }
const rise = (i = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: 0.06 * i, ease: [0.22, 1, 0.36, 1] } })

function Toast({ msg }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-cream px-5 py-3 text-sm font-medium text-night shadow-2xl">{msg}</motion.div>
      )}
    </AnimatePresence>
  )
}

function Section({ title, action, children, i }) {
  return (
    <motion.section {...rise(i)} className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-[32px]">{title}</h2>{action}</div>
      {children}
    </motion.section>
  )
}

function Products({ toast }) {
  const [items, setItems] = useStoredList(PRODUCTS_KEY, [])
  const [name, setName] = useState('')
  const [cat, setCat] = useState('Tops')
  const [err, setErr] = useState('')
  const file = useRef(null)

  const add = async (e) => {
    e.preventDefault()
    const f = file.current?.files?.[0]
    if (name.trim().length < 2) return setErr('Give the product a name.')
    try {
      const { url, img } = await checkImage(f)
      const t = thumb(img, 360)
      URL.revokeObjectURL(url)
      setItems([{ id: crypto.randomUUID(), name: name.trim(), cat, img: t, ts: Date.now() }, ...items])
      setName(''); setErr(''); file.current.value = ''
      toast('Product added')
    } catch (m) { setErr(typeof m === 'string' ? m : 'Choose a product image.') }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <form onSubmit={add} noValidate className="grid content-start gap-4 rounded-[24px] border border-line bg-coal p-6">
        <div className="field"><label htmlFor="pname">Product name</label><input id="pname" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Linen overshirt, sand" /></div>
        <div className="field"><label htmlFor="pcat">Category</label>
          <select id="pcat" className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
            {['Tops', 'Bottoms', 'One-piece', 'Outerwear'].map((c) => <option key={c} className="bg-coal">{c}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="pimg">Product image</label><input id="pimg" ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="text-sm text-mute file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2 file:text-night" /></div>
        {err && <span className="err">{err}</span>}
        <button className="btn btn-solid justify-self-start">Add product</button>
      </form>
      <div className="grid content-start gap-3 sm:grid-cols-2">
        {items.length === 0 && <p className="rounded-[24px] border border-dashed border-line p-6 text-mute sm:col-span-2">No products yet. Add your first product image to start generating on-model shots.</p>}
        <AnimatePresence>
          {items.map((p) => (
            <motion.div layout key={p.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-center gap-3 rounded-[20px] border border-line bg-coal p-3">
              <img src={p.img} alt="" className="h-16 w-16 flex-none rounded-xl object-cover" />
              <div className="min-w-0 flex-1"><div className="truncate font-medium">{p.name}</div><div className="text-sm text-mute">{p.cat}</div></div>
              <Link to="/tryon" className="rounded-full px-3 py-2 text-sm text-mute hover:bg-white/5 hover:text-cream">Try on</Link>
              <button onClick={() => setItems(items.filter((x) => x.id !== p.id))} className="cursor-pointer rounded-full px-3 py-2 text-sm text-mute hover:bg-white/5 hover:text-cream" aria-label={`Remove ${p.name}`}>Remove</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Profile({ toast, onWipe }) {
  const { user, updateProfile } = useAuth()
  const [f, setF] = useState({ name: user.name, email: user.email, business: user.business || '' })
  const [err, setErr] = useState({})
  const [confirm, setConfirm] = useState(false)
  const save = (e) => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Enter your full name.'
    if (!emailOk(f.email)) x.email = 'Enter a valid email address.'
    setErr(x)
    if (Object.keys(x).length) return
    updateProfile({ name: f.name.trim(), email: f.email.trim().toLowerCase(), business: f.business.trim() })
    toast('Profile saved')
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <form onSubmit={save} noValidate className="grid gap-4 rounded-[24px] border border-line bg-coal p-6 sm:grid-cols-2">
        <div className="field"><label htmlFor="n">Full name</label><input id="n" className="input" value={f.name} aria-invalid={!!err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />{err.name && <span className="err">{err.name}</span>}</div>
        <div className="field"><label htmlFor="e">Email</label><input id="e" type="email" className="input" value={f.email} aria-invalid={!!err.email} onChange={(e) => setF({ ...f, email: e.target.value })} />{err.email && <span className="err">{err.email}</span>}</div>
        {user.type === 'business' && <div className="field sm:col-span-2"><label htmlFor="b">Business name</label><input id="b" className="input" value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} /></div>}
        <button className="btn btn-solid justify-self-start">Save changes</button>
      </form>
      <div className="grid content-start gap-4 rounded-[24px] border border-line bg-coal p-6">
        <h3 className="text-2xl">Your photos and data</h3>
        <p className="text-sm text-mute">Delete every upload and generated look from your account. This can't be undone.</p>
        {confirm ? (
          <div className="flex flex-wrap gap-2">
            <button className="btn border-[#ff6b5a] text-[#ff8a7a] hover:bg-[#ff6b5a] hover:text-night" onClick={() => { onWipe(); setConfirm(false); toast('All photos and looks deleted') }}>Yes, delete everything</button>
            <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        ) : <button className="btn btn-ghost justify-self-start" onClick={() => setConfirm(true)}>Delete all my photos</button>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [history, setHistory] = useStoredList(HISTORY_KEY, sampleHistory())
  const [msg, setMsg] = useState('')
  const toast = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2200) }
  const [wipes, setWipes] = useState(0)
  const wipe = () => {
    setHistory([])
    try { localStorage.removeItem(PRODUCTS_KEY) } catch { /* ignore */ }
    setWipes((w) => w + 1)
  }
  const remove = (id) => { setHistory(history.filter((h) => h.id !== id)); toast('Look deleted') }
  const week = history.filter((h) => Date.now() - h.ts < 7 * 86400000).length
  const first = user.name.split(' ')[0]

  return (
    <AppShell>
      <div className="grid gap-14">
        <motion.div {...rise(0)} className="flex flex-wrap items-end justify-between gap-6">
          <div className="grid gap-2">
            <p className="text-mute">{greet()},</p>
            <h1 className="text-[clamp(44px,6vw,72px)]">{first}.</h1>
          </div>
          <Magnetic><Link to="/tryon" className="btn btn-solid">New try-on</Link></Magnetic>
        </motion.div>

        <PreviewBanner>Preview mode: your account, looks and products are saved only in this browser. Try-ons show sample results until the AI engine is connected.</PreviewBanner>

        <motion.div {...rise(1)} className="grid gap-4 sm:grid-cols-3">
          {[['Looks generated', history.length], ['This week', week], ['Account', user.type === 'business' ? 'Business' : 'Personal']].map(([k, v]) => (
            <Spot key={k} className="grid gap-1 rounded-[24px] border border-line bg-coal p-6">
              <span className="text-sm text-mute">{k}</span>
              <span className="font-serif text-5xl leading-none">{v}</span>
            </Spot>
          ))}
        </motion.div>

        <motion.div {...rise(2)}>
          <Link to="/tryon" className="group relative grid overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3a2a20] via-coal to-night p-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-10">
            <div className="grid gap-3">
              <h2 className="text-[clamp(32px,4vw,48px)]">Try something on.</h2>
              <p className="max-w-[30em] text-mute">Upload a photo of you and a garment. Your new look is ready in seconds.</p>
              <span className="mt-2 inline-flex items-center gap-2 font-medium text-ember">Open the studio <span className="transition-transform group-hover:translate-x-1">→</span></span>
            </div>
            <div className="mt-8 flex gap-3 sm:mt-0" aria-hidden="true">
              {[null, garments.trench].map((g, i) => (
                <Art key={i} svg={figure(g)} className={`aspect-[3/4] w-28 overflow-hidden rounded-2xl transition-transform duration-500 sm:w-36 ${i ? 'group-hover:-rotate-3 group-hover:-translate-y-2' : 'group-hover:rotate-3'}`} />
              ))}
            </div>
          </Link>
        </motion.div>

        <Section title="Recent looks" i={3} action={history.length > 0 && <span className="text-sm text-mute">{history.length} saved</span>}>
          {history.length === 0 ? (
            <p className="rounded-[24px] border border-dashed border-line p-8 text-mute">No looks yet. <Link to="/tryon" className="text-cream underline underline-offset-4">Create your first try-on</Link>.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              <AnimatePresence>
                {history.slice(0, 8).map((h) => (
                  <motion.figure layout key={h.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="group m-0 grid gap-2">
                    <div className="relative overflow-hidden rounded-[20px] bg-smoke">
                      <img src={h.result} alt={`Try-on: ${h.name}`} className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                      {h.sample && <span className="absolute left-3 top-3 rounded-full bg-night/70 px-2.5 py-1 text-xs backdrop-blur">Sample</span>}
                      <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                        <button onClick={() => download(h.result, `tryon-${h.name.toLowerCase().replace(/\W+/g, '-')}.${h.result.startsWith('data:image/svg') ? 'svg' : 'jpg'}`)} className="flex-1 cursor-pointer rounded-full bg-cream py-2 text-sm font-medium text-night">Download</button>
                        <button onClick={() => remove(h.id)} className="cursor-pointer rounded-full bg-night/70 px-3 text-sm backdrop-blur hover:bg-night" aria-label={`Delete ${h.name}`}>Delete</button>
                      </div>
                    </div>
                    <figcaption className="flex justify-between gap-2 text-sm"><span className="truncate">{h.name}</span><span className="flex-none text-mute">{fmtDate(h.ts)}</span></figcaption>
                  </motion.figure>
                ))}
              </AnimatePresence>
            </div>
          )}
        </Section>

        {history.length > 0 && (
          <Section title="History" i={4}>
            <div className="overflow-x-auto rounded-[24px] border border-line">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-mute"><tr className="border-b border-line">{['Look', 'Category', 'Date', 'Status', ''].map((t) => <th key={t} className="px-5 py-3 font-normal">{t}</th>)}</tr></thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-b border-line last:border-0 hover:bg-white/[.02]">
                      <td className="px-5 py-3"><div className="flex items-center gap-3"><img src={h.person} alt="" className="h-10 w-8 rounded-md object-cover" /><img src={h.garment} alt="" className="h-10 w-10 rounded-md object-cover" /><span>{h.name}</span></div></td>
                      <td className="px-5 py-3 text-mute">{h.category}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-mute">{fmtDate(h.ts)}</td>
                      <td className="px-5 py-3"><span className="rounded-full bg-[#1f3a2a] px-2.5 py-1 text-xs text-[#8fe3b0]">Completed</span></td>
                      <td className="px-5 py-3 text-right"><button className="cursor-pointer text-mute hover:text-cream" onClick={() => remove(h.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}

        {user.type === 'business' && <Section title="Products" i={5}><Products key={wipes} toast={toast} /></Section>}

        <Section title="Profile" i={6}><Profile toast={toast} onWipe={wipe} /></Section>
      </div>
      <Toast msg={msg} />
    </AppShell>
  )
}
