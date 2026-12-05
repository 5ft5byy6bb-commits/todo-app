import { useNavigate } from 'react-router-dom'
import { ACHIEVEMENT_BY_ID } from '../achievements'
import { useTodos } from '../context/useTodos'
import Medallion from './Medallion'

/** Pop-ups shown when an achievement unlocks. Click one to open the achievements page. */
export default function AchievementToasts() {
  const { toasts, dismissToast } = useTodos()
  const navigate = useNavigate()

  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => {
        const a = ACHIEVEMENT_BY_ID.get(t.achievementId)
        if (!a) return null
        return (
          <button
            key={t.key}
            className="toast"
            onClick={() => {
              dismissToast(t.key)
              navigate('/achievements')
            }}
          >
            <Medallion achievement={a} unlocked size={44} />
            <span className="toast-text">
              <span className="toast-label">Achievement unlocked</span>
              <span className="toast-title">{a.title}</span>
              <span className="toast-desc">{a.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
