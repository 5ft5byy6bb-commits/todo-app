import { useNavigate } from 'react-router-dom'
import { ACHIEVEMENT_BY_ID } from '../achievements'
import { useTodos } from '../context/useTodos'
import { useT } from '../i18n'

/** Pop-ups shown when an achievement unlocks. Click one to open the achievements page. */
export default function AchievementToasts() {
  const { toasts, dismissToast } = useTodos()
  const navigate = useNavigate()
  const tr = useT()

  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => {
        const a = ACHIEVEMENT_BY_ID.get(t.achievementId)
        if (!a) return null
        const text = tr.achievement(a)
        return (
          <button
            key={t.key}
            className="toast"
            onClick={() => {
              dismissToast(t.key)
              navigate('/achievements')
            }}
          >
            <span className="toast-icon" aria-hidden="true">{a.icon}</span>
            <span className="toast-text">
              <span className="toast-label">{tr.toast.unlocked}</span>
              <span className="toast-title">{text.title}</span>
              <span className="toast-desc">{text.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
