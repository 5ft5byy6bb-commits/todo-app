import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type Phase = 'idle' | 'opening' | 'done'

const today = () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

/**
 * Opening screen shown on every load: the wordmark alone on the night-time desk.
 * Clicking it zooms through the violet full stop into the app underneath.
 */
export default function Intro({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [origin, setOrigin] = useState({ x: '50%', y: '50%' })
  const dotRef = useRef<HTMLSpanElement>(null)

  function open() {
    if (phase !== 'idle') return
    // The reveal opens out of the violet dot, wherever it sits on screen.
    const r = dotRef.current?.getBoundingClientRect()
    if (r) setOrigin({ x: `${r.left + r.width / 2}px`, y: `${r.top + r.height / 2}px` })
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

  function finish() {
    setPhase('done')
    // Hand focus to the task field on devices with a mouse, like the app does on its own.
    if (window.matchMedia('(hover: hover)').matches) {
      document.querySelector<HTMLInputElement>('.add-input')?.focus()
    }
  }

  const style = { '--x': origin.x, '--y': origin.y } as CSSProperties

  return (
    <>
      <div className={`intro-stage is-${phase}`} inert={phase === 'idle'}>
        {children}
      </div>

      {phase !== 'done' && (
        <div
          className={`intro is-${phase}`}
          style={style}
          onAnimationEnd={(e) => e.target === e.currentTarget && phase === 'opening' && finish()}
        >
          <div className="intro-glow" aria-hidden="true" />
          <div className="intro-center">
            <p className="intro-date">{today()}</p>
            <button className="intro-logo" onClick={open} aria-label="Open Todo">
              <span className="wordmark intro-wordmark">
                Todo
                <span ref={dotRef} className="intro-dot" />
              </span>
            </button>
            <p className="intro-hint">
              <span className="intro-hint-line" />
              <span className="hint-desktop">Click the logo to begin</span>
              <span className="hint-touch">Tap the logo to begin</span>
              <span className="intro-hint-line" />
            </p>
          </div>
        </div>
      )}
    </>
  )
}
