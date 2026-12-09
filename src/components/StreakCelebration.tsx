import { ACHIEVEMENT_BY_ID } from '../achievements'
import { useTodos } from '../context/useTodos'
import Celebration from './Celebration'
import { useT } from '../i18n'

// The words for each splash are in i18n.ts (streakSplashes).
interface StreakSplash {
  /** Two colours from the milestone's own world: the icon tile and the confetti. */
  colors: [string, string]
  /** How much confetti: bigger milestones get more. */
  confetti: number
}

/** One unique splash per streak milestone, keyed by its number of days. */
const SPLASHES: Record<number, StreakSplash> = {
  1: {
    colors: ['#3ddc97', '#2bc4c4'],
    confetti: 45,
  },
  2: {
    colors: ['#ffb547', '#ff6b3d'],
    confetti: 55,
  },
  3: {
    colors: ['#ffe259', '#ffa751'],
    confetti: 65,
  },
  5: {
    colors: ['#ff8fb1', '#ff5e8a'],
    confetti: 75,
  },
  7: {
    colors: ['#4fa8ff', '#6f7bff'],
    confetti: 85,
  },
  14: {
    colors: ['#c49bff', '#7b5cff'],
    confetti: 95,
  },
  30: {
    colors: ['#ffcf6b', '#e8913a'],
    confetti: 110,
  },
  60: {
    colors: ['#ffe08a', '#ffb800'],
    confetti: 120,
  },
  90: {
    colors: ['#5eead4', '#22c55e'],
    confetti: 135,
  },
  180: {
    colors: ['#a5f3fc', '#60a5fa'],
    confetti: 150,
  },
  365: {
    colors: ['#ffd700', '#c084fc'],
    confetti: 180,
  },
}

/** Full-screen congratulation when a streak milestone is reached. */
export default function StreakCelebration() {
  const { streakSplash, closeStreakSplash } = useTodos()
  const t = useT()
  const achievement = streakSplash ? ACHIEVEMENT_BY_ID.get(streakSplash) : undefined
  const splash = achievement?.target ? SPLASHES[achievement.target] : undefined
  const words = achievement?.target ? t.streakSplashes[achievement.target] : undefined
  if (!achievement || !splash || !words) return null

  return (
    <Celebration
      key={achievement.id}
      variant="streak"
      icon={achievement.icon}
      label={t.streakLabel(t.achievement(achievement).title)}
      title={words[0]}
      colors={splash.colors}
      confettiCount={splash.confetti}
      duration={6000}
      onClose={closeStreakSplash}
    >
      {words[1]}
    </Celebration>
  )
}
