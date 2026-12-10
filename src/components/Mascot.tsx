import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDays, formatShort, relativeLabel, todayKey, type DateKey } from '../dates'
import { useTodos } from '../context/useTodos'
import { getLang, useT } from '../i18n'
import {
  ACCEPT,
  MAX_FILE_MB,
  MAX_FILES,
  deleteTopicFiles,
  fileType,
  readTopics,
  requestStudyGuide,
  uploadTopicFiles,
  type GuideError,
} from '../studyGuides'
import { MAX_STUDY_DAYS, parseTopics, planStudy, studyWindow, type StudySession } from '../studyPlan'
import Owl from './Owl'
import StudyDays from './StudyDays'
import { GraduationCap } from './Icons'

type Step = 'form' | 'plan' | 'done'
type GuideState = null | 'starting' | { id: string } | { error: GuideError }
type FileError = GuideError | 'type' | 'size' | 'count' | 'upload'
interface Upload {
  name: string
  path: string
}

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
  const [uploads, setUploads] = useState<Upload[]>([])
  const [reading, setReading] = useState(false)
  const [fileError, setFileError] = useState<FileError | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  /** Days the user can't study; the planner moves their sessions to the other days. */
  const [skip, setSkip] = useState<ReadonlySet<DateKey>>(() => new Set())
  const [pickingDays, setPickingDays] = useState(false)

  const topics = useMemo(() => parseTopics(topicsText), [topicsText])
  const windowDays = useMemo(() => studyWindow(testDate, today), [testDate, today])
  const plan = useMemo(() => planStudy(topics, testDate, today, skip), [topics, testDate, today, skip])
  const daysOff = windowDays.filter((d) => skip.has(d)).length
  const counts = useMemo(() => {
    const byDay = new Map<DateKey, number>()
    for (const s of plan) if (s.kind !== 'test') byDay.set(s.date, (byDay.get(s.date) ?? 0) + 1)
    return byDay
  }, [plan])
  const name = subject.trim()
  const title = (s: StudySession) => t.task(s.kind, name, s.topic ?? '')

  const days = useMemo(() => {
    const byDay = new Map<DateKey, StudySession[]>()
    for (const s of plan) byDay.set(s.date, [...(byDay.get(s.date) ?? []), s])
    return [...byDay]
  }, [plan])

  useEffect(() => {
    if (!open) return
    // Escape closes the day picker first, then Ollie.
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (pickingDays ? setPickingDays(false) : setOpen(false))
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, pickingDays])

  function toggleDay(date: DateKey) {
    setSkip((prev) => {
      const next = new Set(prev)
      if (!next.delete(date)) next.add(date)
      return next
    })
  }

  function start() {
    setStep('form')
    setOpen(true)
  }

  function makePlan(e: FormEvent) {
    e.preventDefault()
    if (plan.length) setStep('plan')
  }

  /** Uploads the picked files and has Ollie fill in the topics (and subject) from them. */
  async function pickFiles(e: ChangeEvent<HTMLInputElement>) {
    const picked = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!picked.length) return
    setFileError(null)
    if (uploads.length + picked.length > MAX_FILES) return setFileError('count')
    if (picked.some((f) => !fileType(f))) return setFileError('type')
    if (picked.some((f) => f.size > MAX_FILE_MB * 1024 * 1024)) return setFileError('size')

    setReading(true)
    const paths = await uploadTopicFiles(picked)
    if (!paths) {
      setReading(false)
      return setFileError('upload')
    }
    setUploads((prev) => [...prev, ...picked.map((f, i) => ({ name: f.name, path: paths[i] }))])
    const found = await readTopics(paths, getLang())
    setReading(false)
    if ('error' in found) return setFileError(found.error)
    if (!subject.trim() && found.subject) setSubject(found.subject)
    setTopicsText((text) => {
      const have = new Set(parseTopics(text).map((x) => x.toLowerCase()))
      const extra = found.topics.filter((x) => !have.has(x.toLowerCase()))
      return [text.trim(), ...extra].filter(Boolean).join('\n')
    })
  }

  function removeUpload(path: string) {
    setUploads((prev) => prev.filter((u) => u.path !== path))
    deleteTopicFiles([path])
  }

  async function addToCalendar() {
    addTodos(plan.map((s) => ({ title: title(s), date: s.date })))
    setStep('done')
    // From here the files belong to the guide (the server deletes them when it's done), or aren't needed.
    const files = uploads.map((u) => u.path)
    setUploads([])
    if (!useAi) {
      deleteTopicFiles(files)
      return setGuide(null)
    }
    setGuide('starting')
    setGuide(await requestStudyGuide({ subject: name, testDate, topics, lang: getLang(), files }))
  }

  function go(path: string) {
    setOpen(false)
    reset()
    navigate(path)
  }

  function reset() {
    deleteTopicFiles(uploads.map((u) => u.path))
    setUploads([])
    setFileError(null)
    setSubject('')
    setTopicsText('')
    setTestDate(addDays(today, 7))
    setSkip(new Set())
    setPickingDays(false)
    setGuide(null)
    setStep('form')
  }

  const firstDay = plan[0]?.date
  const studyDays = days.length - 1
  const dateTooEarly = testDate <= today
  const startsLate = !dateTooEarly && addDays(today, MAX_STUDY_DAYS) < addDays(testDate, -1)

  const daysButton = (
    <button type="button" className="btn btn-soft mascot-days" onClick={() => setPickingDays(true)}>
      📅 {t.chooseDays}
      {daysOff > 0 && <span className="mascot-days-off">{t.daysOff(daysOff)}</span>}
    </button>
  )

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
                <div className="mascot-files">
                  <input
                    ref={fileInput}
                    type="file"
                    accept={ACCEPT}
                    multiple
                    hidden
                    onChange={pickFiles}
                  />
                  <button
                    type="button"
                    className="btn btn-soft mascot-upload"
                    onClick={() => fileInput.current?.click()}
                    disabled={reading || uploads.length >= MAX_FILES}
                  >
                    {reading ? t.reading : `📎 ${t.addFiles}`}
                  </button>
                  <small>{t.filesHint(MAX_FILES, MAX_FILE_MB)}</small>
                  {uploads.length > 0 && (
                    <ul className="mascot-chips">
                      {uploads.map((u) => (
                        <li key={u.path}>
                          <span>{u.name}</span>
                          <button type="button" onClick={() => removeUpload(u.path)} aria-label={t.removeFile(u.name)}>
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {fileError && <p className="mascot-file-error">{t.fileErrors[fileError]}</p>}
                </div>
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
                {topics.length > 0 && !dateTooEarly && daysButton}
                <button className="btn btn-primary mascot-btn" type="submit" disabled={!plan.length || reading}>
                  {t.makePlan}
                </button>
                <button type="button" className="btn btn-soft mascot-guides" onClick={() => go('/study')}>
                  <GraduationCap /> {t.myGuides}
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
                {daysButton}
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

          {pickingDays && (
            <StudyDays
              days={windowDays}
              testDate={testDate}
              skip={skip}
              counts={counts}
              onToggle={toggleDay}
              onReset={() => setSkip(new Set())}
              onClose={() => setPickingDays(false)}
            />
          )}
        </>
      )}
    </>
  )
}
