import { useEffect, useRef } from 'react'

// Aurora ribbons: wide, soft bands of cream and white gliding across the page.
// Plain 2D canvas (no 3D library), drawn only while on screen and the tab is visible.
// The bands lean gently toward the pointer. Reduced-motion visitors get one still frame.

const BANDS = [
  // colour, height (0 top, 1 bottom), speed, wave size
  ['rgba(230, 222, 208, .85)', 0.22, 0.7, 26],
  ['rgba(255, 255, 255, .75)', 0.38, 0.55, 32],
  ['rgba(214, 204, 188, .55)', 0.55, 0.45, 22],
  ['rgba(255, 253, 248, .80)', 0.70, 0.8, 28],
  ['rgba(207, 198, 184, .40)', 0.85, 0.35, 18],
]

export default function AuroraBackground({ ground = '#f6f3ee', className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, raf = 0, visible = true
    // pointer position (0–1), eased toward the target so movement stays soft
    let px = 0.6, py = 0.5, tx = 0.6, ty = 0.5

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      W = canvas.clientWidth; H = canvas.clientHeight
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (t) => {
      if (!W || !H) return // hidden (e.g. the login picture side on phones): nothing to draw
      px += (tx - px) * 0.05; py += (ty - py) * 0.05
      ctx.fillStyle = ground
      ctx.fillRect(0, 0, W, H)
      // wave lengths scale with width so the ribbons look the same on phone and desktop
      const k = Math.min(1200 / Math.max(W, 1), 1.8)
      BANDS.forEach(([colour, yy, speed, amp], i) => {
        const a = amp * Math.min(H / 500, 1.6)
        ctx.beginPath()
        ctx.moveTo(0, H)
        for (let x = 0; x <= W + 8; x += 8) {
          const y = H * yy
            + Math.sin(x * 0.006 * k + t * speed + i) * a
            + Math.sin(x * 0.017 * k - t * speed * 0.7) * a * 0.4
            + (py - 0.5) * 30 * (1 - i * 0.15)
            + (px - 0.5) * Math.sin(x * 0.004 * k) * 20
          ctx.lineTo(x, y)
        }
        ctx.lineTo(W, H)
        ctx.closePath()
        ctx.fillStyle = colour
        ctx.fill()
      })
      // a soft light that follows the pointer
      const glow = ctx.createRadialGradient(px * W, py * H, 0, px * W, py * H, W * 0.4)
      glow.addColorStop(0, 'rgba(255, 255, 255, .5)')
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, W, H)
    }

    const loop = (ms) => {
      draw(ms / 1000)
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0
    }
    const start = () => { if (!still && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop) }

    size()
    draw(0)
    start()

    const ro = new ResizeObserver(() => { size(); if (still || !raf) draw(0) })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start() })
    io.observe(canvas)
    const onVis = () => start()
    document.addEventListener('visibilitychange', onVis)
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      if (!r.width || !r.height) return
      tx = (e.clientX - r.left) / r.width
      ty = (e.clientY - r.top) / r.height
    }
    addEventListener('pointermove', onMove, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      removeEventListener('pointermove', onMove)
    }
  }, [ground])

  return <canvas ref={ref} aria-hidden="true" className={`absolute inset-0 h-full w-full ${className}`} />
}
