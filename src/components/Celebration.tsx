import { useEffect, useState } from 'react'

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

export default function Celebration({ onClose }: { onClose: () => void }) {
  const [confetti] = useState(makeConfetti)

  useEffect(() => {
    const timer = setTimeout(onClose, 4500)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="celebration" onClick={onClose} role="dialog" aria-live="assertive" aria-label="All tasks done">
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
        <div className="splash-icon" aria-hidden="true">🎉</div>
        <h2 className="splash-title">Great job, you did everything you planned!</h2>
        <p className="splash-sub">Every task for this day is done. Enjoy the rest of it.</p>
        <span className="splash-hint">Click anywhere to close</span>
      </div>
    </div>
  )
}
