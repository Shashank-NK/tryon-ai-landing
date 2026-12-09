import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Lenis from 'lenis'

// Smooth, weighted scrolling across the whole site (off for reduced-motion users).
export function SmoothScroll() {
  const { pathname, state } = useLocation()
  const nav = useNavigate()

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    window.__lenis = lenis
    let id
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis.destroy(); window.__lenis = undefined }
  }, [])

  // start each page at the top, or at the section a menu link asked for
  useEffect(() => {
    window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const section = state?.section
    if (!section) return
    let cancelled = false
    const stop = () => { cancelled = true }
    // if the visitor starts scrolling themselves, stop steering
    addEventListener('wheel', stop, { passive: true }); addEventListener('touchstart', stop, { passive: true }); addEventListener('keydown', stop)
    const frame = () => new Promise((r) => requestAnimationFrame(r))
    ;(async () => {
      // the old page fades out first, so wait (up to ~3 s) for the section to exist
      for (let i = 0; i < 180 && !cancelled && !document.getElementById(section); i++) await frame()
      await document.fonts?.ready
      // jump to the section, then hold it there for ~1 s while sections above finish sizing themselves
      for (let i = 0; i < 60 && !cancelled; i++) {
        const el = document.getElementById(section)
        if (el) {
          const target = el.getBoundingClientRect().top + scrollY - 72
          if (Math.abs(scrollY - target) > 2) {
            const lenis = window.__lenis
            if (lenis) { lenis.resize(); lenis.scrollTo(target, { immediate: true, force: true }) } else scrollTo(0, target)
          }
        }
        await frame()
      }
      // forget the section so a refresh doesn't jump again, but only if the visitor is still on the home page
      if (window.location.hash === '#/' || window.location.hash === '') nav('/', { replace: true, state: null })
    })()
    return () => { stop(); removeEventListener('wheel', stop); removeEventListener('touchstart', stop); removeEventListener('keydown', stop) }
  }, [state?.section]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  window.__lenis ? window.__lenis.scrollTo(el, { offset: -72 }) : el.scrollIntoView({ behavior: 'smooth' })
}
