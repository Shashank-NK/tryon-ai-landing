import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'motion/react'
import { Art } from './ui'

// Before/after "fitting-room mirror": drag the seam to compare.
// The card tilts in 3D with the pointer.
// before/after are SVG strings or photo URLs (photo URLs don't start with '<')
const pic = (v, pos) => (v.trimStart().startsWith('<') ? { svg: v } : { src: v, pos, eager: true })

export default function Mirror({ before, after, pos, labels = ['Your photo', 'Try-on'], className = '' }) {
  const box = useRef(null)
  const [x, setX] = useState(50)
  const touched = useRef(false)
  const reduce = useReducedMotion()

  const px = useMotionValue(0), py = useMotionValue(0)
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 18 })
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 18 })

  useEffect(() => {
    if (reduce) return
    // one gentle sweep on load to show the seam can move
    let t0
    let id
    const sweep = (t) => {
      if (touched.current) return
      t0 ??= t
      const p = Math.min((t - t0) / 2600, 1)
      setX(50 + 30 * Math.sin(p * Math.PI * 2) * (1 - p))
      if (p < 1) id = requestAnimationFrame(sweep)
    }
    const start = setTimeout(() => (id = requestAnimationFrame(sweep)), 1300)
    return () => { clearTimeout(start); cancelAnimationFrame(id) }
  }, [reduce])

  const tilt = (e) => {
    if (reduce || !box.current) return
    const r = box.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <div className={`[perspective:1400px] ${className}`}>
      <motion.div ref={box} onPointerMove={tilt} onPointerLeave={() => { px.set(0); py.set(0) }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="relative aspect-[3/4] overflow-hidden rounded-[28px] bg-smoke shadow-[0_40px_120px_-30px_rgba(60,45,30,.28)]">
        <Art {...pic(before, pos)} className="absolute inset-0" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${x}%)` }}>
          <Art {...pic(after, pos)} className="absolute inset-0" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${x}%` }}>
          <div className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#1f1b17] shadow-lg">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></svg>
          </div>
        </div>
        <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-medium text-[#1f1b17]">{labels[0]}</span>
        <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-medium text-[#1f1b17]">{labels[1]}</span>
        <input type="range" min="0" max="100" value={Math.round(x)} aria-label="Compare your photo with the try-on result"
          onPointerDown={() => (touched.current = true)} onKeyDown={() => (touched.current = true)}
          onChange={(e) => { touched.current = true; setX(+e.target.value) }}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </motion.div>
    </div>
  )
}
