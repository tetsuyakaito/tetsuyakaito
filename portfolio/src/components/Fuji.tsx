import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { landscape } from './landscape'

export function Fuji() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  const [paused, setPaused] = useState(false)
  const still = paused || !!reduced

  useEffect(() => {
    const el = canvas.current!
    let scene: ReturnType<typeof landscape>
    let inView = false
    let raf = 0
    let last = 0
    let x = 0, y = 0, tx = 0, ty = 0
    function frame(now: number) {
      if (now - last >= 64) {
        last = now
        x += (tx - x) * .18
        y += (ty - y) * .18
        scene?.paint(now / 1000, x, y)
      }
      raf = requestAnimationFrame(frame)
    }
    function schedule() {
      cancelAnimationFrame(raf)
      if (!still && !document.hidden && inView) raf = requestAnimationFrame(frame)
    }
    function point(event: PointerEvent) {
      const box = el.getBoundingClientRect()
      tx = (event.clientX - box.left) / box.width - .5
      ty = (event.clientY - box.top) / box.height - .5
    }
    function reset() { tx = ty = 0 }
    const observer = new IntersectionObserver(([item]) => {
      inView = item.isIntersecting
      schedule()
    })
    const resize = new ResizeObserver(() => {
      scene = landscape(el)
      scene?.paint(0, 0, 0)
    })
    observer.observe(el)
    resize.observe(el)
    document.addEventListener('visibilitychange', schedule)
    el.addEventListener('pointermove', point)
    el.addEventListener('pointerleave', reset)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      el.removeEventListener('pointermove', point)
      el.removeEventListener('pointerleave', reset)
    }
  }, [still])

  return (
    <figure className="fuji">
      <canvas role="img" ref={canvas} aria-label="An ASCII landscape of snow-covered Mount Fuji, a vermilion sun, and reflections on a lake." />
      <figcaption>
        <span lang="ja">富士山</span><span>Mount Fuji</span><span className="fig-rule" />
        <span>ASCII study 01</span>
        {!reduced && <button type="button" onClick={() => setPaused(value => !value)}
          aria-label={paused ? 'Play landscape animation' : 'Pause landscape animation'}>
          {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
        </button>}
      </figcaption>
    </figure>
  )
}
