import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatShort } from '../dates'
import { useT } from '../i18n'
import { deleteStudyGuide, getStudyGuide, listStudyGuides, type StudyGuide } from '../studyGuides'
import Owl from '../components/Owl'
import { ChevronLeft, Trash } from '../components/Icons'

const POLL_MS = 4000

/** All of Ollie's study guides, newest first. */
export function StudyGuidesPage() {
  const t = useT().studyGuides
  const [guides, setGuides] = useState<StudyGuide[] | null | undefined>(undefined)

  useEffect(() => {
    let alive = true
    let timer: number | undefined
    const load = async () => {
      const list = await listStudyGuides()
      if (!alive) return
      setGuides(list)
      if (list?.some((g) => g.status === 'pending')) timer = window.setTimeout(load, POLL_MS)
    }
    load()
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <section className="page">
      <header className="day-header">
        <div>
          <div className="eyebrow">{t.eyebrow}</div>
          <h1>{t.title}</h1>
        </div>
      </header>

      {guides === undefined ? null : !guides?.length ? (
        <div className="empty study-empty">
          <Owl size={72} />
          <p className="empty-title">{guides === null ? t.loadError : t.emptyTitle}</p>
          {guides !== null && <p>{t.emptyText}</p>}
        </div>
      ) : (
        <ul className="study-list">
          {guides.map((g) => (
            <li key={g.id}>
              <Link to={`/study/${g.id}`} className="study-row">
                <span className="study-row-main">
                  <span className="study-row-title">{g.subject || t.untitled}</span>
                  <span className="study-row-sub">
                    {t.testOn(formatShort(g.test_date))} · {t.topicCount(g.topics.length)}
                  </span>
                </span>
                <span className={`study-status is-${g.status}`}>{t.status[g.status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** One study guide: an overview, then a card per topic with key points, an example and practice questions. */
export function StudyGuidePage() {
  const t = useT().studyGuides
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [guide, setGuide] = useState<StudyGuide | null | undefined>(undefined)

  useEffect(() => {
    let alive = true
    let timer: number | undefined
    const load = async () => {
      const g = await getStudyGuide(id)
      if (!alive) return
      setGuide(g)
      if (g?.status === 'pending') timer = window.setTimeout(load, POLL_MS)
    }
    load()
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [id])

  async function remove() {
    if (!guide || !window.confirm(t.confirmDelete)) return
    await deleteStudyGuide(guide.id)
    navigate('/study')
  }

  if (guide === undefined) return <section className="page" />

  const content = guide?.content

  return (
    <section className="page">
      <Link to="/study" className="study-back">
        <ChevronLeft /> {t.all}
      </Link>

      {!guide ? (
        <div className="empty">
          <p className="empty-title">{t.notFound}</p>
        </div>
      ) : (
        <>
          <header className="day-header">
            <div>
              <div className="eyebrow">{t.testOn(formatShort(guide.test_date))}</div>
              <h1>{guide.subject || t.untitled}</h1>
            </div>
            <button type="button" className="btn btn-soft study-delete" onClick={remove} aria-label={t.delete} title={t.delete}>
              <Trash />
            </button>
          </header>

          {guide.status === 'pending' && (
            <div className="empty study-empty">
              <span className="study-thinking"><Owl size={72} /></span>
              <p className="empty-title">{t.writingTitle}</p>
              <p>{t.writingText}</p>
            </div>
          )}

          {(guide.status === 'failed' || (guide.status === 'ready' && !content)) && (
            <div className="empty study-empty">
              <Owl size={72} />
              <p className="empty-title">{t.failedTitle}</p>
              <p>{t.failedText}</p>
            </div>
          )}

          {guide.status === 'ready' && content && (
            <>
              <div className="study-callout">
                <Owl size={44} mood="wink" />
                <p>{content.overview}</p>
              </div>

              {content.topics.map((topic, i) => (
                <article key={i} className="study-topic">
                  <h2>
                    <span className="study-topic-num">{i + 1}</span>
                    {topic.name}
                  </h2>
                  <p className="study-summary">{topic.summary}</p>

                  <h3>{t.keyPoints}</h3>
                  <ul className="study-points">
                    {topic.keyPoints.map((p, j) => <li key={j}>{p}</li>)}
                  </ul>

                  {topic.example && (
                    <>
                      <h3>{t.example}</h3>
                      <p className="study-example">{topic.example}</p>
                    </>
                  )}

                  <h3>{t.practice}</h3>
                  <ol className="study-practice">
                    {topic.practice.map((q, j) => (
                      <li key={j}>
                        <p>{q.question}</p>
                        <details>
                          <summary>{t.showAnswer}</summary>
                          <p>{q.answer}</p>
                        </details>
                      </li>
                    ))}
                  </ol>
                </article>
              ))}

              {content.tips.length > 0 && (
                <article className="study-topic">
                  <h2>{t.tips}</h2>
                  <ul className="study-points">
                    {content.tips.map((tip, j) => <li key={j}>{tip}</li>)}
                  </ul>
                </article>
              )}

              <p className="study-note">{t.aiNote}</p>
            </>
          )}
        </>
      )}
    </section>
  )
}
