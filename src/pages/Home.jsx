import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, animate, useInView, useScroll, useTransform, useSpring, useMotionValue, AnimatePresence, useReducedMotion } from 'motion/react'
import Mirror from '../components/Mirror'
import { Footer } from '../components/Nav'
import { Art, Magnetic, Reveal, SplitWords, Spot } from '../components/ui'
import { figure, flatlay, garments, models } from '../lib/figure'
import { scrollToId } from '../lib/smooth'
import AuroraBackground from '../components/AuroraBackground'

const BG = '#e9e4dc'

/* ---------- hero ---------- */
function Hero() {
  return (
    <section className="grain relative isolate flex min-h-[100svh] items-center overflow-hidden px-[max(5vw,16px)] pb-16 pt-28">
      <AuroraBackground />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night/50 via-night/10 to-transparent lg:bg-gradient-to-r lg:from-night/60 lg:via-night/20" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-night" />

      <div className="relative mx-auto grid w-full max-w-[1240px] items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="grid gap-7">
          <SplitWords text="Your style. Reimagined with AI." className="text-[clamp(52px,7.4vw,112px)] leading-[0.95]" delay={0.25} />
          <Reveal delay={0.7}><p className="max-w-[34em] text-[17px] text-mute sm:text-lg">Experience your favourite outfits before you wear them. Upload your photo and an outfit, or just the outfit and see it on AI models.</p></Reveal>
          <Reveal delay={0.85}>
            <div className="flex flex-wrap gap-3">
              <Magnetic><Link to="/signup" className="btn btn-solid">Try it now</Link></Magnetic>
              <Magnetic><button className="btn btn-ghost" onClick={() => scrollToId('how')}>Explore how it works</button></Magnetic>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-5 text-sm text-mute">
              <span><b className="font-medium text-cream">Your face</b> and body kept</span>
              <span><b className="font-medium text-cream">Seconds</b> per look</span>
              <span><b className="font-medium text-cream">Private</b> by default</span>
            </div>
          </Reveal>
        </div>

        <motion.div className="relative mx-auto w-full max-w-[460px]" initial={{ opacity: 0, scale: 0.92, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}>
          <Mirror before={figure(null, BG)} after={figure(garments.trench, BG)} />
          <motion.div className="glass absolute -left-2 top-6 grid w-24 gap-2 rounded-2xl p-2 text-[13px] sm:-left-10 sm:top-8 sm:w-32 sm:p-2.5" aria-hidden="true"
            animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
            <Art svg={flatlay(garments.trench)} className="aspect-square overflow-hidden rounded-xl" />
            <span className="text-mute">Camel trench</span>
          </motion.div>
          <motion.div className="absolute -right-3 top-[44%] grid gap-0.5 rounded-2xl border border-line bg-coal px-4 py-3 text-[13px] text-cream shadow-2xl sm:-right-8" aria-hidden="true"
            animate={{ y: [0, 8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
            <b className="font-semibold text-ember">Identity kept</b>Face, pose and build unchanged
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------- marquee ---------- */
function Strip() {
  const items = ['Trench coats', 'Tailoring', 'Knitwear', 'Slip dresses', 'Denim', 'Outerwear', 'Shirts', 'Evening wear']
  const row = [...items, ...items]
  return (
    <div className="overflow-hidden border-y border-line py-5" aria-hidden="true">
      <div className="marquee gap-10 pr-10 font-serif text-[clamp(30px,3vw,40px)] text-cream">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">{t}<span className="h-1.5 w-1.5 rounded-full bg-ember" /></span>
        ))}
      </div>
    </div>
  )
}

/* ---------- how it works: sticky title, steps draw a progress line ---------- */
const steps = [
  ['Upload your photo', 'A clear, front-facing photo works best. Full body or from the knees up.', 'JPG, PNG or WebP, up to 10 MB', figure(null, BG)],
  ['Add a garment', 'Drop in a product photo, a flat lay or a shot of someone wearing it.', 'Tops, bottoms, dresses and outerwear', flatlay(garments.black, BG)],
  ['Generate your look', 'Our model fits the garment to your pose and build, then you download it.', 'Ready in under 20 seconds', figure(garments.black, BG)],
]
function How() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const h = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  return (
    <section id="how" className="px-[max(5vw,16px)] py-[clamp(72px,10vw,140px)]">
      <div ref={ref} className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal><h2 className="text-[clamp(38px,5vw,64px)]">Three steps. One new look.</h2></Reveal>
          <Reveal delay={0.1}><p className="mt-5 max-w-[30em] text-mute">No studio, no fitting room. Any clear photo of you and any photo of a garment, from a shop page, a flat lay or a model shot.</p></Reveal>
        </div>
        <div className="relative grid gap-6 pl-8">
          <div className="absolute bottom-0 left-0 top-0 w-px bg-line"><motion.div className="w-px bg-ember" style={{ height: h }} /></div>
          {steps.map(([t, d, s, pic], i) => (
            <Reveal key={t} delay={i * 0.05}>
              <Spot className="grid gap-5 rounded-[28px] border border-line bg-coal p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center">
                <Art svg={pic} className="aspect-[4/5] overflow-hidden rounded-2xl sm:aspect-[3/4]" />
                <div className="grid gap-2">
                  <h3 className="text-3xl">{t}</h3>
                  <p className="text-mute">{d}</p>
                  <small className="text-sm font-medium text-ember">{s}</small>
                </div>
              </Spot>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- results: pinned horizontal scroll ---------- */
const looks = [
  ['Belted trench', 'Outerwear', garments.trench],
  ['Oversized blazer', 'Tailoring', garments.blazer],
  ['Rib-knit cardigan', 'Knitwear', garments.knit],
  ['Rust slip dress', 'Dresses', garments.slip],
  ['Charcoal overcoat', 'Outerwear', garments.charcoal],
  ['Oat cardigan', 'Knitwear', garments.oat],
  ['Black blazer', 'Tailoring', garments.black],
  ['Column dress', 'Dresses', garments.column],
]
// left edge that lines the track up with the 1240px content column
const EDGE = 'max(5vw, 16px, calc((100vw - 1240px) / 2 + 5vw))'

function LookCard({ l }) {
  return (
    <div className="grid w-[min(78vw,500px)] flex-none gap-4">
      <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-[24px]">
        <Art svg={figure(null, '#d9d3c9')} className="aspect-[3/4]" />
        <Art svg={figure(l[2], '#d9d3c9')} className="aspect-[3/4]" />
      </div>
      <div className="flex justify-between border-t border-line pt-3 text-sm text-mute"><b className="font-medium text-cream">{l[0]}</b><span>{l[1]}</span></div>
    </div>
  )
}
function Results() {
  const wrap = useRef(null), track = useRef(null)
  const [dist, setDist] = useState(0)
  const reduce = useReducedMotion()
  useLayoutEffect(() => {
    const m = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth))
    m(); window.addEventListener('resize', m)
    return () => window.removeEventListener('resize', m)
  }, [])
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] })
  // hold still for the first and last 8% so the section settles before and after it slides
  const raw = useTransform(scrollYProgress, [0.08, 0.92], [0, -dist], { clamp: true })
  const x = useSpring(raw, { stiffness: 140, damping: 30, mass: 0.4 })
  const bar = useTransform(scrollYProgress, [0.08, 0.92], ['0%', '100%'], { clamp: true })
  // only pin when there's a real distance to travel; otherwise a normal swipeable row
  const pinned = !reduce && dist > 240
  // give the slide 1.4 px of page scroll per px of sideways travel, so it never feels like a nudge
  const runway = Math.round(dist * 1.4)

  const head = (
    <div className="mx-auto mb-10 grid max-w-[1240px] gap-5 px-[max(5vw,16px)] md:grid-cols-2 md:items-end">
      <h2 className="text-[clamp(38px,5vw,64px)]">Same person. Different wardrobe.</h2>
      <p className="max-w-[32em] text-mute">Each pair starts from one photo of the wearer. Coats, tailoring, knitwear and dresses, worn the way they would actually fall.</p>
    </div>
  )
  return (
    <section id="results" ref={wrap} className="relative bg-coal" style={{ height: pinned ? `calc(100vh + ${runway}px)` : 'auto' }}>
      <div className={pinned ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden' : 'py-24'}>
        {head}
        <motion.div ref={track} style={{ ...(pinned ? { x } : {}), paddingLeft: EDGE, paddingRight: EDGE }}
          className={`flex gap-6 will-change-transform ${pinned ? 'w-max' : 'overflow-x-auto snap-x snap-mandatory'}`}>
          {looks.map((l) => <div key={l[0]} className="flex-none snap-start"><LookCard l={l} /></div>)}
        </motion.div>
        <div className="mx-auto mt-8 flex w-full max-w-[1240px] items-center gap-6 px-[max(5vw,16px)]">
          {pinned && (
            <div className="h-px flex-1 bg-line" aria-hidden="true"><motion.div className="h-px bg-ember" style={{ width: bar }} /></div>
          )}
          <p className="text-[13px] text-mute">Illustrations stand in for real results until the try-on engine is connected.</p>
        </div>
      </div>
    </section>
  )
}

/* ---------- one garment, many models: pick a garment, four models wear it ---------- */
const showcase = [
  ['Rust slip dress', garments.slip, flatlay(garments.slip, '#ffffff')],
  ['Camel trench', garments.trench, flatlay(garments.trench, '#ffffff')],
  ['Sage knit', garments.knit, flatlay(garments.knit, '#ffffff')],
]
const showcaseBgs = ['#ece6dc', '#dfe3e6', '#e3d9cc', '#e9e1d6']
function ModelsShowcase() {
  const [pick, setPick] = useState(0)
  const [name, g, flat] = showcase[pick]
  return (
    <section id="models" className="px-[max(5vw,16px)] py-[clamp(72px,10vw,140px)]">
      <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-center">
        <div className="grid content-start gap-6">
          <Reveal><span className="text-sm font-medium uppercase tracking-[0.14em] text-mute">New · No photo needed</span></Reveal>
          <Reveal delay={0.05}><h2 className="text-[clamp(38px,5vw,64px)]">One garment. Many models.</h2></Reveal>
          <Reveal delay={0.1}><p className="max-w-[30em] text-mute">Upload just the garment and we'll show it on up to four AI models, each with a different look. Just say it in the message: “on 3 models, street style”. Great for shop listings, and for seeing how a piece suits different people.</p></Reveal>
          <Reveal delay={0.15}>
            <div className="grid gap-2">
              <span className="text-sm text-mute" id="showcase-label">Try a garment</span>
              <div role="radiogroup" aria-labelledby="showcase-label" className="flex flex-wrap gap-2">
                {showcase.map(([n, , f], i) => (
                  <button key={n} type="button" role="radio" aria-checked={pick === i} onClick={() => setPick(i)}
                    className={`flex cursor-pointer items-center gap-2 rounded-full border py-1 pl-1 pr-4 text-sm transition-colors ${pick === i ? 'border-cream bg-coal' : 'border-line hover:border-[#b9ae9e]'}`}>
                    <Art svg={f} className="h-8 w-8 overflow-hidden rounded-full" />{n}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.2}><Magnetic><Link to="/tryon?mode=models" className="btn btn-solid">Generate models</Link></Magnetic></Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="grid items-center gap-4 sm:grid-cols-[120px_auto_minmax(0,1fr)]" aria-live="polite">
            {/* the garment going in */}
            <div className="mx-auto grid w-[120px] gap-2 text-center">
              <AnimatePresence mode="wait">
                <motion.div key={name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  <Art svg={flat} className="aspect-square overflow-hidden rounded-2xl border border-line" />
                </motion.div>
              </AnimatePresence>
              <span className="text-xs text-mute">Your garment</span>
            </div>
            <svg className="mx-auto h-6 w-6 rotate-90 text-mute sm:rotate-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            {/* four different models wearing it */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {models.slice(0, 4).map((m, i) => (
                <div key={i} className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-smoke">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div key={name} className="absolute inset-0"
                      initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 0 }}
                      transition={{ duration: 0.7, delay: i * 0.08, ease: [0.65, 0, 0.35, 1] }}>
                      <Art svg={figure(g, showcaseBgs[i], m)} className="h-full w-full" />
                    </motion.div>
                  </AnimatePresence>
                  <span className="absolute left-2 top-2 rounded-full bg-night/85 px-2 py-0.5 text-[11px]">Model {i + 1}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-mute sm:text-right">Sample illustrations. Real results are generated from your garment photo.</p>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- features: bento with pointer glow, one small picture per card ---------- */
const tile = 'aspect-[3/4] h-full overflow-hidden rounded-xl'

function IdentityPic() {
  return (
    <div className="flex h-full gap-2 [&>*:nth-child(4)]:hidden sm:[&>*:nth-child(4)]:block">
      {[null, garments.trench, garments.knit, garments.slip].map((g, k) => <Art key={k} svg={figure(g, BG)} className={tile} />)}
    </div>
  )
}
function SourcesPic() {
  const items = [[flatlay(garments.blazer, '#ffffff'), 'Product'], [flatlay(garments.oat, '#e9e1d6'), 'Flat lay'], [figure(garments.slip, BG), 'On model']]
  return (
    <div className="flex h-full gap-2">
      {items.map(([svg, label]) => (
        <div key={label} className="relative h-full">
          <Art svg={svg} className={tile} />
          <span className="absolute inset-x-1 bottom-1 rounded-md bg-night/75 py-0.5 text-center text-[11px] backdrop-blur">{label}</span>
        </div>
      ))}
    </div>
  )
}
function SpeedPic() {
  // a thin timer: the arc fills slowly to 14 of 20 seconds while the number counts up with it
  const r = 40, c = 2 * Math.PI * r, share = 14 / 20
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const p = useMotionValue(reduce ? 1 : 0) // 0 → 1 over the animation
  useEffect(() => {
    if (!inView || reduce) return
    const run = animate(p, 1, { duration: 3.5, ease: [0.33, 0, 0.25, 1] })
    return () => run.stop()
  }, [inView, reduce, p])
  const offset = useTransform(p, (v) => c * (1 - share * v))
  const dotX = useTransform(p, (v) => 50 + Math.sin(share * v * 2 * Math.PI) * r)
  const dotY = useTransform(p, (v) => 50 - Math.cos(share * v * 2 * Math.PI) * r)
  const secs = useTransform(p, (v) => `${Math.round(14 * v)} s`)
  return (
    <div ref={ref} className="flex h-full items-center gap-4">
      <svg viewBox="0 0 100 100" className="h-full" aria-hidden="true">
        <circle cx="50" cy="50" r="34" fill="#f6f3ee" />
        {Array.from({ length: 20 }, (_, i) => {
          const a = (i / 20) * 2 * Math.PI
          return <line key={i} x1={50 + Math.sin(a) * 30} y1={50 - Math.cos(a) * 30} x2={50 + Math.sin(a) * (i % 5 ? 32 : 33.5)} y2={50 - Math.cos(a) * (i % 5 ? 32 : 33.5)} stroke="#cfc6b8" strokeWidth="1" />
        })}
        <circle cx="50" cy="50" r={r} fill="none" stroke="#ece6dc" strokeWidth="2.5" />
        <motion.circle cx="50" cy="50" r={r} fill="none" stroke="#1f1b17" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={c}
          transform="rotate(-90 50 50)" style={{ strokeDashoffset: offset }} />
        <motion.circle r="4" cx={dotX} cy={dotY} fill="#1f1b17" stroke="#ffffff" strokeWidth="2" />
      </svg>
      <div className="grid gap-1">
        <motion.span className="font-serif text-5xl leading-none tabular-nums">{secs}</motion.span>
        <span className="text-sm text-mute">a typical look</span>
      </div>
    </div>
  )
}
function PrivatePic() {
  return (
    <div className="flex h-full items-center gap-3">
      <div className="relative h-full">
        <Art svg={figure(garments.trench, BG)} className={`${tile} blur-[6px]`} />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-night">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          </span>
        </span>
      </div>
      <span className="rounded-full border border-line px-3 py-1.5 text-sm text-mute">Only visible to you</span>
    </div>
  )
}
function HistoryPic() {
  return (
    <div className="relative h-full">
      {[garments.charcoal, garments.knit, garments.trench].map((g, k) => (
        <div key={k} className="absolute top-0 h-full" style={{ left: k * 34, transform: `rotate(${(k - 1) * 6}deg)`, zIndex: k }}>
          <Art svg={figure(g, BG)} className={`${tile} shadow-[0_10px_30px_-10px_rgba(60,45,30,.28)]`} />
        </div>
      ))}
    </div>
  )
}

const feats = [
  ['Identity preserved', 'Your face, skin tone, hair and body shape stay yours. Only the clothes change.', 'lg:col-span-2', IdentityPic],
  ['Any garment photo', 'Shop listings, flat lays or on-model shots. The garment type is detected for you.', '', SourcesPic],
  ['Fast results', 'Most looks are ready in under 20 seconds, with live progress while you wait.', '', SpeedPic],
  ['Private by default', 'Your photos are visible only to you. Delete any upload or result in one click.', '', PrivatePic],
  ['History that remembers', 'Every generation is saved to your dashboard. Download any look in full resolution.', '', HistoryPic],
]
function Features() {
  return (
    <section id="features" className="px-[max(5vw,16px)] py-[clamp(72px,10vw,140px)]">
      <div className="mx-auto max-w-[1240px]">
        <Reveal><h2 className="mb-12 max-w-[14em] text-[clamp(38px,5vw,64px)]">Made for the way you shop.</h2></Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {feats.map(([t, d, span, Pic], i) => (
            <Reveal key={t} delay={i * 0.06} className={span}>
              <Spot className="grid h-full content-start gap-6 rounded-[28px] border border-line bg-coal p-7 transition-colors hover:border-[#b9ae9e]">
                <div className="h-[112px] sm:h-[128px]" aria-hidden="true"><Pic /></div>
                <div className="grid gap-2">
                  <h3 className="text-[28px]">{t}</h3>
                  <p className="max-w-[36em] text-mute">{d}</p>
                </div>
              </Spot>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- use cases ---------- */
function Uses() {
  const card = (title, items, cta, to, light) => (
    <Reveal className="h-full">
      <div className={`grid h-full content-start gap-6 rounded-[32px] p-[clamp(28px,4vw,48px)] ${light ? 'bg-paper text-night' : 'bg-smoke text-cream'}`}>
        <h3 className="text-[clamp(32px,3.6vw,44px)]">{title}</h3>
        <ul className="grid gap-0">
          {items.map((t) => <li key={t} className="flex gap-3 border-t border-current/15 py-3"><span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-current" />{t}</li>)}
        </ul>
        <Magnetic><Link to={to} className={`btn ${light ? 'bg-night text-cream border-night hover:bg-smoke hover:border-smoke' : 'border-cream hover:bg-cream hover:text-night'}`}>{cta}</Link></Magnetic>
      </div>
    </Reveal>
  )
  return (
    <section id="business" className="px-[max(5vw,16px)] pb-[clamp(72px,10vw,140px)]">
      <div className="mx-auto max-w-[1240px]">
        <Reveal><h2 className="mb-12 max-w-[16em] text-[clamp(38px,5vw,64px)]">For people who dress, and brands that dress them.</h2></Reveal>
        <div className="grid gap-4 md:grid-cols-2">
          {card('For you', ['See a jacket on you before you check out', 'Keep every look in a private history', 'Download full-resolution images', 'Delete any photo, any time'], 'Start trying on', '/signup', true)}
          {card('For brands', ['Show any product on up to four AI models', 'Organise results by product', 'Skip a reshoot for every colourway', 'One dashboard for your generations'], 'Open a business account', '/signup?type=business', false)}
        </div>
      </div>
    </section>
  )
}

/* ---------- gallery: a fanned deck that opens with the scroll ---------- */
const deck = [garments.charcoal, garments.slip, garments.oat, garments.trench, garments.column]
const deckNames = ['Charcoal overcoat', 'Rust slip dress', 'Oat cardigan', 'Camel trench', 'Black column dress']
const deckBgs = ['#e3ddd3', '#e9e1d6', '#dfe3e6', '#dcd6cc', '#e6e1d8']

// one card: its spread follows the scroll exactly, so it can never fall behind
function DeckCard({ g, i, o, open }) {
  const x = useTransform(open, (v) => `calc(-50% + ${o * 72 * v}%)`)
  const rotate = useTransform(open, (v) => o * 7 * v)
  const y = useTransform(open, (v) => Math.abs(o) * 16 * v)
  return (
    <motion.figure className="absolute left-1/2 top-6 m-0 w-[clamp(150px,22vw,230px)] origin-bottom hover:!z-10"
      style={{ x, rotate, y, zIndex: 5 - Math.abs(o) }}>
      {/* inner layer: the hover lift, with its own quick timing both ways */}
      <motion.div className="relative origin-bottom" whileHover={{ y: -24, rotate: -o * 7 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
        <Art svg={figure(g, deckBgs[i])} className="aspect-[3/4] overflow-hidden rounded-[20px] shadow-[0_30px_60px_-20px_rgba(60,45,30,.25)]" />
        <figcaption className="absolute inset-x-2 bottom-2 truncate rounded-xl bg-night/85 px-2 py-1 text-center text-xs text-cream">{deckNames[i]}</figcaption>
      </motion.div>
    </motion.figure>
  )
}

function Gallery() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  // 0 as the deck's top comes on screen, 1 once its top reaches just above the middle (same on every screen height)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'start 55%'] })
  const eased = useTransform(scrollYProgress, [0, 1], [0, 1], { clamp: true })
  const fullyOpen = useMotionValue(1) // reduced motion: show the fan already open
  const open = reduce ? fullyOpen : eased
  return (
    <section id="gallery" className="overflow-hidden px-[max(5vw,16px)] pb-[clamp(72px,10vw,140px)]">
      <div className="mx-auto max-w-[1240px]">
        <Reveal><h2 className="mb-6 text-center text-[clamp(38px,5vw,64px)]">From the fitting room.</h2></Reveal>
        <div ref={ref} className="relative mx-auto h-[clamp(300px,42vw,460px)] max-w-[900px]">
          {deck.map((g, i) => <DeckCard key={i} g={g} i={i} o={i - (deck.length - 1) / 2} open={open} />)}
        </div>
      </div>
    </section>
  )
}

/* ---------- FAQ ---------- */
const qs = [
  ['How accurate is the result?', 'The model keeps your face, pose and build and redraws only the garment. Results are best with a clear, well-lit photo where your body is not hidden by bags, crossed arms or other people.'],
  ['What kind of photos should I upload?', 'One person, facing the camera, from the knees up or full body. For the garment, any clear product photo works: a shop listing, a flat lay or someone wearing it.'],
  ['Which clothes can I try on?', 'Tops, bottoms, dresses and outerwear. Shoes, bags and jewellery are not supported in this first version.'],
  ['What happens to my photos?', 'Your uploads and results are visible only to you. Photos are sent to our try-on provider only to create your image and are not used to train AI models. You can delete any upload or result from your dashboard.'],
  ['Can I see a garment without uploading my photo?', 'Yes. Add just the garment in the studio, with no photo of you, and we show it on AI models. Ask for up to four in your message, like “on 4 models, editorial”. Each has a different age, skin tone, hair and build. The models are generated, not real people.'],
  ['How long does a try-on take?', 'Usually under 20 seconds. You can watch the progress and leave the page; the result is saved to your history.'],
  ['Is there a business plan?', 'Business accounts are available from day one, with a dashboard for product images and generated results. Team features and catalogue tools come later.'],
]
function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="px-[max(5vw,16px)] pb-[clamp(72px,10vw,140px)]">
      <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <Reveal><h2 className="text-[clamp(38px,5vw,64px)]">Questions, answered.</h2></Reveal>
        <div className="border-t border-line">
          {qs.map(([q, a], i) => (
            <div key={q} className="border-b border-line">
              <button className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-lg font-medium" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {q}
                <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="text-2xl font-light leading-none">+</motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                    <p className="max-w-[42em] pb-6 text-mute">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- closing call to action ---------- */
function Closing() {
  return (
    <section className="grain relative isolate overflow-hidden px-[max(5vw,16px)] py-[clamp(96px,14vw,200px)]">
      {/* same ribbons as the hero, so the page opens and closes with the same motion */}
      <AuroraBackground className="-z-10" />
      <div className="mx-auto grid max-w-[1240px] justify-items-start gap-8">
        <Reveal><h2 className="max-w-[12em] text-[clamp(48px,7.5vw,112px)] leading-[0.95]">Your next outfit is one upload away.</h2></Reveal>
        <Reveal delay={0.15}>
          <div className="flex flex-wrap gap-3">
            <Magnetic><Link to="/signup" className="btn btn-solid">Create a free account</Link></Magnetic>
            <Magnetic><Link to="/login" className="btn btn-ghost">Log in</Link></Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Strip />
      <How />
      <Results />
      <ModelsShowcase />
      <Features />
      <Uses />
      <Gallery />
      <Faq />
      <Closing />
      <Footer />
    </>
  )
}
