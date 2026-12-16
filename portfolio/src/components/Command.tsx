import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import './console.css'

export function Command({ text }: { text: string }) {
  const prompt = useRef<HTMLParagraphElement>(null)
  const visible = useInView(prompt)
  const rhythm = {
    '--letters': Math.max(1, text.length),
    '--duration': Math.max(1200, text.length * 155) + 'ms',
  } as CSSProperties

  useEffect(() => {
    const el = prompt.current
    if (!visible || !el) return

    // A new scroll gesture can replay a command that never left the screen.
    // Let typing finish even if the wheel or trackpad keeps sending events.
    let lastScroll = performance.now()
    const onScroll = () => {
      const now = performance.now()
      const newGesture = now - lastScroll > 300
      lastScroll = now
      if (!newGesture) return
      const animations = el.getAnimations({ subtree: true })
      if (animations.every(animation => animation.playState === 'finished')) {
        animations.forEach(animation => animation.play())
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [visible])

  // Keep the entire string in the accessibility tree and reserve its final width.
  return (
    <p ref={prompt} className="section-command" data-started={visible} style={rhythm}>
      <span aria-hidden="true">$</span>
      <span className="section-command__type"><span>{text}</span></span>
    </p>
  )
}

export function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      initial={reduced ? false : { y: 5, opacity: 0.86 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: reduced ? 0 : 0.35, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
