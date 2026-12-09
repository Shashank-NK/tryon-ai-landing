import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import AppShell from '../components/AppShell'
import { PreviewBanner, Magnetic } from '../components/ui'
import { figure, garments, svgUrl } from '../lib/figure'
import { HISTORY_KEY, sampleHistory, useStoredList, checkImage, thumb, download, MAX_MB } from '../lib/store'

// Matches the categories the FASHN v1.6 API accepts (auto | tops | bottoms | one-pieces).
const CATEGORIES = [['auto', 'Detect automatically'], ['tops', 'Top or outerwear'], ['bottoms', 'Bottoms'], ['one-pieces', 'Dress or one-piece']]
const STAGES = [['PENDING', 'Queued'], ['PROCESSING', 'Fitting the garment'], ['COMPLETED', 'Done']]

function Dropzone({ id, title, hint, value, onFile, onClear, error }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const pick = (f) => f && onFile(f)
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3"><h2 className="text-2xl">{title}</h2>{value && <span className="text-xs text-mute">{value.w} × {value.h}</span>}</div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files?.[0]) }}
        className={`relative aspect-[3/4] overflow-hidden rounded-[24px] border transition-colors ${over ? 'border-ember bg-ember/10' : error ? 'border-[#ff6b5a]' : 'border-dashed border-[#4a463f] bg-coal'} ${value ? 'border-solid' : ''}`}>
        <AnimatePresence mode="wait">
          {value ? (
            <motion.div key={value.url} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-0">
              <img src={value.url} alt={`${title} preview`} className="h-full w-full object-cover" />
              <div className="absolute inset-x-3 bottom-3 flex gap-2">
                <button onClick={() => input.current.click()} className="flex-1 cursor-pointer rounded-full bg-cream py-2.5 text-sm font-medium text-night">Replace</button>
                <button onClick={onClear} className="cursor-pointer rounded-full bg-night/70 px-4 text-sm backdrop-blur hover:bg-night">Remove</button>
              </div>
            </motion.div>
          ) : (
            <motion.button key="empty" type="button" onClick={() => input.current.click()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 grid cursor-pointer place-content-center justify-items-center gap-3 p-6 text-center">
              <motion.span animate={over ? { scale: 1.15, rotate: 8 } : { scale: 1, rotate: 0 }} className="grid h-14 w-14 place-items-center rounded-full bg-cream text-night">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
              </motion.span>
              <span className="font-medium">Drop an image or click to browse</span>
              <span className="text-sm text-mute">{hint}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <input ref={input} id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
      <AnimatePresence>{error && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="err" role="alert">{error}</motion.p>}</AnimatePresence>
    </div>
  )
}

function Progress({ stage, pct }) {
  const r = 52, c = 2 * Math.PI * r
  const idx = STAGES.findIndex((s) => s[0] === stage)
  return (
    <div className="grid justify-items-center gap-6 py-6 text-center" aria-live="polite">
      <div className="relative h-36 w-36">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#2e2b27" strokeWidth="4" />
          <motion.circle cx="60" cy="60" r={r} fill="none" stroke="#ff5a1f" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - pct / 100) }} transition={{ ease: 'easeOut' }} />
        </svg>
        <span className="absolute inset-0 grid place-items-center font-serif text-4xl">{Math.round(pct)}%</span>
      </div>
      <ol className="flex flex-wrap justify-center gap-2 text-sm">
        {STAGES.map(([k, label], i) => (
          <li key={k} className={`rounded-full px-3 py-1.5 transition-colors ${i < idx ? 'bg-cream/10 text-cream' : i === idx ? 'bg-ember text-night' : 'text-mute'}`}>{label}</li>
        ))}
      </ol>
      <p className="max-w-[28em] text-sm text-mute">You can leave this page. The look is saved to your history when it's ready.</p>
    </div>
  )
}

export default function TryOn() {
  const [, setHistory] = useStoredList(HISTORY_KEY, sampleHistory())
  const [person, setPerson] = useState(null)
  const [garment, setGarment] = useState(null)
  const [errs, setErrs] = useState({})
  const [category, setCategory] = useState('auto')
  const [name, setName] = useState('')
  const [stage, setStage] = useState('IDLE')
  const [pct, setPct] = useState(0)
  const [result, setResult] = useState(null)
  const timer = useRef(null)

  useEffect(() => () => clearInterval(timer.current), [])

  const load = (which, set) => async (file) => {
    try {
      const { url, img } = await checkImage(file)
      set((old) => { if (old) URL.revokeObjectURL(old.url); return { url, img, w: img.naturalWidth, h: img.naturalHeight, file } })
      setErrs((e) => ({ ...e, [which]: '' }))
      setResult(null); setStage('IDLE')
    } catch (m) { setErrs((e) => ({ ...e, [which]: m })) }
  }
  const clear = (which, set) => () => { set((old) => { if (old) URL.revokeObjectURL(old.url); return null }); setResult(null); setStage('IDLE') }

  const busy = stage === 'PENDING' || stage === 'PROCESSING'
  const ready = person && garment && !busy

  // PREVIEW: walks through the same states the backend will report
  // (PENDING → PROCESSING → COMPLETED / FAILED). In Milestone 4 this becomes
  // POST /api/generations, then polling GET /api/generations/:id.
  const generate = () => {
    if (!ready) return
    setResult(null); setStage('PENDING'); setPct(4)
    let p = 4
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      p += p < 20 ? 3 : p < 80 ? 2.2 : 0.9
      if (p > 12) setStage('PROCESSING')
      if (p >= 100) {
        clearInterval(timer.current)
        try {
          const label = name.trim() || 'Untitled look'
          const sample = svgUrl(figure(garments.trench))
          const item = {
            id: crypto.randomUUID(), ts: Date.now(), name: label,
            category: CATEGORIES.find((c) => c[0] === category)[1], status: 'COMPLETED', sample: true,
            person: thumb(person.img, 240), garment: thumb(garment.img, 240), result: sample,
          }
          setHistory((h) => [item, ...h])
          setResult(item); setStage('COMPLETED'); setPct(100)
        } catch {
          setStage('FAILED')
        }
        return
      }
      setPct(p)
    }, 120)
  }

  const another = () => { clear('garment', setGarment)(); setName(''); setPct(0) }

  return (
    <AppShell>
      <div className="grid gap-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-3">
          <h1 className="text-[clamp(44px,6vw,72px)]">Try-on studio.</h1>
          <p className="max-w-[36em] text-mute">Add a photo of yourself and a garment. JPG, PNG or WebP up to {MAX_MB} MB, at least 256 px on each side.</p>
        </motion.div>

        <PreviewBanner>Preview mode: your images stay in this browser and the result is a sample illustration. Real AI results arrive when the try-on engine is connected.</PreviewBanner>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)]">
          <Dropzone id="person" title="Your photo" hint="Front-facing, full body or knees up" value={person} error={errs.person} onFile={load('person', setPerson)} onClear={clear('person', setPerson)} />
          <Dropzone id="garment" title="The garment" hint="Product photo, flat lay or on a model" value={garment} error={errs.garment} onFile={load('garment', setGarment)} onClear={clear('garment', setGarment)} />

          <div className="grid content-start gap-2 sm:col-span-2 xl:col-span-1">
            <h2 className="text-2xl">Your look</h2>
            <div className="grid min-h-[420px] content-center rounded-[24px] border border-line bg-coal p-6">
              <AnimatePresence mode="wait">
                {stage === 'IDLE' && (
                  <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5">
                    <div className="field"><label htmlFor="look">Name this look (optional)</label><input id="look" className="input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Camel trench, Saturday" /></div>
                    <div className="field"><label htmlFor="cat">Garment type</label>
                      <select id="cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                        {CATEGORIES.map(([v, l]) => <option key={v} value={v} className="bg-coal">{l}</option>)}
                      </select>
                    </div>
                    <Magnetic><button className="btn btn-solid w-full" disabled={!ready} onClick={generate}>Generate try-on</button></Magnetic>
                    {!ready && <p className="text-center text-sm text-mute">{!person && !garment ? 'Add both images to continue.' : !person ? 'Add your photo to continue.' : 'Add a garment to continue.'}</p>}
                  </motion.div>
                )}
                {busy && <motion.div key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Progress stage={stage} pct={pct} /></motion.div>}
                {stage === 'FAILED' && (
                  <motion.div key="fail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid justify-items-center gap-4 text-center" role="alert">
                    <h3 className="text-3xl">That didn't work.</h3>
                    <p className="text-mute">The look couldn't be generated. You weren't charged a credit. Try again, or use a clearer photo.</p>
                    <button className="btn btn-solid" onClick={generate}>Try again</button>
                  </motion.div>
                )}
                {stage === 'COMPLETED' && result && (
                  <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.7 }} className="grid gap-4">
                    <div className="relative mx-auto w-full max-w-[380px] overflow-hidden rounded-[20px]">
                      <motion.img src={result.result} alt={`Try-on result: ${result.name}`} className="aspect-[3/4] w-full object-cover" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }} />
                      <span className="absolute left-3 top-3 rounded-full bg-night/70 px-2.5 py-1 text-xs backdrop-blur">Sample result</span>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2">
                      <button className="btn btn-solid" onClick={() => download(result.result, 'tryon-look.svg')}>Download</button>
                      <button className="btn btn-ghost" onClick={another}>Try another outfit</button>
                    </div>
                    <Link to="/dashboard" className="text-center text-sm text-mute hover:text-cream">Saved to your history →</Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
