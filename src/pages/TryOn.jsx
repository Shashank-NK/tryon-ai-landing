import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import AppShell from '../components/AppShell'
import { figure, garments as sampleGarments, models as sampleModels, svgUrl } from '../lib/figure'
import { HISTORY_KEY, sampleHistory, useStoredList, checkImage, thumb, download, MAX_MB } from '../lib/store'

// Two ways to use the studio:
//  - "On me":     one person photo + garments → that person wearing each garment
//                 (FASHN Try-On Max: takes a free-text `prompt` and detects the garment type itself)
//  - "On models": garments only → AI-generated models wearing each garment
//                 (FASHN Product to Model: garment image + optional prompt describing model and setting)
// No garment category is ever asked for.

const MAX_GARMENTS = 6       // per message, "On me"
const MAX_MODEL_GARMENTS = 3 // per message, "On models" (each one makes several images)
const MODEL_COUNTS = [1, 2, 3, 4]
const SCENES = [
  ['studio', 'Studio', 'Plain backdrop, soft light'],
  ['street', 'Street', 'Outdoors, daylight'],
  ['editorial', 'Editorial', 'Magazine-style lighting'],
]
const SCENE_BG = { studio: '#ece6dc', street: '#dfe3e6', editorial: '#e3d9cc' }
const SUGGESTIONS = {
  me: ['Tuck in the shirt', 'Roll up the sleeves', 'Wear it open', 'Belt it at the waist', 'Make the fit relaxed'],
  models: ['Mix of ages and sizes', 'Full body, walking pose', 'Close-up, upper body', 'Tall model, heels', 'Relaxed, hands in pockets'],
}
const SAMPLE_LOOKS = [sampleGarments.trench, sampleGarments.blazer, sampleGarments.knit, sampleGarments.slip, sampleGarments.charcoal, sampleGarments.oat]
const uid = () => crypto.randomUUID()

const UploadIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>

/* ---------- On me / On models switch ---------- */
function ModeSwitch({ mode, setMode }) {
  const opts = [['me', 'On me'], ['models', 'On models']]
  return (
    <div role="radiogroup" aria-label="Who wears the clothes" className="grid grid-cols-2 rounded-full border border-line bg-coal p-1">
      {opts.map(([v, label]) => (
        <button key={v} type="button" role="radio" aria-checked={mode === v} onClick={() => setMode(v)}
          className={`relative min-h-10 cursor-pointer rounded-full text-sm font-medium transition-colors ${mode === v ? 'text-night' : 'text-mute hover:text-cream'}`}>
          {mode === v && <motion.span layoutId="studioMode" className="absolute inset-0 -z-0 rounded-full bg-cream" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  )
}

/* ---------- the person photo, left panel ("On me") ---------- */
function PersonPanel({ person, setPerson, error, setError, flash }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const take = async (file) => {
    try {
      const { url, img } = await checkImage(file)
      setPerson((old) => { if (old) URL.revokeObjectURL(old.url); return { url, img, thumb: thumb(img, 360), w: img.naturalWidth, h: img.naturalHeight } })
      setError('')
    } catch (m) { setError(m) }
  }
  return (
    <motion.div animate={flash ? { x: [0, -8, 8, -5, 5, 0] } : {}} transition={{ duration: 0.45 }} className="grid content-start gap-3">
      <div className="flex items-baseline justify-between"><h2 className="text-2xl">Your photo</h2>{person && <span className="text-xs text-mute">{person.w} × {person.h}</span>}</div>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]) }}
        className={`relative mx-auto aspect-[3/4] w-full max-w-[200px] overflow-hidden rounded-[24px] border transition-colors lg:max-w-none ${over ? 'border-ember bg-ember/10' : error || flash ? 'border-danger' : person ? 'border-line' : 'border-dashed border-[#b9ae9e] bg-coal'}`}>
        <AnimatePresence mode="wait">
          {person ? (
            <motion.div key={person.url} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-0">
              <img src={person.url} alt="Your photo" className="h-full w-full object-cover" />
              <div className="absolute inset-x-3 bottom-3 flex gap-2">
                <button onClick={() => input.current.click()} className="flex-1 cursor-pointer rounded-full bg-cream py-2.5 text-sm font-medium text-night">Replace</button>
                <button onClick={() => setPerson((old) => { if (old) URL.revokeObjectURL(old.url); return null })} className="cursor-pointer rounded-full bg-night/80 px-4 text-sm backdrop-blur hover:bg-night">Remove</button>
              </div>
            </motion.div>
          ) : (
            <motion.button key="empty" type="button" onClick={() => input.current.click()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 grid cursor-pointer place-content-center justify-items-center gap-3 p-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-cream text-night"><UploadIcon /></span>
              <span className="font-medium">Add a photo of yourself</span>
              <span className="text-sm text-mute">Front-facing, full body or knees up</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload your photo" onChange={(e) => { take(e.target.files?.[0]); e.target.value = '' }} />
      <AnimatePresence>{error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="err" role="alert">{error}</motion.p>}</AnimatePresence>
      <p className="text-xs text-mute">JPG, PNG or WebP up to {MAX_MB} MB. Preview mode: results are sample illustrations until the AI engine is connected.</p>
    </motion.div>
  )
}

/* ---------- model options, left panel ("On models") ---------- */
function ModelsPanel({ count, setCount, scene, setScene }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid content-start gap-5">
      <div className="grid gap-1">
        <h2 className="text-2xl">AI models</h2>
        <p className="text-sm text-mute">Add a garment and we'll show it on models, no photo of you needed. Each model looks different: age, skin tone, hair and build vary.</p>
      </div>

      {/* a peek at who might wear it */}
      <div className="flex -space-x-3" aria-hidden="true">
        {sampleModels.slice(0, 4).map((m, i) => (
          <img key={i} src={svgUrl(figure(null, SCENE_BG[scene], m))} alt="" className="h-16 w-12 rounded-xl border-2 border-night object-cover" style={{ zIndex: 4 - i }} />
        ))}
      </div>

      <div className="grid gap-2">
        <span className="text-sm text-mute" id="count-label">How many models per garment</span>
        <div role="radiogroup" aria-labelledby="count-label" className="grid grid-cols-4 gap-2">
          {MODEL_COUNTS.map((n) => (
            <button key={n} type="button" role="radio" aria-checked={count === n} onClick={() => setCount(n)}
              className={`min-h-11 cursor-pointer rounded-xl border text-sm font-medium transition-colors ${count === n ? 'border-cream bg-cream text-night' : 'border-line bg-coal text-cream hover:border-[#b9ae9e]'}`}>{n}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <span className="text-sm text-mute" id="scene-label">Setting</span>
        {/* side by side on phones and tablets, stacked with a description on desktop */}
        <div role="radiogroup" aria-labelledby="scene-label" className="grid grid-cols-3 gap-2 lg:grid-cols-1">
          {SCENES.map(([v, label, note]) => (
            <button key={v} type="button" role="radio" aria-checked={scene === v} onClick={() => setScene(v)}
              className={`relative flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-2.5 text-left transition-colors lg:flex-row lg:items-center lg:gap-3 ${scene === v ? 'border-cream bg-coal' : 'border-line bg-coal hover:border-[#b9ae9e]'}`}>
              <span className="h-7 w-7 flex-none rounded-lg border border-line lg:h-9 lg:w-9" style={{ background: SCENE_BG[v] }} />
              <span className="grid">
                <span className="text-sm font-medium">{label}</span>
                <span className="hidden text-xs text-mute lg:block">{note}</span>
              </span>
              {scene === v && <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-cream text-[11px] text-night lg:static lg:ml-auto">✓</span>}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-mute">Up to {MAX_MODEL_GARMENTS} garments at a time. Preview mode: models are sample illustrations until the AI engine is connected.</p>
    </motion.div>
  )
}

/* ---------- one generated look inside an assistant message ---------- */
function LookCard({ item, onRestyle }) {
  const r = 22, c = 2 * Math.PI * r
  return (
    <div className="grid gap-2">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-smoke">
        <img src={item.garment} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${item.status === 'COMPLETED' ? 'opacity-0' : 'opacity-25 blur-sm'}`} />
        {item.status !== 'COMPLETED' ? (
          <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-center" aria-live="polite">
            <div className="relative h-14 w-14">
              <svg viewBox="0 0 50 50" className="h-full w-full -rotate-90"><circle cx="25" cy="25" r={r} fill="none" stroke="#ddd5c8" strokeWidth="3" />
                <motion.circle cx="25" cy="25" r={r} fill="none" stroke="#1f1b17" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - item.pct / 100) }} /></svg>
              <span className="absolute inset-0 grid place-items-center text-xs">{Math.round(item.pct)}%</span>
            </div>
            <span className="text-xs text-mute">{item.status === 'PENDING' ? 'Queued' : item.model != null ? 'Dressing the model' : 'Fitting the garment'}</span>
          </div>
        ) : (
          <>
            <motion.img src={item.result} alt={item.model != null ? `Model ${item.model + 1} wearing the garment` : 'Try-on result'} className="absolute inset-0 h-full w-full object-cover"
              initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }} />
            <span className="absolute left-2 top-2 rounded-full bg-night/80 px-2 py-0.5 text-[11px] backdrop-blur">{item.model != null ? `Model ${item.model + 1} · Sample` : 'Sample'}</span>
            <div className="absolute bottom-2 right-2 flex gap-1.5">
              <button onClick={onRestyle} aria-label="Use this garment again" title="Use this garment again"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-night/80 text-cream backdrop-blur transition-colors hover:bg-night">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 0 1 14-5.3M20 4v5h-5M20 12a8 8 0 0 1-14 5.3M4 20v-5h5" /></svg>
              </button>
              <button onClick={() => download(item.result, item.model != null ? `tryon-model-${item.model + 1}.svg` : 'tryon-look.svg')} aria-label="Download image" title="Download image"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-cream text-night transition-colors hover:bg-ember-soft hover:text-night">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v12M7 11l5 5 5-5M4 20h16" /></svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- the composer, styled like a chat input ---------- */
function Composer({ mode, max, attached, setAttached, text, setText, onSend, canSend, hint, taRef }) {
  const fileRef = useRef(null)
  const [err, setErr] = useState('')
  const [over, setOver] = useState(false)
  useEffect(() => setErr(''), [mode])

  const addFiles = async (files) => {
    const list = [...(files || [])]
    if (!list.length) return
    const room = max - attached.length
    if (room <= 0) return setErr(`You can add up to ${max} garments at a time.`)
    const out = []; let problem = ''
    for (const f of list.slice(0, room)) {
      try { const { url, img } = await checkImage(f); out.push({ id: uid(), src: thumb(img, 480) }); URL.revokeObjectURL(url) }
      catch (m) { problem = `${f.name}: ${m}` }
    }
    if (list.length > room) problem = `Only ${max} garments fit in one message. The rest were left out.`
    setErr(problem)
    if (out.length) setAttached((a) => [...a, ...out])
  }

  // grow with the text, up to about 8 lines
  useEffect(() => {
    const t = taRef.current; if (!t) return
    t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 200) + 'px'
  }, [text, taRef])

  const placeholder = mode === 'models'
    ? (attached.length ? 'Describe the models or pose (optional)' : 'Add a garment with +, then describe the models…')
    : (attached.length ? 'How should it be styled? (optional)' : 'Add garments with +, then describe the styling…')

  return (
    <div className="grid gap-2">
      <div onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files) }}
        className={`rounded-[26px] border bg-coal p-2.5 shadow-[0_20px_60px_-30px_rgba(60,45,30,.2)] transition-colors focus-within:border-[#b9ae9e] ${over ? 'border-ember bg-ember/5' : 'border-line'}`}>
        <AnimatePresence initial={false}>
          {attached.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex flex-wrap gap-2 px-1.5 pb-2 pt-1.5">
                <AnimatePresence>
                  {attached.map((g) => (
                    <motion.div layout key={g.id} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="group relative">
                      <img src={g.src} alt="Garment" className="h-[72px] w-[60px] rounded-xl border border-line object-cover" />
                      <button onClick={() => setAttached((a) => a.filter((x) => x.id !== g.id))} aria-label="Remove garment"
                        className="absolute -right-1.5 -top-1.5 grid h-6 w-6 cursor-pointer place-items-center rounded-full border border-line bg-night text-xs text-cream hover:bg-smoke">×</button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <textarea ref={taRef} rows={1} value={text} onChange={(e) => setText(e.target.value)} maxLength={300}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend() } }}
          placeholder={placeholder}
          aria-label={mode === 'models' ? 'Describe the models' : 'Styling instructions'}
          className="block max-h-[200px] w-full resize-none bg-transparent px-3 py-2.5 text-[16px] leading-6 text-cream outline-none placeholder:text-mute" />
        <div className="flex items-center gap-2 px-1">
          <button onClick={() => fileRef.current.click()} aria-label="Add garments" title="Add garments"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-line text-cream transition-colors hover:border-cream hover:bg-cream/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          </button>
          <span className="text-xs text-mute">{attached.length ? `${attached.length} of ${max} garments` : `Up to ${max} garments`}</span>
          <motion.button onClick={onSend} disabled={!canSend} aria-label={mode === 'models' ? 'Generate models' : 'Generate try-on'} whileTap={{ scale: 0.92 }}
            className="ml-auto grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-cream text-night transition-colors hover:bg-ember-soft hover:text-night disabled:cursor-not-allowed disabled:bg-smoke disabled:text-mute">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
          </motion.button>
        </div>
        <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload garments" onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
      </div>
      <AnimatePresence>{(err || hint) && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={err ? 'err px-3' : 'px-3 text-xs text-mute'} role={err ? 'alert' : undefined}>{err || hint}</motion.p>}</AnimatePresence>
    </div>
  )
}

export default function TryOn() {
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'models' ? 'models' : 'me'
  const setMode = (m) => setParams(m === 'models' ? { mode: 'models' } : {}, { replace: true })

  const [, setHistory] = useStoredList(HISTORY_KEY, sampleHistory())
  const [person, setPerson] = useState(null)
  const [personErr, setPersonErr] = useState('')
  const [flash, setFlash] = useState(0)
  const [count, setCount] = useState(3)
  const [scene, setScene] = useState('studio')
  const [attached, setAttached] = useState([])
  const [text, setText] = useState('')
  const [thread, setThread] = useState([])
  const timers = useRef([])
  const endRef = useRef(null)
  const taRef = useRef(null)
  const lookNo = useRef(0)
  const modelNo = useRef(0)

  const max = mode === 'models' ? MAX_MODEL_GARMENTS : MAX_GARMENTS
  // switching to "On models" keeps only as many garments as that mode allows
  useEffect(() => { setAttached((a) => a.slice(0, max)) }, [max])
  useEffect(() => () => timers.current.forEach(clearInterval), [])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [thread.length])

  const canSend = attached.length > 0
  const hint = mode === 'me' && !person && attached.length ? 'Add your photo on the left to generate, or switch to On models.' : ''

  const patch = (msgId, itemId, p) => setThread((t) => t.map((m) => m.id !== msgId ? m : { ...m, items: m.items.map((it) => it.id === itemId ? { ...it, ...p } : it) }))

  // PREVIEW: each image walks through the states the backend will report
  // (PENDING → PROCESSING → COMPLETED). In Milestone 4 "On me" becomes one
  // POST /api/generations per garment (Try-On Max), and "On models" one
  // POST /api/generations per garment and model (Product to Model), then polling
  // GET /api/generations/:id.
  const send = () => {
    if (!canSend) return
    if (mode === 'me' && !person) { setPersonErr('Add a photo of yourself first.'); setFlash((f) => f + 1); return }
    const prompt = text.trim()
    const userMsg = { id: uid(), role: 'user', mode, text: prompt, garments: attached, count, scene }
    const botId = uid()
    let items
    if (mode === 'models') {
      // every garment gets `count` different models; one sample outfit per garment so the set reads as "same piece, different people"
      items = attached.flatMap((g, gi) => {
        const look = SAMPLE_LOOKS[lookNo.current++ % SAMPLE_LOOKS.length]
        return Array.from({ length: count }, (_, k) => ({ id: uid(), garment: g.src, look, model: k, modelLook: sampleModels[modelNo.current++ % sampleModels.length], status: 'PENDING', pct: 2, delay: (gi * count + k) * 450 }))
      })
    } else {
      items = attached.map((g, i) => ({ id: uid(), garment: g.src, look: SAMPLE_LOOKS[lookNo.current++ % SAMPLE_LOOKS.length], status: 'PENDING', pct: 2, delay: i * 700 }))
    }
    setThread((t) => [...t, userMsg, { id: botId, role: 'ai', mode, prompt, count, scene, items }])
    setAttached([]); setText('')

    items.forEach((it) => {
      const start = setTimeout(() => {
        let p = 2
        const iv = setInterval(() => {
          p += p < 20 ? 3.2 : p < 80 ? 2.4 : 1
          if (p >= 100) {
            clearInterval(iv)
            const result = mode === 'models' ? svgUrl(figure(it.look, SCENE_BG[scene], it.modelLook)) : svgUrl(figure(it.look))
            patch(botId, it.id, { status: 'COMPLETED', pct: 100, result })
            const name = prompt ? prompt.slice(0, 40) : mode === 'models' ? `Model ${it.model + 1}` : 'Untitled look'
            setHistory((h) => [{ id: uid(), ts: Date.now(), kind: mode === 'models' ? 'models' : 'tryon', name, prompt, status: 'COMPLETED', sample: true, person: mode === 'models' ? null : person.thumb, garment: it.garment, result }, ...h])
            return
          }
          patch(botId, it.id, { status: p > 10 ? 'PROCESSING' : 'PENDING', pct: p })
        }, 110)
        timers.current.push(iv)
      }, it.delay)
      timers.current.push(start)
    })
  }

  const reuse = (src) => {
    setAttached((a) => (a.length >= max || a.some((x) => x.src === src)) ? a : [...a, { id: uid(), src }])
    setTimeout(() => taRef.current?.focus(), 50)
  }

  const sceneName = (v) => SCENES.find((s) => s[0] === v)?.[1].toLowerCase()
  const readyLine = (m) => {
    if (m.mode === 'models') {
      const garmentsN = m.items.length / m.count
      return `${m.items.length} ${m.items.length === 1 ? 'image' : 'images'} ready: ${garmentsN === 1 ? 'your garment' : `${garmentsN} garments`} on ${m.count} ${m.count === 1 ? 'model' : 'models'}, ${sceneName(m.scene)} setting${m.prompt ? `, “${m.prompt}”` : ''}.`
    }
    return `${m.items.length === 1 ? 'Your look is' : `All ${m.items.length} looks are`} ready${m.prompt ? `, styled: “${m.prompt}”` : ''}.`
  }

  return (
    <AppShell wide>
      <div className="grid lg:h-[100svh] lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="grid content-start gap-6 border-b border-line px-[max(4vw,16px)] py-6 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-6 lg:py-10" data-lenis-prevent>
          <ModeSwitch mode={mode} setMode={setMode} />
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'models'
              ? <motion.div key="models" exit={{ opacity: 0 }}><ModelsPanel count={count} setCount={setCount} scene={scene} setScene={setScene} /></motion.div>
              : <motion.div key="me" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><PersonPanel person={person} setPerson={setPerson} error={personErr} setError={setPersonErr} flash={flash} key={flash ? `f${flash}` : 'p'} /></motion.div>}
          </AnimatePresence>
        </aside>

        <section className="flex min-h-[70svh] flex-col lg:min-h-0">
          <div className="flex-1 overflow-y-auto px-[max(4vw,16px)] lg:px-10" data-lenis-prevent>
            <div className="mx-auto flex min-h-full max-w-[760px] flex-col py-8 lg:py-10">
              {thread.length === 0 ? (
                <motion.div key={mode} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="my-auto grid justify-items-center gap-6 py-10 text-center">
                  <h1 className="text-[clamp(40px,5vw,60px)]">{mode === 'models' ? 'Who should wear it?' : 'What are we trying on?'}</h1>
                  <p className="max-w-[30em] text-mute">
                    {mode === 'models'
                      ? <>Attach a garment with <b className="font-medium text-cream">+</b> and we'll show it on {count} different {count === 1 ? 'model' : 'models'}. Describe the models or pose if you like.</>
                      : <>Add your photo, attach one or more garments with <b className="font-medium text-cream">+</b>, and tell us how to style them. Each garment becomes its own look.</>}
                  </p>
                  <div className="flex max-w-[560px] flex-wrap justify-center gap-2">
                    {SUGGESTIONS[mode].map((s) => (
                      <button key={s} onClick={() => { setText(s); taRef.current?.focus() }} className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm text-mute transition-colors hover:border-cream hover:text-cream">{s}</button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <div className="grid gap-8">
                  {thread.map((m) => m.role === 'user' ? (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid justify-items-end gap-2">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {m.garments.map((g) => <img key={g.id} src={g.src} alt="Garment" className="h-16 w-[52px] rounded-lg border border-line object-cover" />)}
                      </div>
                      {m.mode === 'models' && <span className="text-xs text-mute">On {m.count} {m.count === 1 ? 'model' : 'models'} · {sceneName(m.scene)}</span>}
                      {m.text && <p className="max-w-[80%] rounded-[20px] rounded-br-md bg-smoke px-4 py-2.5">{m.text}</p>}
                    </motion.div>
                  ) : (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="grid gap-3">
                      <div className="flex items-center gap-2.5 text-sm">
                        <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-ember font-serif text-base text-night">T</span>
                        <span className="text-mute">
                          {m.items.every((i) => i.status === 'COMPLETED')
                            ? readyLine(m)
                            : m.mode === 'models'
                              ? `Dressing ${m.items.length} ${m.items.length === 1 ? 'model' : 'models'}…`
                              : `Creating ${m.items.length} ${m.items.length === 1 ? 'look' : 'looks'}…`}
                        </span>
                      </div>
                      <div className={`grid gap-3 ${m.mode === 'models' && m.count === 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3'}`}>
                        {m.items.map((it) => <LookCard key={it.id} item={it} onRestyle={() => reuse(it.garment)} />)}
                      </div>
                      {m.items.every((i) => i.status === 'COMPLETED') && <Link to="/dashboard" className="text-sm text-mute hover:text-cream">Saved to your history →</Link>}
                    </motion.div>
                  ))}
                  <div ref={endRef} />
                </div>
              )}
            </div>
          </div>
          <div className="sticky bottom-0 bg-gradient-to-t from-night via-night to-night/0 px-[max(4vw,16px)] pb-5 pt-3 lg:px-10">
            <div className="mx-auto max-w-[760px]">
              <Composer mode={mode} max={max} attached={attached} setAttached={setAttached} text={text} setText={setText} onSend={send} canSend={canSend} hint={hint} taRef={taRef} />
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  )
}
