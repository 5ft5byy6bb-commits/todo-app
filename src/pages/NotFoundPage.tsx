import { Link } from 'react-router-dom'
import { useT } from '../i18n'

export default function NotFoundPage() {
  const t = useT().notFound
  return (
    <section className="page">
      <div className="empty">
        <p className="empty-title">{t.title}</p>
        <p>
          {t.text} <Link to="/">{t.back}</Link>
        </p>
      </div>
    </section>
  )
}
