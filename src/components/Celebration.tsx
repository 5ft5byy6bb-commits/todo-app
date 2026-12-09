import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useT } from '../i18n'

// Violet ink, silver and a little blue: the app's own colours, never a rainbow.
const COLORS = ['#8b7bff', '#b9b1ff', '#e4e3ec', '#9c9aaa', '#4fa8ff']

function makeConfetti(count: number, palette: string[]) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.8,
    duration: 2.6 + Math.random() * 1.8,
    drift: (Math.random() - 0.5) * 160,
    spin: (Math.random() - 0.5) * 900,
    color: palette[i % palette.length],
    size: 3 + Math.random() * 4,
  }))
}

interface Props {
  icon: ReactNode
  title: string
  children: ReactNode
  /** Small label above the title, e.g. "Streak milestone". */
  label?: string
  /** How long it stays before closing by itself, in ms. */
  duration?: number
  variant?: 'default' | 'streak'
  /** Two theme colours for the streak variant; also used for the confetti. */
  colors?: [string, string]
  confettiCount?: number
  onClose: () => void
}

/** Full-screen splash with confetti. Closes on click, Escape, or after `duration`. */
export default function Celebration({
  icon,
  title,
  children,
  label,
  duration = 4500,
  variant = 'default',
  colors,
  confettiCount = 70,
  onClose,
}: Props) {
  const t = useT()
  // A milestone's own colours plus silver, or the app's violet and silver.
  const [confetti] = useState(() => makeConfetti(confettiCount, colors ? [...colors, '#e4e3ec', '#9c9aaa'] : COLORS))
  const themeStyle = colors ? ({ '--c1': colors[0], '--c2': colors[1] } as React.CSSProperties) : undefined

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
    <div
      className={`celebration is-${variant}`}
      style={themeStyle}
      onClick={onClose}
      role="dialog"
      aria-live="assertive"
      aria-label={title}
    >
      <div className="confetti" aria-hidden="true">
        {confetti.map((c) => (
          <span
            key={c.id}
            style={
              {
                left: `${c.left}%`,
                width: c.size,
                height: c.size * 0.4,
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
        <span className="splash-hint">{t.celebration.closeHint}</span>
      </div>
    </div>
  )
}
