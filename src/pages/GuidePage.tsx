import { useT } from '../i18n'
import { GUIDE_ART } from '../components/GuideArt'

/** A visual tour of the app's features: one picture and a short note per feature. */
export default function GuidePage() {
  const t = useT().guide

  return (
    <section className="page">
      <header className="day-header">
        <div>
          <div className="eyebrow">{t.eyebrow}</div>
          <h1>{t.title}</h1>
        </div>
      </header>
      <p className="guide-intro">{t.intro}</p>

      <div className="guide-grid">
        {t.cards.map(([title, body], i) => {
          const Art = GUIDE_ART[i]
          return (
            <article key={title} className="guide-card">
              <div className="guide-pic">{Art && <Art />}</div>
              <h2 className="guide-card-title">{title}</h2>
              <p className="guide-card-body">{body}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
