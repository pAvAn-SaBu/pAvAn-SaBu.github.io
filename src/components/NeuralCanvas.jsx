import { useEffect, useRef } from 'react'

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// A small feed-forward "network" drawn on canvas. Signals travel left to right,
// nodes near the cursor light up and drift away, and clicking fires the nearest node.
export default function NeuralCanvas({ accent }) {
  const canvasRef = useRef(null)
  const accentRef = useRef(hexToRgb(accent))

  useEffect(() => {
    accentRef.current = hexToRgb(accent)
  }, [accent])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let nodes = []
    let edges = []
    let pulses = []
    let inputs = []
    let raf = 0
    let running = false
    let last = 0
    let spawnClock = 0
    const mouse = { x: -1e4, y: -1e4 }

    function build() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const small = w < 720
      const layers = small ? [4, 6, 6, 4] : [6, 9, 11, 11, 8, 4]
      const padX = w * (small ? 0.1 : 0.05)
      const top = h * 0.1
      const span = h * 0.8
      nodes = []
      edges = []
      pulses = []

      const byLayer = layers.map((count, li) => {
        const x = padX + (w - padX * 2) * (li / (layers.length - 1))
        return Array.from({ length: count }, (_, i) => {
          const y = top + span * ((i + 0.5) / count)
          const n = {
            bx: x + (Math.random() - 0.5) * w * 0.03,
            by: y + (Math.random() - 0.5) * (span / count) * 0.5,
            x,
            y,
            phase: Math.random() * Math.PI * 2,
            glow: 0,
            out: [],
          }
          nodes.push(n)
          return n
        })
      })

      for (let li = 0; li < byLayer.length - 1; li++) {
        const next = byLayer[li + 1]
        for (const a of byLayer[li]) {
          for (const b of next) {
            if (Math.random() < 0.34) {
              const e = { a, b, heat: 0 }
              a.out.push(e)
              edges.push(e)
            }
          }
          if (!a.out.length) {
            const e = { a, b: next[Math.floor(Math.random() * next.length)], heat: 0 }
            a.out.push(e)
            edges.push(e)
          }
        }
      }
      inputs = byLayer[0]
    }

    function fire(node, strength, all = false) {
      node.glow = 1
      for (const e of node.out) {
        if (pulses.length > 260) break
        if (all || Math.random() < 0.15 + strength * 0.3) {
          pulses.push({ e, t: 0, speed: 0.7 + Math.random() * 0.7, s: strength })
        }
      }
    }

    function step(dt, time) {
      spawnClock += dt
      if (spawnClock > 0.55) {
        spawnClock = 0
        fire(inputs[Math.floor(Math.random() * inputs.length)], 0.8)
      }

      for (const n of nodes) {
        let x = n.bx + Math.sin(time * 0.6 + n.phase) * 4
        let y = n.by + Math.cos(time * 0.5 + n.phase) * 4
        const dx = x - mouse.x
        const dy = y - mouse.y
        const d = Math.hypot(dx, dy)
        if (d < 150 && d > 0.01) {
          const push = (1 - d / 150) * 22
          x += (dx / d) * push
          y += (dy / d) * push
        }
        n.x += (x - n.x) * 0.15
        n.y += (y - n.y) * 0.15
        n.glow *= 0.94
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]
        p.t += dt * p.speed
        if (p.t >= 1) {
          pulses.splice(i, 1)
          p.e.heat = 1
          fire(p.e.b, p.s * 0.85)
        }
      }
      for (const e of edges) e.heat *= 0.95
    }

    function draw() {
      const [r, g, b] = accentRef.current
      ctx.clearRect(0, 0, w, h)

      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(255,255,255,0.045)'
      ctx.beginPath()
      for (const e of edges) {
        ctx.moveTo(e.a.x, e.a.y)
        ctx.lineTo(e.b.x, e.b.y)
      }
      ctx.stroke()

      for (const e of edges) {
        const mx = (e.a.x + e.b.x) / 2 - mouse.x
        const my = (e.a.y + e.b.y) / 2 - mouse.y
        const k = Math.max(0, 1 - Math.hypot(mx, my) / 240)
        const a = e.heat * 0.4 + k * 0.35
        if (a < 0.02) continue
        ctx.strokeStyle = `rgba(${r},${g},${b},${a})`
        ctx.beginPath()
        ctx.moveTo(e.a.x, e.a.y)
        ctx.lineTo(e.b.x, e.b.y)
        ctx.stroke()
      }

      for (const n of nodes) {
        const k = Math.max(0, 1 - Math.hypot(n.x - mouse.x, n.y - mouse.y) / 200)
        const lit = Math.min(1, n.glow + k)
        if (lit > 0.05) {
          ctx.fillStyle = `rgba(${r},${g},${b},${lit * 0.14})`
          ctx.beginPath()
          ctx.arc(n.x, n.y, 6 + lit * 12, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = lit > 0.05 ? `rgba(${r},${g},${b},${0.45 + lit * 0.55})` : 'rgba(255,255,255,0.28)'
        ctx.beginPath()
        ctx.arc(n.x, n.y, 2.2 + lit * 2.4, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.lineCap = 'round'
      for (const p of pulses) {
        const { a, b: nb } = p.e
        const t0 = Math.max(0, p.t - 0.14)
        const x = a.x + (nb.x - a.x) * p.t
        const y = a.y + (nb.y - a.y) * p.t
        ctx.strokeStyle = `rgba(${r},${g},${b},0.55)`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(a.x + (nb.x - a.x) * t0, a.y + (nb.y - a.y) * t0)
        ctx.lineTo(x, y)
        ctx.stroke()
        ctx.fillStyle = `rgb(${r},${g},${b})`
        ctx.beginPath()
        ctx.arc(x, y, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.lineWidth = 1
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      step(dt, now / 1000)
      draw()
      raf = requestAnimationFrame(loop)
    }

    function start() {
      if (running || reduce) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
    function stop() {
      running = false
      cancelAnimationFrame(raf)
    }

    function onMove(e) {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    function onLeave() {
      mouse.x = -1e4
      mouse.y = -1e4
    }
    function onDown(e) {
      if (e.target.closest('a, button, input, [role="button"]')) return
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      if (y < 0 || y > rect.height) return
      let best = null
      let bestD = Infinity
      for (const n of nodes) {
        const d = Math.hypot(n.x - x, n.y - y)
        if (d < bestD) {
          bestD = d
          best = n
        }
      }
      if (best) fire(best, 1, true)
      if (reduce) draw()
    }

    build()
    if (reduce) {
      for (let i = 0; i < 40; i++) step(0.05, i * 0.05)
      draw()
    }
    start()

    const ro = new ResizeObserver(() => {
      build()
      if (reduce) draw()
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    io.observe(canvas)
    window.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return <canvas ref={canvasRef} className="neural" aria-hidden />
}
