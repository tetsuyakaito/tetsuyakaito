import { useRef, type CSSProperties, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import './console.css'

export function Command({ text }: { text: string }) {
  const prompt = useRef<HTMLParagraphElement>(null)
  const visible = useInView(prompt, { once: true })
  const rhythm = {
    '--letters': Math.max(1, text.length),
    '--duration': Math.min(500, 300 + text.length * 11) + 'ms',
  } as CSSProperties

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
