import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="page">
      <div className="empty">
        <p className="empty-title">Page not found</p>
        <p>
          That page doesn't exist. <Link to="/">Back to today</Link>
        </p>
      </div>
    </section>
  )
}
