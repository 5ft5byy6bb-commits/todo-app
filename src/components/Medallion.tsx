import { useId } from 'react'
import type { Achievement } from '../achievements'

const GLYPHS: Record<NonNullable<Achievement['glyph']>, string> = {
  pencil: 'M21.2 6.8a2.6 2.6 0 0 0-3.7-3.7L5 15.6 4 20l4.4-1zM15 6l3 3',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  calendar: 'M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10.5h16M8.5 3.5v4M15.5 3.5v4M12 13.5v4M10 15.5h4',
}

const numeral = (n: number) => String(n)

interface Props {
  achievement: Achievement
  unlocked: boolean
  size?: number
  /** Enamel colour of an unlocked medallion. Defaults to the app's violet. */
  tint?: string
}

/**
 * An engraved medallion: silver rim, enamel face, a dotted engraving ring and the
 * achievement's number or glyph. Locked ones are only a faint outline.
 */
export default function Medallion({ achievement, unlocked, size = 48, tint = '#8b7bff' }: Props) {
  const id = useId()
  const text = achievement.glyph ? null : numeral(achievement.target ?? 0)
  const fontSize = text ? [0, 26, 25, 20, 16][text.length] ?? 16 : 0

  const ink = unlocked ? '#f3f1ff' : 'rgba(238, 240, 245, 0.32)'

  return (
    <svg className="medallion" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {unlocked && (
        <defs>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4f3f8" />
            <stop offset="0.45" stopColor="#8e8b9c" />
            <stop offset="0.7" stopColor="#d9d7e2" />
            <stop offset="1" stopColor="#5e5b6b" />
          </linearGradient>
          <radialGradient id={`${id}face`} cx="0.36" cy="0.3" r="0.8">
            <stop offset="0" style={{ stopColor: `color-mix(in srgb, ${tint} 62%, #1a1826)` }} />
            <stop offset="0.6" style={{ stopColor: `color-mix(in srgb, ${tint} 30%, #0e0d16)` }} />
            <stop offset="1" style={{ stopColor: `color-mix(in srgb, ${tint} 14%, #07070c)` }} />
          </radialGradient>
        </defs>
      )}

      {unlocked ? (
        <>
          <circle cx="32" cy="32" r="31" fill={`url(#${id}rim)`} />
          <circle cx="32" cy="32" r="28" fill={`url(#${id}face)`} />
          <circle cx="32" cy="32" r="24.5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.7" strokeDasharray="0.1 2.2" strokeLinecap="round" />
          {/* light catching the top of the enamel */}
          <path d="M12 26a21 21 0 0 1 40 0" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="32" cy="32" r="30.5" fill="none" stroke="rgba(238,240,245,0.12)" strokeWidth="1" />
          <circle cx="32" cy="32" r="24.5" fill="none" stroke="rgba(238,240,245,0.14)" strokeWidth="0.7" strokeDasharray="0.1 2.2" strokeLinecap="round" />
        </>
      )}

      {text ? (
        <text
          x="32"
          y="32"
          dy="0.34em"
          textAnchor="middle"
          fill={ink}
          fontFamily="'Instrument Serif', serif"
          fontSize={fontSize}
        >
          {text}
        </text>
      ) : (
        <g transform="translate(20 20)">
          <path
            d={GLYPHS[achievement.glyph!]}
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  )
}
