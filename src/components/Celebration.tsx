import { useEffect, useRef, useState, type ReactNode } from 'react'

const COLORS = ['#8b7bff', '#4fa8ff', '#3ddc97', '#ffb547', '#ff6b7a', '#f5f5ff']

function makeConfetti() {
  return Array.from({ length: 70 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    duration: 2.2 + Math.random() * 1.6,
    drift: (Math.random() - 0.5) * 200,
    spin: (Math.random() - 0.5) * 1440,
    color: COLORS[i % COLORS.length],
    size: 6 + Math.random() * 6,
  }))
}

interface Props {
  icon: string
  title: string
  children: ReactNode
  /** Small label above the title, e.g. "Streak milestone". */
  label?: string
  /** How long it stays before closing by itself, in ms. */
  duration?: number
  variant?: 'default' | 'streak'
  onClose: () => void
}

/** Full-screen splash with confetti. Closes on click, Escape, or after `duration`. */
export default function Celebration({ icon, title, children, label, duration = 4500, variant = 'default', onClose }: Props) {
  const [confetti] = useState(makeConfetti)

  // Keep the latest onClose without restarting the timer when the parent re-renders.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const close = () => onCloseRef.current()
    const timer = setTimeout(close, duration)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [duration])

  return (
    <div className={`celebration is-${variant}`} onClick={onClose} role="dialog" aria-live="assertive" aria-label={title}>
      <div className="confetti" aria-hidden="true">
        {confetti.map((c) => (
          <span
            key={c.id}
            style={
              {
                left: `${c.left}%`,
                width: c.size,
                height: c.size * 0.45,
                background: c.color,
                animationDelay: `${c.delay}s`,
                animationDuration: `${c.duration}s`,
                '--drift': `${c.drift}px`,
                '--spin': `${c.spin}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="splash">
        <div className="splash-icon" aria-hidden="true">{icon}</div>
        {label && <div className="splash-label">{label}</div>}
        <h2 className="splash-title">{title}</h2>
        <p className="splash-sub">{children}</p>
        <span className="splash-hint">Click anywhere to close</span>
      </div>
    </div>
  )
}
