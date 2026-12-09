import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import AppShell from '../components/AppShell'
import { figure, garments as sampleGarments, models as sampleModels, svgUrl } from '../lib/figure'
import { set } from '../lib/samples'
import { HISTORY_KEY, sampleHistory, useStoredList, checkImage, thumb, download, MAX_MB } from '../lib/store'

// Everything happens in the chat box: attach your photo and/or garments with +, then describe it.
//  - with your photo:              you wearing each garment (FASHN Try-On Max, free-text `prompt`)
//  - without a photo, or "on 3 models" in the text: AI models wearing each garment
//                                  (FASHN Product to Model, garment + `prompt` for model and setting)
// No garment category, model count or setting is ever asked for in a form; they're read from the text.

const MAX_GARMENTS = 6
const DEFAULT_MODELS = 3
const SCENE_BG = { studio: '#ece6dc', street: '#dfe3e6', editorial: '#e3d9cc' }
const SUGGESTIONS = {
  me: ['Tuck in the shirt', 'Roll up the sleeves', 'Wear it open', 'Show it on 3 models', 'Belt it at the waist'],
  models: ['Show it on 3 models', 'On 4 models, street style', 'Editorial, 2 models', 'Mix of ages and sizes', 'Full body, walking pose'],
}
const SAMPLE_LOOKS = [sampleGarments.trench, sampleGarments.blazer, sampleGarments.knit, sampleGarments.slip, sampleGarments.charcoal, sampleGarments.oat]
const uid = () => crypto.randomUUID()

// read "on 3 models", "two models", "street", "editorial" out of the message
const WORDS = { a: 1, an: 1, one: 1, single: 1, two: 2, three: 3, four: 4 }
function readIntent(text, hasPerson) {
  const t = text.toLowerCase()
  const m = t.match(/\b(\d+|a|an|one|single|two|three|four)\s+(?:different\s+|ai\s+|diverse\s+)?models?\b/)
  const asksModels = !!m || /\bmodels?\b/.test(t)
  const mode = asksModels || !hasPerson ? 'models' : 'me'
  const n = m ? (WORDS[m[1]] ?? parseInt(m[1], 10)) : DEFAULT_MODELS
  const count = Math.min(4, Math.max(1, n || DEFAULT_MODELS))
  const scene = /street|outdoor|outside|daylight|city/.test(t) ? 'street' : /editorial|magazine|campaign|dramatic/.test(t) ? 'editorial' : 'studio'
  return { mode, count, scene }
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


/* ---------- the composer: your photo, garments and instructions all in one box ---------- */
function Composer({ person, setPerson, attached, setAttached, text, setText, onSend, canSend, hint, taRef }) {
  const garmentRef = useRef(null)
  const personRef = useRef(null)
  const menuRef = useRef(null)
  const [err, setErr] = useState('')
  const [over, setOver] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    if (!menu) return
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !menuRef.current?.contains(e.target)) setMenu(false) }
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', close)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close) }
  }, [menu])

  const addPerson = async (file) => {
    if (!file) return
    try {
      const { url, img } = await checkImage(file)
      URL.revokeObjectURL(url)
      setPerson({ src: thumb(img, 480) }); setErr('')
    } catch (m) { setErr(m) }
  }

  const addFiles = async (files) => {
    const list = [...(files || [])]
    if (!list.length) return
    const room = MAX_GARMENTS - attached.length
    if (room <= 0) return setErr(`You can add up to ${MAX_GARMENTS} garments at a time.`)
    const out = []; let problem = ''
    for (const f of list.slice(0, room)) {
      try { const { url, img } = await checkImage(f); out.push({ id: uid(), src: thumb(img, 480) }); URL.revokeObjectURL(url) }
      catch (m) { problem = `${f.name}: ${m}` }
    }
    if (list.length > room) problem = `Only ${MAX_GARMENTS} garments fit in one message. The rest were left out.`
    setErr(problem)
    if (out.length) setAttached((a) => [...a, ...out])
  }

  // grow with the text, up to about 8 lines
  useEffect(() => {
    const t = taRef.current; if (!t) return
    t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 200) + 'px'
  }, [text, taRef])

  const has = person || attached.length
  const placeholder = !has ? 'Add your photo or a garment with +, then describe it…'
    : attached.length ? (person ? 'How should it be styled? (optional)' : 'Describe the models or setting (optional)') : 'Now add a garment with +'

  return (
    <div className="grid gap-2">
      <div onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files) }}
        className={`rounded-[26px] border bg-coal p-2.5 shadow-[0_20px_60px_-30px_rgba(60,45,30,.2)] transition-colors focus-within:border-[#b9ae9e] ${over ? 'border-ember bg-ember/5' : 'border-line'}`}>
        <AnimatePresence initial={false}>
          {has && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex flex-wrap items-end gap-2 px-1.5 pb-2 pt-1.5">
                <AnimatePresence>
                  {person && (
                    <motion.div layout key="person" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="relative">
                      <img src={person.src} alt="Your photo" className="h-[72px] w-[56px] rounded-xl border-2 border-cream object-cover" />
                      <span className="absolute inset-x-0 bottom-1 mx-auto w-fit rounded-full bg-cream px-1.5 text-[10px] font-medium text-night">You</span>
                      <button onClick={() => setPerson(null)} aria-label="Remove your photo"
                        className="absolute -right-1.5 -top-1.5 grid h-6 w-6 cursor-pointer place-items-center rounded-full border border-line bg-night text-xs text-cream hover:bg-smoke">×</button>
                    </motion.div>
                  )}
                  {person && attached.length > 0 && <motion.span layout key="plus" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="self-center px-0.5 text-mute" aria-hidden="true">+</motion.span>}
                  {attached.map((g) => (
                    <motion.div layout key={g.id} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="relative">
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
          placeholder={placeholder} aria-label="Describe what you want"
          className="block max-h-[200px] w-full resize-none bg-transparent px-3 py-2.5 text-[16px] leading-6 text-cream outline-none placeholder:text-mute" />
        <div className="flex items-center gap-2 px-1">
          <div ref={menuRef} className="relative">
            <button onClick={() => setMenu((v) => !v)} aria-label="Add photos" aria-haspopup="menu" aria-expanded={menu} title="Add photos"
              className={`grid h-10 w-10 cursor-pointer place-items-center rounded-full border text-cream transition-colors hover:border-cream hover:bg-cream/5 ${menu ? 'border-cream bg-cream/5' : 'border-line'}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={`transition-transform ${menu ? 'rotate-45' : ''}`}><path d="M12 5v14M5 12h14" /></svg>
            </button>
            <AnimatePresence>
              {menu && (
                <motion.div role="menu" initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.16 }}
                  className="absolute bottom-12 left-0 z-20 grid w-[250px] origin-bottom-left gap-1 rounded-2xl border border-line bg-coal p-1.5 shadow-[0_20px_50px_-20px_rgba(60,45,30,.35)]">
                  {[
                    ['Your photo', person ? 'Replace your photo' : 'To try clothes on yourself', () => personRef.current.click()],
                    ['Garments', `Up to ${MAX_GARMENTS} at a time`, () => garmentRef.current.click()],
                  ].map(([t, s, fn]) => (
                    <button key={t} role="menuitem" onClick={() => { setMenu(false); fn() }} className="grid cursor-pointer rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-cream/[.05]">
                      <span className="text-sm font-medium">{t}</span><span className="text-xs text-mute">{s}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span className="truncate text-xs text-mute">{attached.length ? `${attached.length} of ${MAX_GARMENTS} garments` : `JPG, PNG or WebP up to ${MAX_MB} MB`}</span>
          <motion.button onClick={onSend} disabled={!canSend} aria-label="Generate" whileTap={{ scale: 0.92 }}
            className="ml-auto grid h-10 w-10 flex-none cursor-pointer place-items-center rounded-full bg-cream text-night transition-colors hover:bg-ember-soft hover:text-night disabled:cursor-not-allowed disabled:bg-smoke disabled:text-mute">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
          </motion.button>
        </div>
        <input ref={personRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload your photo" onChange={(e) => { addPerson(e.target.files?.[0]); e.target.value = '' }} />
        <input ref={garmentRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload garments" onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
      </div>
      <AnimatePresence>{(err || hint) && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={err ? 'err px-3' : 'px-3 text-xs text-mute'} role={err ? 'alert' : undefined}>{err || hint}</motion.p>}</AnimatePresence>
    </div>
  )
}

export default function TryOn() {
  const [params] = useSearchParams()
  const modelsLink = params.get('mode') === 'models'

  const [, setHistory] = useStoredList(HISTORY_KEY, sampleHistory())
  const [person, setPerson] = useState(null) // stays attached between messages
  const [attached, setAttached] = useState([])
  const [text, setText] = useState(modelsLink ? `Show it on ${DEFAULT_MODELS} models` : '')
  const [thread, setThread] = useState([])
  const timers = useRef([])
  const endRef = useRef(null)
  const taRef = useRef(null)
  const lookNo = useRef(0)
  const modelNo = useRef(0)

  useEffect(() => () => timers.current.forEach(clearInterval), [])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [thread.length])

  const canSend = attached.length > 0
  const intent = readIntent(text, !!person)
  const hint = !attached.length ? ''
    : intent.mode === 'models'
      ? `We'll show ${attached.length === 1 ? 'it' : 'each garment'} on ${intent.count} AI ${intent.count === 1 ? 'model' : 'models'}${intent.scene === 'studio' ? '' : `, ${intent.scene} setting`}.${person ? '' : ' Add your photo with + to try it on yourself.'}`
      : `We'll put ${attached.length === 1 ? 'it' : 'each garment'} on you. Type “on 3 models” to see it on AI models instead.`

  const patch = (msgId, itemId, p) => setThread((t) => t.map((m) => m.id !== msgId ? m : { ...m, items: m.items.map((it) => it.id === itemId ? { ...it, ...p } : it) }))

  // PREVIEW: each image walks through the states the backend will report
  // (PENDING → PROCESSING → COMPLETED). In Milestone 4 a try-on becomes one
  // POST /api/generations per garment (Try-On Max), and a model shoot one per
  // garment and model (Product to Model), then polling GET /api/generations/:id.
  const send = () => {
    if (!canSend) return
    const prompt = text.trim()
    const { mode, count, scene } = readIntent(prompt, !!person)
    const userMsg = { id: uid(), role: 'user', person: mode === 'me' ? person : null, text: prompt, garments: attached }
    const botId = uid()
    let items
    if (mode === 'models') {
      // each garment on `count` different models; one sample outfit per garment so the set reads as "same piece, different people"
      items = attached.flatMap((g, gi) => {
        const look = SAMPLE_LOOKS[lookNo.current++ % SAMPLE_LOOKS.length]
        return Array.from({ length: count }, (_, k) => ({ id: uid(), garment: g.src, look, model: k, modelLook: sampleModels[modelNo.current++ % sampleModels.length], status: 'PENDING', pct: 2, delay: (gi * count + k) * 450 }))
      })
    } else {
      items = attached.map((g, i) => ({ id: uid(), garment: g.src, look: SAMPLE_LOOKS[lookNo.current++ % SAMPLE_LOOKS.length], status: 'PENDING', pct: 2, delay: i * 700 }))
    }
    setThread((t) => [...t, userMsg, { id: botId, role: 'ai', mode, prompt, count, scene, items }])
    setAttached([]); setText('')
    const personThumb = person?.src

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
            setHistory((h) => [{ id: uid(), ts: Date.now(), kind: mode === 'models' ? 'models' : 'tryon', name, prompt, status: 'COMPLETED', sample: true, person: mode === 'models' ? null : personThumb, garment: it.garment, result }, ...h])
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
    setAttached((a) => (a.length >= MAX_GARMENTS || a.some((x) => x.src === src)) ? a : [...a, { id: uid(), src }])
    setTimeout(() => taRef.current?.focus(), 50)
  }

  const readyLine = (m) => {
    if (m.mode === 'models') {
      const garmentsN = m.items.length / m.count
      return `${m.items.length} ${m.items.length === 1 ? 'image' : 'images'} ready: ${garmentsN === 1 ? 'your garment' : `${garmentsN} garments`} on ${m.count} AI ${m.count === 1 ? 'model' : 'models'}${m.scene === 'studio' ? '' : `, ${m.scene} setting`}.`
    }
    return `${m.items.length === 1 ? 'Your look is' : `All ${m.items.length} looks are`} ready${m.prompt ? `, styled: “${m.prompt}”` : ''}.`
  }

  return (
    <AppShell wide>
      <section className="flex min-h-[calc(100svh-64px)] flex-col lg:h-[100svh] lg:min-h-0">
        <div className="flex-1 overflow-y-auto px-[max(4vw,16px)] lg:px-10" data-lenis-prevent>
          <div className="mx-auto flex min-h-full max-w-[760px] flex-col py-8 lg:py-10">
            {thread.length === 0 ? (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="my-auto grid justify-items-center gap-6 py-10 text-center">
                <h1 className="text-[clamp(40px,5vw,60px)]">What are we trying on?</h1>
                <p className="max-w-[32em] text-mute">
                  Tap <b className="font-medium text-cream">+</b> to add your photo and the garments, then say how to style them.
                  No photo of you? Just add the garment and we'll show it on AI models.
                </p>
                {/* the two ways, at a glance */}
                <div className="grid w-full max-w-[520px] gap-3 sm:grid-cols-2" aria-hidden="true">
                  {[['On you', 'Your photo + garment', [set.shirt.before, set.shirt.after]], ['On AI models', 'Garment + “on 3 models”', [sampleModels[1], sampleModels[2], sampleModels[3]]]].map(([t, s, ms]) => (
                    <div key={t} className="flex items-center gap-3 rounded-2xl border border-line bg-coal p-3 text-left">
                      <div className="flex -space-x-3">
                        {ms.map((m, i) => <img key={i} src={typeof m === 'string' ? m : svgUrl(figure(sampleGarments.slip, '#ece6dc', m))} alt="" className="h-14 w-10 rounded-lg border-2 border-coal object-cover" />)}
                      </div>
                      <span className="grid"><span className="text-sm font-medium">{t}</span><span className="text-xs text-mute">{s}</span></span>
                    </div>
                  ))}
                </div>
                <div className="flex max-w-[560px] flex-wrap justify-center gap-2">
                  {SUGGESTIONS[modelsLink ? 'models' : 'me'].map((s) => (
                    <button key={s} onClick={() => { setText(s); taRef.current?.focus() }} className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm text-mute transition-colors hover:border-cream hover:text-cream">{s}</button>
                  ))}
                </div>
                <p className="text-xs text-mute">Preview mode: results are sample illustrations until the AI engine is connected.</p>
              </motion.div>
            ) : (
              <div className="grid gap-8">
                {thread.map((m) => m.role === 'user' ? (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid justify-items-end gap-2">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {m.person && <><img src={m.person.src} alt="Your photo" className="h-16 w-[48px] rounded-lg border-2 border-cream object-cover" /><span className="px-0.5 text-mute" aria-hidden="true">+</span></>}
                      {m.garments.map((g) => <img key={g.id} src={g.src} alt="Garment" className="h-16 w-[52px] rounded-lg border border-line object-cover" />)}
                    </div>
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
            <Composer person={person} setPerson={setPerson} attached={attached} setAttached={setAttached} text={text} setText={setText} onSend={send} canSend={canSend} hint={hint} taRef={taRef} />
          </div>
        </div>
      </section>
    </AppShell>
  )
}
