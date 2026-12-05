import { ACHIEVEMENT_BY_ID } from '../achievements'
import { useTodos } from '../context/useTodos'
import Celebration from './Celebration'
import Medallion from './Medallion'

interface StreakSplash {
  title: string
  message: string
  /** Two colours from the milestone's own world: the medallion's enamel and the confetti. */
  colors: [string, string]
  /** How much confetti: bigger milestones get more. */
  confetti: number
}

/** One unique splash per streak milestone, keyed by its number of days. */
const SPLASHES: Record<number, StreakSplash> = {
  1: {
    title: 'Perfect day',
    message: 'You finished everything you planned. Every great streak starts with day one.',
    colors: ['#3ddc97', '#2bc4c4'],
    confetti: 45,
  },
  2: {
    title: 'Two in a row',
    message: "Back-to-back perfect days. You're building a habit, don't stop now.",
    colors: ['#ffb547', '#ff6b3d'],
    confetti: 55,
  },
  3: {
    title: 'Hat trick',
    message: "Three perfect days straight. That's not luck anymore, that's momentum.",
    colors: ['#ffe259', '#ffa751'],
    confetti: 65,
  },
  5: {
    title: 'High five',
    message: "Five days of getting everything done. Up top, you've earned it.",
    colors: ['#ff8fb1', '#ff5e8a'],
    confetti: 75,
  },
  7: {
    title: 'One full week',
    message: 'Seven days, zero unfinished tasks. A whole week of keeping your word to yourself.',
    colors: ['#4fa8ff', '#6f7bff'],
    confetti: 85,
  },
  14: {
    title: 'Two strong weeks',
    message: 'Fourteen days in a row. This is what real consistency looks like.',
    colors: ['#c49bff', '#7b5cff'],
    confetti: 95,
  },
  30: {
    title: 'One month streak',
    message: 'Thirty perfect days. This habit is officially part of who you are.',
    colors: ['#ffcf6b', '#e8913a'],
    confetti: 110,
  },
  60: {
    title: 'Two months of gold',
    message: "Sixty days without missing a beat. You're in a league of your own.",
    colors: ['#ffe08a', '#ffb800'],
    confetti: 120,
  },
  90: {
    title: 'Quarter-year champion',
    message: 'Ninety days in a row, a whole season of discipline. This is how champions are made.',
    colors: ['#5eead4', '#22c55e'],
    confetti: 135,
  },
  180: {
    title: 'Half a year, flawless',
    message: '180 perfect days. Rare, brilliant and unbreakable, just like a diamond.',
    colors: ['#a5f3fc', '#60a5fa'],
    confetti: 150,
  },
  365: {
    title: 'One year. Legendary',
    message: 'You finished every single thing you planned, every day, for an entire year. All hail the king of consistency.',
    colors: ['#ffd700', '#c084fc'],
    confetti: 180,
  },
}

/** Full-screen congratulation when a streak milestone is reached. */
export default function StreakCelebration() {
  const { streakSplash, closeStreakSplash } = useTodos()
  const achievement = streakSplash ? ACHIEVEMENT_BY_ID.get(streakSplash) : undefined
  const splash = achievement?.target ? SPLASHES[achievement.target] : undefined
  if (!achievement || !splash) return null

  return (
    <Celebration
      key={achievement.id}
      variant="streak"
      icon={<Medallion achievement={achievement} unlocked size={112} tint={splash.colors[1]} />}
      label={`Streak milestone · ${achievement.title}`}
      title={splash.title}
      colors={splash.colors}
      confettiCount={splash.confetti}
      duration={6000}
      onClose={closeStreakSplash}
    >
      {splash.message}
    </Celebration>
  )
}
