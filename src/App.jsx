import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  profile,
  projects,
  publications,
  education,
  skills,
  certifications,
  roles,
  stats,
} from './data.js'
import NeuralCanvas from './components/NeuralCanvas.jsx'
import Name from './components/Name.jsx'
import Cursor from './components/Cursor.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import {
  useClock,
  useTypewriter,
  useReveal,
  useScrollSpy,
  ScrollProgress,
  Magnetic,
  CountUp,
} from './ui.jsx'

const ACCENTS = [
  { name: 'Lime', value: '#c6ff3d' },
  { name: 'Cyan', value: '#3de4ff' },
  { name: 'Violet', value: '#a98bff' },
  { name: 'Pink', value: '#ff5fa8' },
]

const SECTIONS = [
  { id: 'work', label: 'Work', n: '01' },
  { id: 'writing', label: 'Publications', n: '02' },
  { id: 'about', label: 'About', n: '03' },
  { id: 'contact', label: 'Contact', n: '04' },
]
const SECTION_IDS = SECTIONS.map((s) => s.id)

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

/* ── pieces ─────────────────────────────────────────── */

function SectionHead({ n, title, children }) {
  return (
    <div className="shead reveal">
      <span className="shead-n mono">{n}</span>
      <h2 className="shead-title">{title}</h2>
      {children && <div className="shead-side">{children}</div>}
    </div>
  )
}

function ProjectCard({ p, n, onOpen }) {
  const ref = useRef(null)
  const onMove = (e) => {
    const el = ref.current
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${px * 100}%`)
    el.style.setProperty('--my', `${py * 100}%`)
    if (e.pointerType === 'mouse') {
      el.style.setProperty('--rx', `${(0.5 - py) * 7}deg`)
      el.style.setProperty('--ry', `${(px - 0.5) * 9}deg`)
    }
  }
  const onLeave = () => {
    ref.current.style.setProperty('--rx', '0deg')
    ref.current.style.setProperty('--ry', '0deg')
  }
  return (
    <article
      ref={ref}
      className="pcard reveal"
      style={{ '--d': `${n * 80}ms` }}
      role="button"
      tabIndex={0}
      data-cursor="open"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen())}
      aria-label={`Open case study: ${p.title}`}
    >
      <div className="pcard-inner">
        <div className="pcard-top mono">
          <span className="pcard-n">{String(n).padStart(2, '0')}</span>
          <span className="dim">{p.period}</span>
        </div>
        {p.metric && (
          <div className="pcard-metric">
            <span className="pcard-value">
              <CountUp value={p.metric.value} />
            </span>
            <span className="mono dim">{p.metric.label}</span>
          </div>
        )}
        <h3 className="pcard-title">{p.title}</h3>
        <p className="pcard-summary">{p.summary}</p>
        <div className="chips mono">
          {p.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <span className="pcard-open mono">
          Open case study <span aria-hidden>→</span>
        </span>
      </div>
    </article>
  )
}

function ProjectModal({ p, n, onClose, onPrev, onNext }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNext()
      if (e.key === 'ArrowLeft') onPrev()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onNext, onPrev])

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={p.title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-top mono">
          <span>
            <span className="accent">{String(n).padStart(2, '0')}</span> / {String(projects.length).padStart(2, '0')}
            <span className="dim"> · {p.period}</span>
          </span>
          <div className="modal-nav">
            <button onClick={onPrev} aria-label="Previous project">←</button>
            <button onClick={onNext} aria-label="Next project">→</button>
            <button onClick={onClose} aria-label="Close">✕</button>
          </div>
        </div>
        <h3 className="modal-title">{p.title}</h3>
        <p className="modal-summary">{p.summary}</p>
        {p.metric && (
          <div className="modal-metric">
            <span className="pcard-value">{p.metric.value}</span>
            <span className="mono dim">{p.metric.label}</span>
          </div>
        )}
        <h4 className="mono dim modal-sub">What I did</h4>
        <ol className="modal-points">
          {p.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ol>
        <div className="chips mono">
          {p.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
          {p.links?.map((l) => (
            <a key={l.href} className="chip chip-link" href={l.href} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
        <p className="mono dim modal-hint">← → to browse · esc to close</p>
      </div>
    </div>
  )
}

/* ── app ────────────────────────────────────────────── */

export default function App() {
  const time = useClock(profile.timezone)
  const typed = useTypewriter(roles)
  const active = useScrollSpy(SECTION_IDS)

  const [accent, setAccent] = useState(() => localStorage.getItem('accent') || ACCENTS[0].value)
  const [filter, setFilter] = useState('All')
  const [openIdx, setOpenIdx] = useState(-1)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [aboutTab, setAboutTab] = useState('Education')
  const [toast, setToast] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useReveal([filter, aboutTab])

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent)
    localStorage.setItem('accent', accent)
  }, [accent])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const copyEmail = useCallback(() => {
    navigator.clipboard
      ?.writeText(profile.email)
      .then(() => setToast('Email copied to clipboard'))
      .catch(() => (window.location.href = `mailto:${profile.email}`))
  }, [])

  const areas = useMemo(() => ['All', ...new Set(projects.flatMap((p) => p.areas || []))], [])
  const shown = projects
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => filter === 'All' || p.areas?.includes(filter))

  const actions = useMemo(
    () => [
      { group: 'Go to', label: 'Top', icon: '↑', run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
      ...SECTIONS.map((s) => ({ group: 'Go to', label: s.label, icon: s.n, run: () => go(s.id) })),
      ...projects.map((p, i) => ({
        group: 'Projects',
        label: p.title,
        icon: '◆',
        run: () => setOpenIdx(i),
      })),
      { group: 'Links', label: 'Copy email', icon: '@', hint: profile.email, run: copyEmail },
      { group: 'Links', label: 'GitHub', icon: '↗', run: () => window.open(profile.github, '_blank') },
      { group: 'Links', label: 'LinkedIn', icon: '↗', run: () => window.open(profile.linkedin, '_blank') },
      { group: 'Links', label: 'Résumé (PDF)', icon: '↓', run: () => window.open(profile.resume, '_blank') },
      ...ACCENTS.map((a) => ({
        group: 'Colour',
        label: `Accent: ${a.name}`,
        icon: <span className="swatch" style={{ background: a.value }} />,
        run: () => setAccent(a.value),
      })),
    ],
    [copyEmail]
  )

  const marquee = skills.flatMap(([, v]) => v.split(',').map((s) => s.trim()))
  const modalNav = (dir) => setOpenIdx((i) => (i + dir + projects.length) % projects.length)

  return (
    <>
      <ScrollProgress />
      <Cursor />
      <div className="grain" aria-hidden />

      <header className="topbar">
        <a href="#top" className="brand" aria-label={`${profile.name}, back to top`}>
          <span className="brand-mark">PS</span>
          <span className="brand-name">{profile.name}</span>
        </a>

        <nav className={`nav mono ${menuOpen ? 'is-open' : ''}`}>
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={active === s.id ? 'is-active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              <span className="dim">{s.n}</span> {s.label}
            </a>
          ))}
        </nav>

        <div className="topbar-tools">
          <div className="accents" role="radiogroup" aria-label="Accent colour">
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                role="radio"
                aria-checked={accent === a.value}
                aria-label={a.name}
                title={a.name}
                className={`accent-dot ${accent === a.value ? 'is-on' : ''}`}
                style={{ '--c': a.value }}
                onClick={() => setAccent(a.value)}
              />
            ))}
          </div>
          <button className="kbar mono" onClick={() => setPaletteOpen(true)} aria-label="Open command menu">
            <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd>
            <kbd>K</kbd>
          </button>
          <button
            className={`burger ${menuOpen ? 'is-open' : ''}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <main id="top">
        {/* ── hero ── */}
        <section className="hero">
          <NeuralCanvas accent={accent} />
          <div className="hero-fade" aria-hidden />

          <div className="hero-inner wrap">
            <p className="status mono">
              <span className="status-dot" aria-hidden /> Open to research collaborations &amp; internships
            </p>
            <p className="hello mono">
              <span className="accent">~/</span>hello-world <span className="dim">— I’m</span>
            </p>
            <Name text={profile.name.toUpperCase()} />
            <p className="role">
              I build <span className="typed">{typed}</span>
              <span className="caret" aria-hidden />
            </p>
            <p className="hero-sub">
              ML &amp; deep learning engineer turning untidy, real-world problems into models that hold up
              outside the notebook — from fetal MRI to quantum chips.
            </p>
            <div className="hero-cta">
              <Magnetic>
                <a href="#work" className="btn btn-primary" data-cursor="go">
                  See my work <span aria-hidden>→</span>
                </a>
              </Magnetic>
              <Magnetic>
                <a href={profile.resume} target="_blank" rel="noreferrer" className="btn" data-cursor="pdf">
                  Résumé <span aria-hidden>↓</span>
                </a>
              </Magnetic>
              <Magnetic>
                <button className="btn btn-ghost" onClick={copyEmail} data-cursor="copy">
                  Copy email
                </button>
              </Magnetic>
            </div>
          </div>

          <aside className="hero-meta mono">
            <div>
              <span className="dim">based</span>
              {profile.location}
            </div>
            <div>
              <span className="dim">local</span>
              {time} IST
            </div>
            <div>
              <span className="dim">focus</span>
              {profile.focus}
            </div>
          </aside>

          <p className="hero-hint mono">
            <span className="accent">✦</span> move through the network · click to fire it
          </p>
          <a href="#work" className="scroll-cue mono" aria-label="Scroll to work">
            <span />
          </a>
        </section>

        {/* ── marquee ── */}
        <div className="marquee" aria-label="Toolkit">
          <div className="marquee-track">
            {[0, 1].map((k) => (
              <div key={k} className="marquee-group" aria-hidden={k === 1}>
                {marquee.map((m) => (
                  <span key={m + k}>
                    {m} <span className="accent">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── stats ── */}
        <section className="stats wrap">
          {stats.map((s, i) => (
            <div key={s.label} className="stat reveal" style={{ '--d': `${i * 90}ms` }}>
              <span className="stat-value">
                <CountUp value={s.value} />
              </span>
              <span className="mono dim">{s.label}</span>
            </div>
          ))}
        </section>

        {/* ── work ── */}
        <section id="work" className="section wrap">
          <SectionHead n="01" title="Selected work">
            <div className="filters mono" role="tablist" aria-label="Filter projects">
              {areas.map((a) => (
                <button
                  key={a}
                  role="tab"
                  aria-selected={filter === a}
                  className={`filter ${filter === a ? 'is-on' : ''}`}
                  onClick={() => setFilter(a)}
                >
                  {a}
                  <span className="filter-count">
                    {a === 'All' ? projects.length : projects.filter((p) => p.areas?.includes(a)).length}
                  </span>
                </button>
              ))}
            </div>
          </SectionHead>

          <div className="pgrid" key={filter}>
            {shown.map(({ p, i }) => (
              <ProjectCard key={p.title} p={p} n={i + 1} onOpen={() => setOpenIdx(i)} />
            ))}
          </div>
          <p className="mono dim note reveal">More projects on the way — check GitHub in the meantime.</p>
        </section>

        {/* ── publications ── */}
        <section id="writing" className="section wrap">
          <SectionHead n="02" title="Publications" />
          {publications.map((pub) => (
            <article key={pub.title} className="pub reveal" data-cursor="paper">
              <div className="pub-year">{pub.year}</div>
              <div>
                <span className="badge mono">Springer Nature</span>
                <h3>{pub.title}</h3>
                <p className="dim">{pub.venue}</p>
                <p className="mono dim small">{pub.detail}</p>
              </div>
            </article>
          ))}
        </section>

        {/* ── about ── */}
        <section id="about" className="section wrap">
          <SectionHead n="03" title="About" />
          <div className="about">
            <div className="about-left reveal">
              <p className="lead">{profile.summary}</p>
              <div className="about-card mono">
                <div>
                  <span className="dim">name</span> {profile.name}
                </div>
                <div>
                  <span className="dim">study</span> B.Tech CSE (AI), Amrita
                </div>
                <div>
                  <span className="dim">based</span> {profile.location}
                </div>
                <div>
                  <span className="dim">status</span> <span className="accent">● learning, building</span>
                </div>
              </div>
            </div>

            <div className="about-right reveal" style={{ '--d': '120ms' }}>
              <div className="tabs mono" role="tablist">
                {['Education', 'Toolkit', 'Certifications'].map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={aboutTab === t}
                    className={`tab ${aboutTab === t ? 'is-on' : ''}`}
                    onClick={() => setAboutTab(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="tab-panel" key={aboutTab}>
                {aboutTab === 'Education' &&
                  education.map((e) => (
                    <div key={e.place} className="row">
                      <div>
                        <div className="row-title">{e.place}</div>
                        <div className="dim">{e.what}</div>
                      </div>
                      <div className="row-side">
                        <span className="pill mono">{e.note}</span>
                        <span className="mono dim small">{e.period}</span>
                      </div>
                    </div>
                  ))}

                {aboutTab === 'Toolkit' &&
                  skills.map(([k, v]) => (
                    <div key={k} className="row row-skills">
                      <div className="mono dim">{k}</div>
                      <div className="chips mono">
                        {v.split(',').map((s) => (
                          <span key={s} className="chip">
                            {s.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}

                {aboutTab === 'Certifications' &&
                  certifications.map((c) => (
                    <div key={c.title} className="row">
                      <div>
                        <div className="row-title">{c.title}</div>
                        <div className="dim">{c.by}</div>
                      </div>
                      <span className="mono dim small">{c.date}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── contact ── */}
        <section id="contact" className="section contact wrap">
          <SectionHead n="04" title="Contact" />
          <h2 className="contact-big reveal">
            Let’s build <br />
            something <em>smart.</em>
          </h2>
          <p className="dim contact-sub reveal">
            Happy to talk about research, internships, or a project. My inbox is open.
          </p>
          <div className="contact-row reveal">
            <button className="email" onClick={copyEmail} data-cursor="copy">
              <span>{profile.email}</span>
              <span className="email-icon mono">copy</span>
            </button>
          </div>
          <div className="contact-links reveal">
            {[
              ['GitHub', profile.github],
              ['LinkedIn', profile.linkedin],
              ['Résumé', profile.resume],
              ['Email', `mailto:${profile.email}`],
            ].map(([label, href]) => (
              <Magnetic key={label} strength={0.4}>
                <a href={href} target="_blank" rel="noreferrer" className="clink">
                  {label} <span aria-hidden>↗</span>
                </a>
              </Magnetic>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer wrap mono">
        <span className="dim">
          © {new Date().getFullYear()} {profile.name} · Kollam, India
        </span>
        <button className="dim footer-k" onClick={() => setPaletteOpen(true)}>
          Press <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd>
          <kbd>K</kbd> to navigate
        </button>
        <a href="#top" className="dim">
          Back to top ↑
        </a>
      </footer>

      {openIdx >= 0 && (
        <ProjectModal
          p={projects[openIdx]}
          n={openIdx + 1}
          onClose={() => setOpenIdx(-1)}
          onPrev={() => modalNav(-1)}
          onNext={() => modalNav(1)}
        />
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} actions={actions} />

      <div className={`toast mono ${toast ? 'is-on' : ''}`} role="status" aria-live="polite">
        <span className="accent">✓</span> {toast}
      </div>
    </>
  )
}
