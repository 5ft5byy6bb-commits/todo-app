import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDays, type DateKey } from '../dates'

export type SwipeDirection = 'next' | 'prev'

/** Touches that start here are left alone: typing, the calendar overlay, and the screen edges (browser back/forward). */
const IGNORE = 'input, textarea, .mobile-cal, .mobile-backdrop, .mobile-bar, .tabbar, .mascot-panel, .mascot-backdrop, .mascot-fab'
const EDGE = 24
const MIN_DISTANCE = 60
const MAX_TIME = 700

/** On touch screens, swiping left goes to the next day and swiping right to the previous one. */
export function useSwipeDays(date: DateKey) {
  const navigate = useNavigate()

  useEffect(() => {
    let start: { x: number; y: number; t: number } | null = null

    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0]
      const target = e.target as Element | null
      const nearEdge = touch.clientX < EDGE || touch.clientX > window.innerWidth - EDGE
      start = e.touches.length === 1 && !nearEdge && !target?.closest(IGNORE)
        ? { x: touch.clientX, y: touch.clientY, t: Date.now() }
        : null
    }

    const onEnd = (e: TouchEvent) => {
      if (!start) return
      const touch = e.changedTouches[0]
      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y
      const quick = Date.now() - start.t < MAX_TIME
      start = null
      // Mostly sideways, so scrolling the list never counts as a swipe.
      if (!quick || Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return
      const direction: SwipeDirection = dx < 0 ? 'next' : 'prev'
      navigate(`/day/${addDays(date, direction === 'next' ? 1 : -1)}`, { state: { swipe: direction } })
    }

    const onCancel = () => (start = null)

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    window.addEventListener('touchcancel', onCancel, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onCancel)
    }
  }, [date, navigate])
}
