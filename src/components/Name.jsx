import { useEffect, useRef } from 'react'
import { scramble, prefersReducedMotion } from '../ui.jsx'

// The big name in the hero. Letters scramble in on load, swell toward the
// cursor, and re-scramble when you hover them.
export default function Name({ text }) {
  const ref = useRef(null)

  useEffect(() => {
    const root = ref.current
    const spans = [...root.querySelectorAll('.ch')]
    spans.forEach((s, i) => scramble(s, s.dataset.ch, 500 + i * 110))

    if (prefersReducedMotion()) return
    const area = root.closest('.hero') || document.body
    let raf = 0
    let point = null

    const apply = () => {
      raf = 0
      for (const s of spans) {
        let k = 0
        if (point) {
          const r = s.getBoundingClientRect()
          const d = Math.hypot(point.x - (r.left + r.width / 2), point.y - (r.top + r.height / 2))
          k = Math.max(0, 1 - d / 420)
        }
        s.style.setProperty('--k', k.toFixed(3))
      }
    }
    const onMove = (e) => {
      point = { x: e.clientX, y: e.clientY }
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onLeave = () => {
      point = null
      if (!raf) raf = requestAnimationFrame(apply)
    }
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
      spans.forEach((s) => clearInterval(s._scramble))
    }
  }, [text])

  return (
    <h1 className="name" ref={ref} aria-label={text}>
      {text.split('').map((c, i) =>
        c === ' ' ? (
          <span key={i} className="gap" aria-hidden />
        ) : (
          <span
            key={i}
            className="ch"
            data-ch={c}
            aria-hidden
            style={{ '--i': i }}
            onPointerEnter={(e) => scramble(e.currentTarget, c, 380)}
          >
            {c}
          </span>
        )
      )}
    </h1>
  )
}
