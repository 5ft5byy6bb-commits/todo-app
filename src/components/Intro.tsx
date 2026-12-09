import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { locale, useT } from '../i18n'

type Phase = 'idle' | 'opening' | 'done'

const today = () => new Date().toLocaleDateString(locale(), { weekday: 'long', month: 'long', day: 'numeric' })

/** How long the dive into the letter takes, in ms. */
const DURATION = 1500
/** How far the word is magnified at the end of the dive. */
const MAX_SCALE = 90
/** Where the hole of the "o" sits, and how big it is, in em of the wordmark. */
const COUNTER_Y = 0.24 // above the baseline
const COUNTER_R = 0.085

// Slow start, then rushing in: the zoom speeds up like a camera pushing forward.
const easeIn = (t: number) => t * t * t

/**
 * Opening screen shown on every load: the wordmark alone on the night-time desk.
 * Clicking it dives into the "o" of the word, whose hole opens onto the app underneath.
 */
export default function Intro({ children }: { children: ReactNode }) {
  const t = useT()
  const [phase, setPhase] = useState<Phase>('idle')
  const [target, setTarget] = useState({ x: 0, y: 0, r: 0 })
  const overlayRef = useRef<HTMLDivElement>(null)
  const letterRef = useRef<HTMLSpanElement>(null)
  const baselineRef = useRef<HTMLSpanElement>(null)

  function open() {
    if (phase !== 'idle') return
    // Aim at the middle of the hole in the "o", wherever the word sits on screen.
    const letter = letterRef.current?.getBoundingClientRect()
    const baseline = baselineRef.current?.getBoundingClientRect().top
    const em = letterRef.current ? parseFloat(getComputedStyle(letterRef.current).fontSize) : 0
    if (letter && baseline !== undefined && em) {
      // The box is narrowed by the word's -0.03em letter-spacing; add it back to find the glyph's middle.
      setTarget({ x: letter.left + (letter.width + 0.03 * em) / 2, y: baseline - COUNTER_Y * em, r: COUNTER_R * em })
    }
    setPhase('opening')
  }

  // Enter or Space opens it too, without having to tab to the logo first.
  useEffect(() => {
    if (phase !== 'idle') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // The dive: magnify the word around the "o" and widen the window through it in step,
  // so the app is always seen exactly through the letter's hole.
  useEffect(() => {
    if (phase !== 'opening') return
    const el = overlayRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    let frame = 0
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      const t = Math.min((now - start) / DURATION, 1)
      const scale = Math.exp(Math.log(MAX_SCALE) * easeIn(t))
      el.style.setProperty('--s', String(scale))
      el.style.setProperty('--r', `${target.r * scale}px`)
      if (t < 1) frame = requestAnimationFrame(tick)
      else finish()
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, target.r])

  function finish() {
    setPhase('done')
    // Hand focus to the task field on devices with a mouse, like the app does on its own.
    if (window.matchMedia('(hover: hover)').matches) {
      document.querySelector<HTMLInputElement>('.add-input')?.focus()
    }
  }

  const style = { '--x': `${target.x}px`, '--y': `${target.y}px` } as CSSProperties

  return (
    <>
      <div className={`intro-stage is-${phase}`} style={style} inert={phase === 'idle'}>
        {children}
      </div>

      {phase !== 'done' && (
        <div ref={overlayRef} className={`intro is-${phase}`} style={style}>
          <div className="intro-glow" aria-hidden="true" />
          <div className="intro-center">
            <p className="intro-date">{today()}</p>
            <button className="intro-logo" onClick={open} aria-label={t.intro.open}>
              <span className="wordmark intro-wordmark">
                T<span ref={letterRef}>o</span>do
                <span className="intro-dot" />
                <span ref={baselineRef} className="intro-baseline" />
              </span>
            </button>
            <p className="intro-hint">
              <span className="intro-hint-line" />
              <span className="hint-desktop">{t.intro.clickHint}</span>
              <span className="hint-touch">{t.intro.tapHint}</span>
              <span className="intro-hint-line" />
            </p>
          </div>
        </div>
      )}
    </>
  )
}
