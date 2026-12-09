import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import AppShell from '../components/AppShell'
import { Art, Magnetic, PreviewBanner, Spot, useToast } from '../components/ui'
import { useAuth } from '../lib/auth'
import { figure, garments, models } from '../lib/figure'
import { set } from '../lib/samples'
import { HISTORY_KEY, PRODUCTS_KEY, sampleHistory, useStoredList, checkImage, thumb, download, fmtDate } from '../lib/store'

// history rows: the person photo for "On me", or an "AI" tile for "On models" (no person photo)
function PersonThumb({ h, className }) {
  return h.person
    ? <img src={h.person} alt="" className={`${className} object-cover`} />
    : <span className={`${className} grid place-items-center bg-smoke text-[10px] font-medium text-mute`} title="AI model">AI</span>
}
const KindTag = ({ h }) => <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-mute">{h.kind === 'models' ? 'On models' : 'On me'}</span>

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }
const rise = (i = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: 0.06 * i, ease: [0.22, 1, 0.36, 1] } })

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
      setItems([{ id: crypto.randomUUID(), name: name.trim(), img: t, ts: Date.now() }, ...items])
      setName(''); setErr(''); file.current.value = ''
      toast('Product added')
    } catch (m) { setErr(typeof m === 'string' ? m : 'Choose a product image.') }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <form onSubmit={add} noValidate className="grid content-start gap-4 rounded-[24px] border border-line bg-coal p-6">
        <div className="field"><label htmlFor="pname">Product name</label><input id="pname" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Linen overshirt, sand" /></div>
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
              <div className="min-w-0 flex-1"><div className="truncate font-medium">{p.name}</div><div className="text-sm text-mute">Added {fmtDate(p.ts)}</div></div>
              <Link to="/tryon?mode=models" className="rounded-full px-3 py-2 text-sm text-mute hover:bg-cream/5 hover:text-cream">On models</Link>
              <Link to="/tryon" className="rounded-full px-3 py-2 text-sm text-mute hover:bg-cream/5 hover:text-cream">Try on</Link>
              <button onClick={() => setItems(items.filter((x) => x.id !== p.id))} className="cursor-pointer rounded-full px-3 py-2 text-sm text-mute hover:bg-cream/5 hover:text-cream" aria-label={`Remove ${p.name}`}>Remove</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [history, setHistory] = useStoredList(HISTORY_KEY, sampleHistory())
  const [toast, toastNode] = useToast()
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

        {/* two ways into the studio: on yourself, or on AI models */}
        <motion.div {...rise(2)} className="grid gap-4 lg:grid-cols-2">
          <Link to="/tryon" className="group relative grid overflow-hidden rounded-[32px] bg-gradient-to-br from-smoke via-coal to-night p-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="grid gap-3">
              <h2 className="text-[clamp(30px,3.4vw,42px)]">Try something on.</h2>
              <p className="max-w-[24em] text-mute">Upload a photo of you and a garment. Your new look is ready in seconds.</p>
              <span className="mt-2 inline-flex items-center gap-2 font-medium text-ember">Try it on me <span className="transition-transform group-hover:translate-x-1">→</span></span>
            </div>
            <div className="mt-8 flex gap-3 sm:mt-0" aria-hidden="true">
              {[set.shirt.before, set.shirt.after].map((src, i) => (
                <Art key={i} src={src} pos={set.shirt.pos} className={`aspect-[3/4] w-24 overflow-hidden rounded-2xl transition-transform duration-500 sm:w-28 ${i ? 'group-hover:-rotate-3 group-hover:-translate-y-2' : 'group-hover:rotate-3'}`} />
              ))}
            </div>
          </Link>
          <Link to="/tryon?mode=models" className="group relative grid overflow-hidden rounded-[32px] border border-line bg-coal p-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="grid gap-3">
              <h2 className="text-[clamp(30px,3.4vw,42px)]">Show it on models.</h2>
              <p className="max-w-[24em] text-mute">Upload just a garment. See it worn by up to four different AI models.</p>
              <span className="mt-2 inline-flex items-center gap-2 font-medium text-ember">Generate models <span className="transition-transform group-hover:translate-x-1">→</span></span>
            </div>
            <div className="mt-8 flex -space-x-6 sm:mt-0" aria-hidden="true">
              {models.slice(1, 4).map((m, i) => (
                <Art key={i} svg={figure(garments.slip, '#ece6dc', m)} className={`aspect-[3/4] w-20 overflow-hidden rounded-2xl border-2 border-coal transition-transform duration-500 sm:w-24 ${['group-hover:-rotate-6', 'group-hover:-translate-y-2', 'group-hover:rotate-6'][i]}`} />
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
                      <img src={h.result} alt={h.kind === 'models' ? `AI model: ${h.name}` : `Try-on: ${h.name}`} className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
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
            {/* phones: one row per look, no table */}
            <ul className="divide-y divide-line rounded-[24px] border border-line sm:hidden">
              {history.map((h) => (
                <li key={h.id} className="flex items-start gap-3 p-4">
                  <PersonThumb h={h} className="h-14 w-11 flex-none rounded-md" />
                  <img src={h.garment} alt="" className="h-14 w-14 flex-none rounded-md object-cover" />
                  <div className="grid flex-1 gap-1 text-sm">
                    <span className="line-clamp-2 font-medium">{h.name}</span>
                    {h.prompt && !h.prompt.startsWith(h.name) && <span className="line-clamp-2 text-mute">{h.prompt}</span>}
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mute">
                      {fmtDate(h.ts)}
                      <KindTag h={h} />
                      <span className="rounded-full bg-[#e3f1e7] px-2 py-0.5 text-[#1e6b3a]">Completed</span>
                      <button className="ml-auto cursor-pointer hover:text-cream" onClick={() => remove(h.id)}>Delete</button>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-[24px] border border-line sm:block">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-mute"><tr className="border-b border-line">{['Look', 'Styling', 'Type', 'Date', 'Status', ''].map((t) => <th key={t} className="px-5 py-3 font-normal">{t}</th>)}</tr></thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-b border-line last:border-0 hover:bg-cream/[.03]">
                      <td className="px-5 py-3"><div className="flex min-w-[200px] items-center gap-3"><PersonThumb h={h} className="h-10 w-8 flex-none rounded-md" /><img src={h.garment} alt="" className="h-10 w-10 flex-none rounded-md object-cover" /><span className="line-clamp-2">{h.name}</span></div></td>
                      <td className="max-w-[260px] truncate px-5 py-3 text-mute">{h.prompt || 'None'}</td>
                      <td className="whitespace-nowrap px-5 py-3"><KindTag h={h} /></td>
                      <td className="whitespace-nowrap px-5 py-3 text-mute">{fmtDate(h.ts)}</td>
                      <td className="px-5 py-3"><span className="rounded-full bg-[#e3f1e7] px-2.5 py-1 text-xs text-[#1e6b3a]">Completed</span></td>
                      <td className="px-5 py-3 text-right"><button className="cursor-pointer text-mute hover:text-cream" onClick={() => remove(h.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}

        {user.type === 'business' && <Section title="Products" i={5}><Products toast={toast} /></Section>}

      </div>
      {toastNode}
    </AppShell>
  )
}
