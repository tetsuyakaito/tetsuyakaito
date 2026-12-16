import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Menu, SquareTerminal, X } from 'lucide-react'
import { learning, profile } from '../config'
import { Command, Reveal } from './Command'
import './Frame.css'

const sections = ['About', 'Projects', 'Learning', 'Activity', 'Contact']

function Fuji() {
  return (
    <svg className="frame-mark" viewBox="0 0 44 32" fill="none" aria-hidden="true">
      <circle cx="32.5" cy="9" r="7.5" fill="var(--red)" />
      <g stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        <path d="M2 26.5C10 22.5 15 16 19 8.5h5c3.5 6 8 12.5 18 18" />
        <path d="m13.7 16.6 5.1-1.4 2.1 3.1 3-3.3 5.8 2.1" />
        <path d="M9 26.5h19m4 0h3" />
      </g>
    </svg>
  )
}

type FrameProps = { onTerminal: () => void; children: ReactNode }

export function Frame({ onTerminal, children }: FrameProps) {
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const desktop = window.matchMedia('(min-width: 60rem)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <>
      <a className="frame-skip" href="#main">Skip to content</a>
      <header className="frame-header">
        <div className="wrap frame-bar">
          <a className="frame-brand" href="#home" aria-label="tetsuyakaito home">
            <Fuji />
            tetsuyakaito
          </a>
          <nav aria-label="Main" className="frame-nav" ref={nav}>
            <button
              className="frame-menu"
              type="button"
              aria-controls="frame-links"
              aria-expanded={open}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              onClick={() => setOpen(!open)}
              ref={toggle}
            >
              {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
            <div id="frame-links" className="frame-links" data-open={open}>
              {sections.map(label => (
                <a key={label} href={'#' + label.toLowerCase()} onClick={() => setOpen(false)}>
                  {label}
                </a>
              ))}
            </div>
          </nav>
          <button
            className="frame-terminal"
            type="button"
            aria-haspopup="dialog"
            aria-keyshortcuts="/"
            onClick={onTerminal}
          >
            <SquareTerminal size={17} aria-hidden="true" />
            <span>Terminal</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
    </>
  )
}

export function About() {
  return (
    <section className="wrap section" id="about" aria-labelledby="about-title">
      <Command text="cat about.md" />
      <Reveal>
        <div className="frame-split">
          <h2 id="about-title">About me</h2>
          <div className="frame-intro">
            {profile.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function Learning() {
  return (
    <section className="wrap section" id="learning" aria-labelledby="learning-title">
      <Command text="cat learning.md" />
      <Reveal>
        <div className="frame-split">
          <h2 id="learning-title">Currently learning</h2>
          <ul className="frame-studies" role="list">
            {learning.map(({ title, description }, index) => (
              <li key={title}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}
