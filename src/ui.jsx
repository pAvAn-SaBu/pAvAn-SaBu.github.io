import { useEffect, useRef, useState } from 'react'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const GLYPHS = '01<>/{}[]#*+=ΣΔλ∂∇'

// Cycles random glyphs in an element before settling on `final`.
export function scramble(el, final, duration = 450) {
  if (!el || prefersReducedMotion()) {
    if (el) el.textContent = final
    return
  }
  clearInterval(el._scramble)
  const start = performance.now()
  el._scramble = setInterval(() => {
    if (performance.now() - start >= duration) {
      clearInterval(el._scramble)
      el.textContent = final
    } else {
      el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
    }
  }, 45)
}

export function useClock(timeZone) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [timeZone])
  return time
}

export function useTypewriter(words, { type = 65, erase = 30, hold = 1700 } = {}) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [erasing, setErasing] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setText(words[0])
      return
    }
    const word = words[index % words.length]
    let t
    if (!erasing && text === word) {
      t = setTimeout(() => setErasing(true), hold)
    } else if (erasing && text === '') {
      t = setTimeout(() => {
        setErasing(false)
        setIndex((i) => i + 1)
      }, 250)
    } else {
      t = setTimeout(
        () => setText(erasing ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        erasing ? erase : type
      )
    }
    return () => clearTimeout(t)
  }, [text, erasing, index, words, type, erase, hold])

  return text
}

// Adds `.in` to every `.reveal` element once it scrolls into view.
export function useReveal(deps = []) {
  useEffect(() => {
    const els = [...document.querySelectorAll('.reveal:not(.in)')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [ids])
  return active
}

export function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      if (ref.current) ref.current.style.transform = `scaleX(${p})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return <div ref={ref} className="progress" aria-hidden />
}

// Wrapper that pulls its child toward the cursor.
export function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null)
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
  }
  const onLeave = () => {
    ref.current.style.transform = ''
  }
  return (
    <span ref={ref} className="magnetic" onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </span>
  )
}

// Counts a number like "−11.2%" or "9.0" up from zero when it comes into view.
export function CountUp({ value, duration = 1400 }) {
  const ref = useRef(null)
  const m = /^([^\d]*)([\d.]+)(.*)$/.exec(value)

  useEffect(() => {
    const el = ref.current
    if (!m || !el) return
    const [, pre, num, post] = m
    const target = parseFloat(num)
    const decimals = (num.split('.')[1] || '').length
    if (prefersReducedMotion()) return
    el.textContent = pre + (0).toFixed(decimals) + post
    let raf = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration)
        const eased = 1 - Math.pow(1 - t, 3)
        el.textContent = pre + (target * eased).toFixed(decimals) + post
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <span ref={ref}>{value}</span>
}
