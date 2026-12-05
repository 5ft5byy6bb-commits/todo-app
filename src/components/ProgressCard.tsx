import { useEffect, useState } from 'react'
import type { DateKey } from '../dates'
import { useTodos } from '../context/useTodos'
import type { Achievement } from '../achievements'
import Celebration from './Celebration'
import Medallion from './Medallion'

const AFFIRMATIONS = [
  'Good job',
  'Keep it up',
  'Nice work',
  "You're on a roll",
  'One step closer',
  'Well done',
  'Crushing it',
  'Great progress',
  'Look at you go',
  'Momentum',
]

// The seal shown when a whole day is done.
const DAY_SEAL: Achievement = { id: 'day-done', group: 'basics', icon: '✅', glyph: 'check', title: 'All done', description: '' }

function pickAffirmation(previous?: string) {
  const options = AFFIRMATIONS.filter((a) => a !== previous)
  return options[Math.floor(Math.random() * options.length)]
}

interface Props {
  date: DateKey
  done: number
  total: number
}

export default function ProgressCard({ date, done, total }: Props) {
  const { streakSplash } = useTodos()
  const progress = total ? Math.round((done / total) * 100) : 0
  const allDone = total > 0 && done === total

  const [prev, setPrev] = useState({ date, done })
  const [affirmation, setAffirmation] = useState<{ text: string; id: number } | null>(null)
  const [celebrate, setCelebrate] = useState(false)

  // React to a task being completed on this day (not to switching days or loading the page).
  if (prev.date !== date || prev.done !== done) {
    if (prev.date === date && done > prev.done) {
      setAffirmation({ text: pickAffirmation(affirmation?.text), id: (affirmation?.id ?? 0) + 1 })
      // A streak milestone reached by the same tick gets its own splash (in Layout) instead.
      if (allDone && !streakSplash) setCelebrate(true)
    }
    setPrev({ date, done })
  }

  useEffect(() => {
    if (!affirmation) return
    const timer = setTimeout(() => setAffirmation(null), 2600)
    return () => clearTimeout(timer)
  }, [affirmation])

  return (
    <>
      <div className={`progress-card ${allDone ? 'is-complete' : ''}`}>
        <div className="progress-text">
          <strong>{done}</strong> of {total} done
          {affirmation && (
            <span key={affirmation.id} className="affirmation" role="status">
              {affirmation.text}
            </span>
          )}
          <span className="progress-pct">{allDone ? 'All done' : `${progress}%`}</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>

      {celebrate && (
        <Celebration
          icon={<Medallion achievement={DAY_SEAL} unlocked size={96} />}
          title="Great job, you did everything you planned"
          onClose={() => setCelebrate(false)}
        >
          Every task for this day is done. Enjoy the rest of it.
        </Celebration>
      )}
    </>
  )
}
