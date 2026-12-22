import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import logoBlack from '../assets/logo-black.webp'
import { useLang } from '../i18n/LanguageContext'
import { toggleSound, useSoundEnabled } from '../sound/uiSound'
import styles from './Navbar.module.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { lang, setLang, t } = useLang()
  const links = t.nav.links
  const sound = useSoundEnabled()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [location])

  const isActive = (href) => {
    if (href === '/') return location.pathname === '/'
    return location.pathname === href
  }

  return (
    <motion.nav
      className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link to="/" className={styles.logo}>
        <img src={logoBlack} alt="Anglie Paredes" />
      </Link>

      <ul className={`${styles.links} ${open ? styles.open : ''}`} style={{ backgroundColor: '#080808' }}>
        {links.map((l) => (
          <li key={l.href}>
            <Link
              to={l.href}
              onClick={() => setOpen(false)}
              className={isActive(l.href) ? styles.active : ''}
            >
              {l.label}
            </Link>
          </li>
        ))}
        {/* En celular y tablet reemplaza al botón del header */}
        <li className={styles.menuCta}>
          <Link to="/#contact" onClick={() => setOpen(false)}>{t.nav.cta}</Link>
        </li>
      </ul>

      <div className={styles.actions}>
      <button
        type="button"
        className={`${styles.sound} ${sound ? styles.soundOn : ''}`}
        onClick={toggleSound}
        aria-pressed={sound}
        aria-label={t.nav.sound}
        title={t.nav.sound}
        data-sound="none"
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 7.5h3L10.5 4v12L6 12.5H3z" />
          {sound ? <path d="M13.5 7.5a3.6 3.6 0 0 1 0 5M15.8 5.2a6.8 6.8 0 0 1 0 9.6" /> : <path d="m13.5 7.8 4.4 4.4m0-4.4-4.4 4.4" />}
        </svg>
      </button>
      <div className={styles.lang} role="group" aria-label={t.lang.switchLabel}>
        {['es', 'en'].map((code) => (
          <button
            key={code}
            type="button"
            className={`${styles.langBtn} ${lang === code ? styles.langActive : ''}`}
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            lang={code}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>

      <Link to="/#contact" className={styles.cta}>{t.nav.cta}</Link>
      </div>

      <button className={styles.burger} onClick={() => setOpen(!open)} aria-label={t.nav.menu}>
        <span className={open ? styles.x1 : ''} />
        <span className={open ? styles.x2 : ''} />
      </button>
    </motion.nav>
  )
}