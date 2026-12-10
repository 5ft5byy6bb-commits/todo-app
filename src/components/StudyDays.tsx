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
 * A calendar of the days until the test, one block per month. Tapping a day turns it off
 * (or back on); the planner then spreads that day's topics over the days that are left.
 */
export default function StudyDays({ days, testDate, skip, counts, onToggle, onReset, onClose }: Props) {
  const tAll = useT()
  const t = tAll.mascot
  const weekdays = tAll.calendar.weekdays
  const off = days.filter((d) => skip.has(d)).length
  const allOff = days.length > 0 && off === days.length

  // The study days and the test, grouped by month (keys are "YYYY-MM").
  const months = new Map<string, DateKey[]>()
  for (const date of [...days, testDate]) {
    const key = date.slice(0, 7)
    months.set(key, [...(months.get(key) ?? []), date])
  }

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
        <p className={`days-hint ${allOff ? 'is-warn' : ''}`}>{allOff ? t.daysAllOff : t.daysHint}</p>

        <div className="days-months">
          {[...months].map(([key, dates]) => {
            const first = fromKey(dates[0])
            return (
              <section key={key} className="days-month">
                <h3>{formatMonth(first.getFullYear(), first.getMonth())}</h3>
                <div className="days-grid">
                  {weekdays.map((w) => (
                    <span key={w} className="days-weekday">
                      {w}
                    </span>
                  ))}
                  {Array.from({ length: column(dates[0]) }, (_, i) => (
                    <span key={`blank-${i}`} />
                  ))}
                  {dates.map((date) => {
                    if (date === testDate) {
                      return (
                        <div key={date} className="days-cell is-test" aria-label={`${formatLong(date)}, ${t.testDay}`}>
                          <span className="days-date">{fromKey(date).getDate()}</span>
                          <span className="days-count">{t.testDay}</span>
                        </div>
                      )
                    }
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
                        onClick={() => onToggle(date)}
                      >
                        <span className="days-date">{fromKey(date).getDate()}</span>
                        <span className="days-count">{isOff ? t.dayOff : n || '·'}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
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
