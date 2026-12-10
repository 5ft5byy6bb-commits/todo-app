/**
 * Small illustrations for the guide page: each is a stylised picture of one feature,
 * drawn with the app's own shapes so it reads the same in any language.
 */

import Owl from './Owl'

const CHECK = 'm-5 0.5 3.5 3.5 7-7'
const PLUS = 'M0 -7V7M-7 0H7'
const ARROW = 'M-6 0h12M3 -4l4 4-4 4'
const FLAME = 'M0 -8c.5 3 3.5 4.5 3.5 7.5a3.5 3.5 0 0 1-7 0c0-1.5.6-2.6 1.5-3.5.2 1.5 1 2.3 1.8 2.5C-1 -3.5-1 -5 0 -8z'

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 300 180" className="guide-art" role="img" aria-hidden="true">
      <rect x="1" y="1" width="298" height="178" rx="18" className="art-bg" />
      {children}
    </svg>
  )
}

/** Plan day by day: a calendar with one day picked. */
export function CalendarArt() {
  const cols = 7
  const x0 = 26
  const dx = 36
  const rows = [60, 88, 116, 144]
  const highlight = 17
  const dots = new Set([5, 11, 17, 23])
  return (
    <Frame>
      <rect x="26" y="22" width="78" height="11" rx="5.5" className="art-ink-2" />
      <circle cx="248" cy="27" r="10" className="art-chip" />
      <circle cx="274" cy="27" r="10" className="art-chip" />
      {Array.from({ length: cols }).map((_, c) => (
        <rect key={c} x={x0 + 4 + c * dx} y="44" width="16" height="5" rx="2.5" className="art-muted" />
      ))}
      {rows.map((y, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const i = r * cols + c
          const x = x0 + c * dx
          const hi = i === highlight
          return (
            <g key={i}>
              <rect x={x} y={y} width="24" height="22" rx="7" className={hi ? 'art-accent' : 'art-cell'} />
              <rect x={x + 6} y={y + 7} width="12" height="5" rx="2.5" className={hi ? 'art-on-accent' : 'art-muted'} />
              {dots.has(i) && <circle cx={x + 12} cy={y + 17} r="1.8" className={hi ? 'art-on-accent' : 'art-dot'} />}
            </g>
          )
        }),
      )}
    </Frame>
  )
}

/** Add a task and tick it off, progress fills up. */
export function TasksArt() {
  return (
    <Frame>
      <rect x="22" y="20" width="196" height="32" rx="10" className="art-cell" />
      <path d={PLUS} transform="translate(40 36) scale(0.8)" className="art-stroke-muted" />
      <rect x="58" y="32" width="96" height="8" rx="4" className="art-muted" />
      <rect x="230" y="20" width="48" height="32" rx="10" className="art-accent" />
      <path d={ARROW} transform="translate(254 36) scale(0.7)" className="art-stroke-on-accent" />

      <rect x="22" y="62" width="256" height="34" rx="10" className="art-cell" />
      <circle cx="42" cy="79" r="10" className="art-accent" />
      <path d={CHECK} transform="translate(42 79) scale(0.85)" className="art-stroke-on-accent" />
      <rect x="60" y="75" width="120" height="7" rx="3.5" className="art-muted" />
      <line x1="60" y1="79" x2="180" y2="79" className="art-strike" />

      <rect x="22" y="104" width="256" height="34" rx="10" className="art-cell" />
      <circle cx="42" cy="121" r="10" className="art-stroke-circle" />
      <rect x="60" y="117" width="150" height="7" rx="3.5" className="art-ink-2" />

      <rect x="22" y="152" width="256" height="12" rx="6" className="art-track" />
      <rect x="22" y="152" width="140" height="12" rx="6" className="art-accent" />
    </Frame>
  )
}

/** Unfinished tasks move to the next day; overdue ones come back. */
export function CarryArt() {
  return (
    <Frame>
      <rect x="22" y="40" width="176" height="40" rx="11" className="art-cell" />
      <circle cx="44" cy="60" r="10" className="art-stroke-circle" />
      <rect x="62" y="56" width="74" height="7" rx="3.5" className="art-ink-2" />
      <rect x="148" y="50" width="44" height="20" rx="10" className="art-accent-soft" />
      <path d={ARROW} transform="translate(170 60) scale(0.6)" className="art-stroke-accent" />

      <path d="M198 60 q44 0 44 28" className="art-stroke-accent art-dash" fill="none" />
      <path d={ARROW} transform="translate(242 86) rotate(90) scale(0.6)" className="art-stroke-accent" />

      <rect x="222" y="92" width="62" height="64" rx="12" className="art-cell art-dash-rect" />
      <circle cx="240" cy="116" r="7" className="art-accent" />
      <path d={CHECK} transform="translate(240 116) scale(0.6)" className="art-stroke-on-accent" />
      <rect x="232" y="134" width="42" height="6" rx="3" className="art-muted" />

      <path d="M30 118 l9 16 h-18 z" className="art-warn-fill" />
      <rect x="27" y="124" width="6" height="7" rx="3" className="art-warn-ink" />
      <rect x="48" y="126" width="120" height="7" rx="3.5" className="art-warn-soft" />
    </Frame>
  )
}

/** Perfect days build streaks and unlock achievements. */
export function StreakArt() {
  return (
    <Frame>
      <rect x="26" y="72" width="78" height="36" rx="18" className="art-accent-soft" />
      <path d={FLAME} transform="translate(50 92) scale(1.1)" className="art-flame" />
      <rect x="66" y="86" width="22" height="10" rx="5" className="art-accent" />

      <circle cx="162" cy="90" r="30" className="art-accent" />
      <circle cx="162" cy="90" r="24" className="art-ring" />
      <path d={CHECK} transform="translate(162 90) scale(1.6)" className="art-stroke-on-accent" />

      <g transform="translate(238 74)" className="art-stroke-ink">
        <path d="M-12 -6h24v6a12 12 0 0 1-24 0z" />
        <path d="M-12 -4h-6a6 6 0 0 0 8 8M12 -4h6a6 6 0 0 1-8 8" />
        <path d="M-4 18h8M-8 26h16M0 14v4" />
      </g>
      <circle cx="120" cy="40" r="2.5" className="art-dot" />
      <circle cx="210" cy="52" r="2" className="art-flame" />
      <circle cx="196" cy="130" r="2.5" className="art-accent-dot" />
    </Frame>
  )
}

/** On a phone, swipe left or right to change the day. */
export function SwipeArt() {
  return (
    <Frame>
      <rect x="112" y="14" width="76" height="152" rx="16" className="art-phone" />
      <rect x="138" y="22" width="24" height="5" rx="2.5" className="art-chip" />
      <rect x="124" y="38" width="42" height="9" rx="4.5" className="art-ink-2" />
      <rect x="124" y="54" width="28" height="6" rx="3" className="art-muted" />
      <rect x="124" y="72" width="52" height="20" rx="7" className="art-cell" />
      <rect x="124" y="98" width="52" height="20" rx="7" className="art-cell" />
      <rect x="124" y="124" width="52" height="20" rx="7" className="art-cell" />

      <path d="m80 83-9 9 9 9" className="art-stroke-accent-bold" fill="none" />
      <path d="m220 83 9 9-9 9" className="art-stroke-accent-bold" fill="none" />
      <path d="M86 156h128" className="art-stroke-accent art-dash" fill="none" />
      <path d="M86 156l6-4M86 156l6 4" className="art-stroke-accent" fill="none" />
      <path d="M214 156l-6-4M214 156l-6 4" className="art-stroke-accent" fill="none" />
    </Frame>
  )
}

/** The same tasks on every device you sign in on. */
export function DevicesArt() {
  const lines = (x: number, w: number, y0: number) =>
    [0, 1, 2].map((i) => <rect key={i} x={x} y={y0 + i * 16} width={w - (i % 2) * 14} height="7" rx="3.5" className={i === 1 ? 'art-ink-2' : 'art-muted'} />)
  return (
    <Frame>
      <rect x="24" y="44" width="124" height="78" rx="9" className="art-phone" />
      {lines(40, 92, 58)}
      <path d="M18 122h136l-8 12H26z" className="art-chip" />

      <rect x="206" y="38" width="68" height="104" rx="13" className="art-phone" />
      {lines(220, 42, 58)}

      <path d="M158 70q40 -14 48 10" className="art-stroke-accent art-dash" fill="none" />
      <path d={ARROW} transform="translate(204 80) rotate(110) scale(0.55)" className="art-stroke-accent" />
      <path d={ARROW} transform="translate(160 68) rotate(-70) scale(0.55)" className="art-stroke-accent" />
    </Frame>
  )
}

/** Switch between English and German. */
export function LanguageArt() {
  return (
    <Frame>
      <rect x="62" y="68" width="176" height="44" rx="22" className="art-cell art-stroke-line" />
      <rect x="66" y="72" width="84" height="36" rx="18" className="art-accent" />
      <text x="108" y="95" className="art-text-on-accent">EN</text>
      <text x="194" y="95" className="art-text-muted">DE</text>
      <g transform="translate(150 36)" className="art-stroke-accent">
        <circle cx="0" cy="0" r="9" fill="none" />
        <path d="M-9 0h18M0 -9a13 13 0 0 1 0 18M0 -9a13 13 0 0 0 0 18" fill="none" />
      </g>
    </Frame>
  )
}

/** Study owl: the mascot hands over a plan, spread over the days before a test. */
export function StudyArt() {
  const days = [
    { x: 128, tasks: 2 },
    { x: 168, tasks: 2 },
    { x: 208, tasks: 1 },
  ]
  return (
    <Frame>
      <g transform="translate(22 46)">
        <Owl size={88} />
      </g>
      <path d="M108 68q8-4 12 4" className="art-stroke-accent art-dash" />
      {days.map((d) => (
        <g key={d.x}>
          <rect x={d.x} y="44" width="34" height="96" rx="9" className="art-cell" />
          <rect x={d.x + 9} y="52" width="16" height="5" rx="2.5" className="art-muted" />
          {Array.from({ length: d.tasks }).map((_, i) => (
            <rect key={i} x={d.x + 5} y={68 + i * 22} width="24" height="16" rx="5" className="art-accent-soft" />
          ))}
        </g>
      ))}
      <rect x="248" y="44" width="34" height="96" rx="9" className="art-accent" />
      <rect x="257" y="52" width="16" height="5" rx="2.5" className="art-on-accent" />
      <text x="265" y="104" className="art-text-on-accent">A+</text>
    </Frame>
  )
}

export const GUIDE_ART = [CalendarArt, TasksArt, CarryArt, StreakArt, SwipeArt, DevicesArt, LanguageArt, StudyArt]
