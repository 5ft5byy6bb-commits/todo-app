/** Ollie, the study owl: the app's mascot, wearing a graduation cap. */
export default function Owl({ size = 56, mood = 'happy' }: { size?: number; mood?: 'happy' | 'wink' }) {
  return (
    <svg
      className="owl"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      {/* ear tufts and body */}
      <path d="M15 22 11 9l12 8zM49 22l4-13-12 8z" className="owl-dark" />
      <ellipse cx="32" cy="38" rx="21" ry="22" className="owl-body" />
      <ellipse cx="32" cy="46" rx="12.5" ry="12" className="owl-belly" />
      <path d="M26 43q2 2 4 0M34 43q2 2 4 0M28 49q2 2 4 0M32 49q2 2 4 0" className="owl-feather" />
      {/* wings */}
      <path d="M12 36q-3 12 6 19 1-10-6-19zM52 36q3 12-6 19-1-10 6-19z" className="owl-dark" />
      {/* eyes */}
      <circle cx="23.5" cy="31" r="8" className="owl-eye" />
      <circle cx="40.5" cy="31" r="8" className="owl-eye" />
      <g className="owl-pupils">
        <circle cx="24.5" cy="31.5" r="3.6" className="owl-pupil" />
        {mood === 'wink' ? (
          <path d="M36 32q4.5 -4 9 0" className="owl-wink" />
        ) : (
          <circle cx="39.5" cy="31.5" r="3.6" className="owl-pupil" />
        )}
        <circle cx="25.6" cy="30.2" r="1.1" className="owl-shine" />
        {mood !== 'wink' && <circle cx="40.6" cy="30.2" r="1.1" className="owl-shine" />}
      </g>
      {/* beak */}
      <path d="M29.5 37h5L32 41.5z" className="owl-beak" />
      {/* graduation cap */}
      <path d="M32 4 52 11 32 18 12 11z" className="owl-cap" />
      <path d="M21 14.5v5q11 5 22 0v-5L32 18z" className="owl-cap" />
      <path d="M48 12.5v8" className="owl-tassel" />
      <circle cx="48" cy="21.5" r="1.8" className="owl-tassel-end" />
    </svg>
  )
}
