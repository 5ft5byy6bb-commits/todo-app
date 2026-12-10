import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDays, formatShort, relativeLabel, todayKey, type DateKey } from '../dates'
import { useTodos } from '../context/useTodos'
import { getLang, useT } from '../i18n'
import { requestStudyGuide, type GuideError } from '../studyGuides'
import { MAX_STUDY_DAYS, parseTopics, planStudy, type StudySession } from '../studyPlan'
import Owl from './Owl'

type Step = 'form' | 'plan' | 'done'
type GuideState = null | 'starting' | { id: string } | { error: GuideError }

/**
 * Ollie the study owl. Feed it the topics of a test and it plans the study days
 * before it, then drops the plan into the calendar as tasks.
 */
export default function Mascot() {
  const t = useT().mascot
  const { addTodos } = useTodos()
  const navigate = useNavigate()
  const today = todayKey()

  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('form')
  const [subject, setSubject] = useState('')
  const [testDate, setTestDate] = useState<DateKey>(() => addDays(todayKey(), 7))
  const [topicsText, setTopicsText] = useState('')
  const [useAi, setUseAi] = useState(true)
  const [guide, setGuide] = useState<GuideState>(null)

  const topics = useMemo(() => parseTopics(topicsText), [topicsText])
  const plan = useMemo(() => planStudy(topics, testDate, today), [topics, testDate, today])
  const name = subject.trim()
  const title = (s: StudySession) => t.task(s.kind, name, s.topic ?? '')

  const days = useMemo(() => {
    const byDay = new Map<DateKey, StudySession[]>()
    for (const s of plan) byDay.set(s.date, [...(byDay.get(s.date) ?? []), s])
    return [...byDay]
  }, [plan])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function start() {
    setStep('form')
    setOpen(true)
  }

  function makePlan(e: FormEvent) {
    e.preventDefault()
    if (plan.length) setStep('plan')
  }

  async function addToCalendar() {
    addTodos(plan.map((s) => ({ title: title(s), date: s.date })))
    setStep('done')
    if (!useAi) return setGuide(null)
    setGuide('starting')
    setGuide(await requestStudyGuide({ subject: name, testDate, topics, lang: getLang() }))
  }

  function go(path: string) {
    setOpen(false)
    reset()
    navigate(path)
  }

  function reset() {
    setSubject('')
    setTopicsText('')
    setTestDate(addDays(today, 7))
    setGuide(null)
    setStep('form')
  }

  const firstDay = plan[0]?.date
  const studyDays = days.length - 1
  const dateTooEarly = testDate <= today
  const startsLate = !dateTooEarly && addDays(today, MAX_STUDY_DAYS) < addDays(testDate, -1)

  const speech =
    step === 'form' ? t.hello : step === 'plan' ? t.planReady(plan.length - 1, studyDays) : t.added(name)

  return (
    <>
      {!open && (
        <button type="button" className="mascot-fab" onClick={start} aria-label={t.open} title={t.open}>
          <Owl size={48} />
        </button>
      )}

      {open && (
        <>
          <div className="mascot-backdrop" onClick={() => setOpen(false)} />
          <div className="mascot-panel" role="dialog" aria-modal="true" aria-label={t.name}>
            <div className="mascot-head">
              <Owl size={64} mood={step === 'done' ? 'wink' : 'happy'} />
              <div className="mascot-speech">
                <strong>{t.name}</strong>
                <p>{speech}</p>
              </div>
              <button type="button" className="mascot-close" onClick={() => setOpen(false)} aria-label={t.close}>
                ×
              </button>
            </div>

            {step === 'form' && (
              <form className="mascot-form" onSubmit={makePlan}>
                <label className="mascot-field">
                  <span>{t.subject}</span>
                  <input
                    className="mascot-input"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value.slice(0, 40))}
                    placeholder={t.subjectPlaceholder}
                  />
                </label>
                <label className="mascot-field">
                  <span>{t.date}</span>
                  <input
                    className="mascot-input"
                    type="date"
                    value={testDate}
                    min={addDays(today, 1)}
                    onChange={(e) => e.target.value && setTestDate(e.target.value)}
                    required
                  />
                </label>
                <label className="mascot-field">
                  <span>{t.topics}</span>
                  <textarea
                    className="mascot-input mascot-topics"
                    value={topicsText}
                    onChange={(e) => setTopicsText(e.target.value)}
                    placeholder={t.topicsPlaceholder}
                    rows={5}
                  />
                </label>
                <label className="mascot-ai">
                  <input type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} />
                  <span>
                    <strong>✨ {t.useAi}</strong>
                    <small>{t.useAiHint}</small>
                  </span>
                </label>
                <p className="mascot-hint">
                  {dateTooEarly ? t.dateTooEarly : startsLate ? t.startsLate(MAX_STUDY_DAYS) : t.topicsHint(topics.length)}
                </p>
                <button className="btn btn-primary mascot-btn" type="submit" disabled={!plan.length}>
                  {t.makePlan}
                </button>
                <button type="button" className="mascot-link" onClick={() => go('/study')}>
                  {t.myGuides}
                </button>
              </form>
            )}

            {step === 'plan' && (
              <>
                <ol className="mascot-plan">
                  {days.map(([date, sessions]) => (
                    <li key={date}>
                      <div className="mascot-day">{relativeLabel(date) ?? formatShort(date)}</div>
                      <ul>
                        {sessions.map((s, i) => (
                          <li key={i} className={`mascot-task is-${s.kind}`}>{title(s)}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
                <div className="mascot-actions">
                  <button type="button" className="btn btn-soft" onClick={() => setStep('form')}>
                    {t.back}
                  </button>
                  <button type="button" className="btn btn-primary" onClick={addToCalendar}>
                    {t.addToCalendar}
                  </button>
                </div>
              </>
            )}

            {step === 'done' && guide && (
              <p className={`mascot-guide ${typeof guide === 'object' && 'error' in guide ? 'is-error' : ''}`}>
                {guide === 'starting' || 'id' in guide ? t.guideWriting : t.guideErrors[guide.error]}
              </p>
            )}

            {step === 'done' && (
              <div className="mascot-actions">
                <button type="button" className="btn btn-soft" onClick={reset}>
                  {t.another}
                </button>
                {guide && typeof guide === 'object' && 'id' in guide ? (
                  <button type="button" className="btn btn-primary" onClick={() => go(`/study/${guide.id}`)}>
                    {t.openGuide}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={guide === 'starting'}
                    onClick={() => firstDay && go(`/day/${firstDay}`)}
                  >
                    {t.showPlan}
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}
