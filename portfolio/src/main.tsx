import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react'
import './main.css'
import { Frame, About, Learning } from './components/Frame'
import { Command, Reveal } from './components/Command'
import { Fuji } from './components/Fuji'
import { Terminal } from './components/Terminal'
import { Projects } from './components/Projects'
import { Activity } from './components/Activity'
import { profile, socials } from './config'

function Hero() {
  return (
    <section className="wrap hero" aria-labelledby="intro">
      <div className="hero-copy">
        <Command text="whoami" />
        <h1 id="intro">{profile.name}</h1>
        <p className="intro">{profile.intro}</p>
        <div className="hero-links flex items-center flex-wrap">
          <a className="primary" href="#projects">View projects <ArrowDown size={17} /></a>
          <a className="quiet" href={socials[0].url}>GitHub <ArrowUpRight size={16} /></a>
          <a className="quiet" href="#contact">Contact <ArrowDown size={16} /></a>
        </div>
      </div>
      <Fuji />
    </section>
  )
}

function Contact() {
  return (
    <section className="wrap section" id="contact" aria-labelledby="contact-title">
      <Command text="contact" />
      <Reveal>
        <div className="contact-row flex items-center justify-between flex-wrap gap-8">
          <h2 id="contact-title">Get in touch</h2>
          <div className="socials flex flex-wrap items-center gap-x-8 gap-y-2">
            {socials.map(link => <a key={link.url} className="quiet" href={link.url}>
              {link.label} <ArrowUpRight size={17} />
            </a>)}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

function App() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.repeat ||
          (e.target instanceof HTMLElement && e.target.closest('input,textarea,select,[contenteditable]'))) return
      e.preventDefault()
      setOpen(true)
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <>
      <Frame onTerminal={() => setOpen(true)}>
        <Hero />
        <About />
        <Projects />
        <Learning />
        <Activity />
        <Contact />
      </Frame>
      <footer className="wrap flex items-center justify-between">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <a className="quiet" href="#home">Back to top <ArrowUp size={15} /></a>
      </footer>
      <Terminal open={open} onClose={() => setOpen(false)} />
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
