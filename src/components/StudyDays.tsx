import { formatLong, formatMonth, fromKey, type DateKey } from '../dates'
import { useT } from '../i18n'

interface Props {
  /** The days studying could happen on, in order (see studyWindow). */
  days: DateKey[]
  testDate: DateKey
  skip: ReadonlySet<DateKey>
  /** How many study sessions the current plan puts on each day. */
  counts: ReadonlyMap<DateKey, number>
  onToggle: (date: DateKey) => void
  onReset: () => void
  onClose: () => void
}

/** Monday-first column of a day, 0 to 6. */
const column = (key: DateKey) => (fromKey(key).getDay() + 6) % 7

/**
 * A small calendar of the days until the test. Tapping a day turns it off (or back on);
 * the planner then spreads that day's topics over the days that are left.
 */
export default function StudyDays({ days, testDate, skip, counts, onToggle, onReset, onClose }: Props) {
  const t = useT().mascot
  const weekdays = useT().calendar.weekdays
  const free = days.filter((d) => !skip.has(d)).length
  const off = days.length - free
  const first = days[0] ?? testDate
  const blanks = Array.from({ length: column(first) })
  const month = (key: DateKey) => formatMonth(fromKey(key).getFullYear(), fromKey(key).getMonth())
  const months = month(first) === month(testDate) ? month(first) : `${month(first)} – ${month(testDate)}`

  return (
    <>
      <div className="days-backdrop" onClick={onClose} />
      <div className="days-panel" role="dialog" aria-modal="true" aria-labelledby="days-title">
        <div className="days-head">
          <h2 id="days-title">{t.daysTitle}</h2>
          <button type="button" className="mascot-close" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        </div>
        <p className="days-hint">{free === 1 && days.length > 1 ? t.daysLast : t.daysHint}</p>
        <p className="days-month">{months}</p>

        <div className="days-grid">
          {weekdays.map((w) => (
            <span key={w} className="days-weekday">
              {w}
            </span>
          ))}
          {blanks.map((_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {days.map((date) => {
            const isOff = skip.has(date)
            const n = counts.get(date) ?? 0
            return (
              <button
                key={date}
                type="button"
                className={`days-cell ${isOff ? 'is-off' : ''}`}
                aria-pressed={!isOff}
                aria-label={`${formatLong(date)}, ${isOff ? t.dayOff : t.daySessions(n)}`}
                title={isOff ? t.dayOff : t.daySessions(n)}
                // The last free day can't be turned off: there'd be nowhere left to study.
                disabled={!isOff && free === 1}
                onClick={() => onToggle(date)}
              >
                <span className="days-date">{fromKey(date).getDate()}</span>
                <span className="days-count">{isOff ? t.dayOff : n || '·'}</span>
              </button>
            )
          })}
          <div className="days-cell is-test" aria-label={`${formatLong(testDate)}, ${t.testDay}`}>
            <span className="days-date">{fromKey(testDate).getDate()}</span>
            <span className="days-count">{t.testDay}</span>
          </div>
        </div>

        <div className="mascot-actions">
          <button type="button" className="btn btn-soft" onClick={onReset} disabled={off === 0}>
            {t.daysReset}
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {t.daysDone}
          </button>
        </div>
      </div>
    </>
  )
}
