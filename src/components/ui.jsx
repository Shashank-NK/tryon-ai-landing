import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useMotionValue, useSpring, useReducedMotion } from 'motion/react'

export function useToast() {
  const [msg, setMsg] = useState('')
  const t = useRef(null)
  const show = (m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 2200) }
  const node = (
    <AnimatePresence>
      {msg && (
        <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-cream px-5 py-3 text-sm font-medium text-night shadow-2xl">{msg}</motion.div>
      )}
    </AnimatePresence>
  )
  return [show, node]
}

export function Logo({ className = '' }) {
  return (
    <Link to="/" className={`font-serif text-[26px] leading-none tracking-[-0.02em] no-underline ${className}`}>
      TryOn<span className="text-ember">.</span>AI
    </Link>
  )
}

// Renders one of our own SVG illustrations (never user content).
// A picture: either an inline SVG illustration (`svg`) or a photo (`src`, with optional object-position `pos`).
export function Art({ svg, src, pos, alt = '', className = '', eager = false }) {
  if (src) return (
    <div className={className}>
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false"
        className="block h-full w-full select-none object-cover" style={pos ? { objectPosition: pos } : undefined} />
    </div>
  )
  return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />
}

// Pulls gently toward the cursor, springs back when it leaves.
export function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const move = (e) => {
    if (reduce || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * strength)
    y.set((e.clientY - r.top - r.height / 2) * strength)
  }
  const leave = () => { x.set(0); y.set(0) }
  return (
    <motion.span ref={ref} style={{ x, y, display: 'inline-flex' }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.span>
  )
}

// Words rise into place one after another.
export function SplitWords({ text, className = '', delay = 0, as = 'h1' }) {
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag className={className} aria-label={text} initial="hidden" animate="show"
      variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden="true">
          <motion.span className="inline-block"
            variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } } }}>
            {w}{i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

// Fades and lifts a block when it scrolls into view.
export function Reveal({ children, delay = 0, y = 28, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

// Card whose glow follows the pointer.
export function Spot({ children, className = '' }) {
  const set = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return <div className={`spot ${className}`} onPointerMove={set}>{children}</div>
}

export function PreviewBanner({ children }) {
  return (
    <div role="note" className="flex items-start gap-3 rounded-2xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-cream">
      <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-ember" />
      <p>{children}</p>
    </div>
  )
}
