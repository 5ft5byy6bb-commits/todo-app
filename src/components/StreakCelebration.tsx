import { ACHIEVEMENT_BY_ID } from '../achievements'
import { useTodos } from '../context/useTodos'
import Celebration from './Celebration'

/** "1-day", "1-week", "3-month", "1-year" … */
function streakName(days: number) {
  if (days === 365) return '1-year'
  if (days >= 30 && days % 30 === 0) return `${days / 30}-month`
  if (days >= 7 && days % 7 === 0) return `${days / 7}-week`
  return `${days}-day`
}

function message(days: number) {
  if (days === 1) return 'Congratulations on your first perfect day! Finish everything again tomorrow to start a streak.'
  if (days === 365) return 'A whole year of perfect days in a row. That is truly legendary. Congratulations!'
  return `Congratulations, you finished every task for ${days} days in a row. Keep the streak going!`
}

/** Full-screen congratulation when a streak milestone is reached. */
export default function StreakCelebration() {
  const { streakSplash, closeStreakSplash } = useTodos()
  const achievement = streakSplash ? ACHIEVEMENT_BY_ID.get(streakSplash) : undefined
  if (!achievement?.target) return null

  const days = achievement.target
  return (
    <Celebration
      key={achievement.id}
      variant="streak"
      icon={achievement.icon}
      label={`Streak milestone · ${achievement.title}`}
      title={days === 1 ? 'Perfect day!' : `${streakName(days)} streak!`}
      duration={6000}
      onClose={closeStreakSplash}
    >
      {message(days)}
    </Celebration>
  )
}
