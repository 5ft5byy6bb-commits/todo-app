import { setLang, useT } from '../i18n'
import { Globe } from './Icons'

/** Switches between English and German. Shows the language you'd switch to. */
export default function LanguageSwitch({ variant }: { variant: 'nav' | 'round' | 'text' }) {
  const { lang } = useT()
  const toggle = () => setLang(lang.other)

  if (variant === 'round') {
    return (
      <button type="button" className="icon-round lang-round" onClick={toggle} aria-label={lang.label} title={lang.label}>
        {lang.short}
      </button>
    )
  }
  return (
    <button
      type="button"
      className={variant === 'nav' ? 'nav-link nav-button' : 'lang-text'}
      onClick={toggle}
      aria-label={lang.label}
      title={lang.label}
    >
      <Globe size={variant === 'nav' ? 16 : 14} />
      <span className="nav-label">{lang.switchTo}</span>
    </button>
  )
}
