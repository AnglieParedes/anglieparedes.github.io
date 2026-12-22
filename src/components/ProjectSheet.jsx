import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { useLang } from '../i18n/LanguageContext'
import { playSound } from '../sound/uiSound'
import mock from './Projects.module.css'
import styles from './ProjectSheet.module.css'

// Celular y tablet (también tablet horizontal). Mantener igual que en ProjectSheet.module.css
const TOUCH = '(max-width: 1024px), (hover: none) and (pointer: coarse)'
const HALF = 0.7 // parte de la pantalla que ocupa el panel a media altura

// Vista previa liviana (public/mockups/preview); la imagen original se carga solo al ampliar
const preview = (src) => src.replace('/mockups/', '/mockups/preview/').replace('isabel.mobile', 'isabel-mobile')

const siteLabel = (p) => p.url ? new URL(p.url).hostname.replace(/^www\./, '') : p.name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.cl'

const isVideo = (src) => src.endsWith('.mp4')

// Hace que un bloque se pueda activar con clic, toque o teclado
const pressable = (onPress, label) => ({
  role: 'button',
  tabIndex: 0,
  'aria-label': label,
  onClick: onPress,
  onKeyDown: (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() }
  },
})

function BrowserMockup({ src, url, alt }) {
  return (
    <div className={mock.browser}>
      <div className={mock.browserBar}>
        <span className={mock.browserDots}><i /><i /><i /></span>
        <span className={mock.browserUrl}>{url}</span>
      </div>
      <div className={mock.browserScreen}>
        <img src={src} alt={alt} className={mock.scrollOnHover} loading="lazy" decoding="async" />
      </div>
    </div>
  )
}

function PhoneMockup({ src, alt, autoScroll, large }) {
  return (
    <div className={`${mock.phone} ${large ? mock.phoneLarge : ''}`} onClick={large ? e => e.stopPropagation() : undefined}>
      <div className={mock.phoneScreen}>
        <div className={mock.phoneStatus}>
          <span>9:41</span>
          <span className={mock.phoneIcons}>
            <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
            <svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0L8 11.5Zm-4.2-4.3L2.2 5.6a8.2 8.2 0 0 1 11.6 0l-1.6 1.6a5.9 5.9 0 0 0-8.4 0ZM.6 4 0 3.4a11.3 11.3 0 0 1 16 0l-.6.6-.9.9a10 10 0 0 0-13 0L.6 4Z"/></svg>
            <svg viewBox="0 0 27 12"><rect x="0.5" y="0.5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2"/><path d="M24 4v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity=".4"/></svg>
          </span>
        </div>
        <div className={mock.phoneIsland} />
        <div className={large ? mock.phoneScrollArea : mock.phoneViewport}>
          <img src={src} alt={alt} className={large ? mock.phoneImgFull : autoScroll ? mock.phoneAutoScroll : mock.scrollOnHover} loading="lazy" decoding="async" />
        </div>
        <div className={mock.phoneHomeBar} />
      </div>
    </div>
  )
}

// Imagen, video o mockup a pantalla completa
function Viewer({ item, name, closeLabel, onClose }) {
  return (
    <div className={mock.fullscreenOverlay} role="dialog" aria-modal="true" aria-label={name} onClick={onClose}>
      {item.kind === 'phone' && <PhoneMockup src={item.src} alt={name} large />}
      {item.kind === 'desktop' && (
        <div className={mock.fullscreenDesktop}>
          <img src={item.src} alt={name} className={mock.fullscreenDesktopImg} />
        </div>
      )}
      {item.kind === 'gallery' && (isVideo(item.src)
        ? <video src={item.src} className={styles.viewerMedia} controls autoPlay loop playsInline onClick={e => e.stopPropagation()} />
        : <img src={item.src} alt={name} className={styles.viewerMedia} />
      )}
      <button type="button" className={styles.viewerClose} data-sound="tick" onClick={onClose} autoFocus>{closeLabel}</button>
    </div>
  )
}

/**
 * Celular y tablet: panel que sube desde abajo, como en Google Maps. Abre a media altura,
 * se arrastra hacia arriba para expandir y hacia abajo para cerrar.
 * Escritorio: ventana centrada; se cierra con la X, Esc o clic afuera.
 * `project` son los datos base y `m` su versión en el idioma activo.
 */
export default function ProjectSheet({ project, m, onClose }) {
  const pt = useLang().t.projects
  const reduced = useReducedMotion()
  const sheetRef = useRef(null)
  const bodyRef = useRef(null)
  const snaps = useRef({ half: 0, closed: window.innerHeight })
  const snapRef = useRef('half')
  const closing = useRef(false)
  const dragged = useRef(false)
  const [snap, setSnap] = useState('half')
  const [isSheet, setIsSheet] = useState(() => window.matchMedia(TOUCH).matches)
  const [canExpand, setCanExpand] = useState(false)
  const [viewer, setViewer] = useState(null)

  // y = cuánto está desplazado hacia abajo el panel (0 = totalmente abierto)
  const y = useMotionValue(window.innerHeight)
  const dim = useTransform(y, v => Math.max(0, Math.min(1, 1 - v / snaps.current.closed)))

  const settle = useCallback((to, velocity = 0) => {
    if (closing.current) return
    const target = to === 'full' ? 0 : snaps.current[to]
    if (to === 'closed') { closing.current = true; playSound('close') }
    else {
      snapRef.current = to
      setSnap(to)
      if (to === 'half' && bodyRef.current) bodyRef.current.scrollTop = 0
    }
    const done = to === 'closed' ? onClose : undefined
    if (reduced) { y.set(target); done?.(); return }
    animate(y, target, to === 'closed'
      ? { type: 'tween', duration: 0.26, ease: [0.4, 0, 1, 1], onComplete: done }
      : { type: 'spring', stiffness: 380, damping: 38, velocity })
  }, [onClose, reduced, y])

  const close = useCallback(() => settle('closed'), [settle])

  // Mide el panel y calcula las alturas donde se detiene
  useLayoutEffect(() => {
    const measure = () => {
      const h = sheetRef.current.offsetHeight
      const touch = window.matchMedia(TOUCH).matches
      const half = touch ? h - window.innerHeight * HALF : 0
      snaps.current = { half: half > 40 ? half : 0, closed: touch ? h : 60 }
      setIsSheet(touch)
      setCanExpand(half > 40)
    }
    measure()
    y.set(snaps.current.closed)
    settle(snaps.current.half ? 'half' : 'full')
    let first = true
    const onResize = () => {
      if (first) { first = false; return }
      measure()
      settle(snaps.current.half ? snapRef.current : 'full')
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(sheetRef.current)
    window.addEventListener('resize', onResize)
    return () => { ro.disconnect(); window.removeEventListener('resize', onResize) }
    // Solo al abrir: `settle` cambia de identidad en cada render del padre
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Bloquea la página de fondo y devuelve el foco a la tarjeta al cerrar
  useEffect(() => {
    const root = document.getElementById('root')
    const html = document.documentElement
    const opener = document.activeElement
    const prevOverflow = html.style.overflow
    html.style.overflow = 'hidden'
    root.inert = true
    sheetRef.current.focus({ preventScroll: true })
    return () => {
      html.style.overflow = prevOverflow
      root.inert = false
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  const closeViewer = useCallback(() => {
    setViewer(null)
    sheetRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (viewer) closeViewer()
      else close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [viewer, close, closeViewer])

  // Arrastre con el dedo (todo el panel) y con el mouse (solo el encabezado)
  useEffect(() => {
    const sheet = sheetRef.current
    const body = bodyRef.current
    let g = null

    const begin = (px, py) => {
      dragged.current = false
      g = { px, py, from: 0, mode: null, last: py, time: performance.now(), v: 0 }
    }
    const grab = (py) => {
      y.stop()
      g.mode = 'sheet'
      g.py = py
      g.from = y.get()
      dragged.current = true
    }
    const drag = (py) => {
      const next = g.from + py - g.py
      y.set(next < 0 ? next * 0.15 : next) // resistencia al pasar el tope
      const now = performance.now()
      if (now > g.time) g.v = 0.6 * ((py - g.last) / (now - g.time)) * 1000 + 0.4 * g.v
      g.last = py
      g.time = now
    }
    const release = () => {
      if (g?.mode === 'sheet') {
        const v = performance.now() - g.time > 80 ? 0 : g.v
        const end = y.get() + v * 0.2 // hacia dónde iba el gesto
        const { half, closed } = snaps.current
        const stops = [['full', 0], ['closed', closed]]
        if (half) stops.push(['half', half])
        stops.sort((a, b) => Math.abs(a[1] - end) - Math.abs(b[1] - end))
        if (stops[0][0] !== 'closed' && stops[0][0] !== snapRef.current) playSound('tick')
        settle(stops[0][0], v)
      }
      g = null
    }

    const onTouchStart = (e) => {
      if (e.touches.length > 1) { release(); return }
      begin(e.touches[0].clientX, e.touches[0].clientY)
    }
    const onTouchMove = (e) => {
      if (!g || closing.current) return
      const { clientX, clientY } = e.touches[0]
      if (!g.mode) {
        const dx = clientX - g.px
        const dy = clientY - g.py
        if (!dx && !dy) return
        const inBody = body.contains(e.target)
        const scrollsBody = inBody && snapRef.current === 'full' && !(dy > 0 && body.scrollTop <= 0)
        if (Math.abs(dx) > Math.abs(dy) || scrollsBody) g.mode = 'native'
        else grab(clientY)
      }
      if (g.mode === 'sheet') {
        if (e.cancelable) e.preventDefault()
        drag(clientY)
      }
    }

    const onMouseMove = (e) => {
      if (!g || closing.current) return
      if (!g.mode && Math.abs(e.clientY - g.py) > 4) grab(e.clientY)
      if (g.mode === 'sheet') drag(e.clientY)
    }
    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      release()
    }
    const onMouseDown = (e) => {
      if (e.button !== 0 || !window.matchMedia(TOUCH).matches || !e.target.closest('[data-drag]') || e.target.closest('[data-nodrag]')) return
      e.preventDefault()
      begin(e.clientX, e.clientY)
      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    }

    sheet.addEventListener('touchstart', onTouchStart, { passive: true })
    sheet.addEventListener('touchmove', onTouchMove, { passive: false })
    sheet.addEventListener('touchend', release)
    sheet.addEventListener('touchcancel', release)
    sheet.addEventListener('mousedown', onMouseDown)
    return () => {
      sheet.removeEventListener('touchstart', onTouchStart)
      sheet.removeEventListener('touchmove', onTouchMove)
      sheet.removeEventListener('touchend', release)
      sheet.removeEventListener('touchcancel', release)
      sheet.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [settle, y])

  const onHandle = () => {
    if (dragged.current) { dragged.current = false; return }
    if (canExpand) settle(snap === 'full' ? 'half' : 'full')
    else close()
  }

  const { mockup, gallery } = project
  const hasMedia = mockup || gallery

  return createPortal(
    <>
      <motion.div className={styles.backdrop} style={{ opacity: dim }} onClick={close} />
      <div className={styles.dock}>
        <motion.div
          ref={sheetRef}
          className={styles.sheet}
          style={{ y, opacity: isSheet ? 1 : dim, '--tint': project.bg }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-sheet-title"
          tabIndex={-1}
        >
          <div className={styles.head} data-drag>
            <button
              type="button"
              className={styles.handle}
              data-sound={canExpand ? 'tick' : 'none'}
              onClick={onHandle}
              aria-label={!canExpand ? pt.closeAria : snap === 'full' ? pt.collapse : pt.expand}
            />
            <button type="button" className={styles.close} onClick={close} aria-label={pt.closeAria} data-nodrag data-sound="none">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
            </button>
            <div className={styles.eyebrow}>{m.num} — {m.cat}</div>
            <h3 id="project-sheet-title" className={styles.title}>
              {m.name} {m.wip && <span className={styles.wip}>{pt.soon}</span>}
            </h3>
            <p className={styles.type}>{m.type}</p>
          </div>

          <div ref={bodyRef} className={`${styles.body} ${canExpand && snap === 'half' ? styles.bodyLocked : ''}`}>
            {(project.url || project.url2) && (
              <div className={styles.actions}>
                {project.url && (
                  <a href={project.url} target="_blank" rel="noreferrer" className={styles.primary}>{m.urlLabel || pt.visit}</a>
                )}
                {project.url2 && (
                  <a href={project.url2} target="_blank" rel="noreferrer" className={styles.secondary}>{m.url2Label}</a>
                )}
              </div>
            )}

            {hasMedia && (
              <section className={styles.views}>
                <h4 className={styles.section}>{pt.views}<span>{pt.mediaHint}</span></h4>
                <div className={styles.media}>
                  {mockup && (
                    <div className={styles.mediaDesktop} {...pressable(() => setViewer({ kind: 'desktop', src: mockup.desktop }), `${m.name} desktop · ${pt.enlarge}`)}>
                      <BrowserMockup src={preview(mockup.desktop)} url={siteLabel(project)} alt="" />
                    </div>
                  )}
                  {mockup?.mobile && (
                    <div className={styles.mediaPhone} {...pressable(() => setViewer({ kind: 'phone', src: mockup.mobile }), `${m.name} mobile · ${pt.enlarge}`)}>
                      <PhoneMockup src={preview(mockup.mobile)} alt="" autoScroll={mockup.mobileScroll} />
                    </div>
                  )}
                  {gallery?.map((src, i) => (
                    <div key={src} className={styles.mediaItem} {...pressable(() => setViewer({ kind: 'gallery', src }), `${m.name} ${i + 1} · ${pt.enlarge}`)}>
                      {isVideo(src) ? (
                        <>
                          <video
                            src={`${src}#t=0.1`} preload="metadata" muted loop playsInline
                            onMouseEnter={e => { e.currentTarget.play().catch(() => {}) }}
                            onMouseLeave={e => e.currentTarget.pause()}
                          />
                          <span className={styles.play} aria-hidden="true">▶</span>
                        </>
                      ) : <img src={src} alt="" loading="lazy" decoding="async" />}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className={styles.about}>
              <h4 className={styles.section}>{pt.about}</h4>
              <p className={styles.detail}>{m.detail}</p>
            </section>

            <section className={styles.scope}>
              <h4 className={styles.section}>{pt.scope}</h4>
              <ul className={styles.tags}>
                {m.tags.map(tag => <li key={tag} className={mock.tag}>{tag}</li>)}
              </ul>
            </section>
          </div>
        </motion.div>
      </div>
      {viewer && <Viewer item={viewer} name={m.name} closeLabel={pt.close} onClose={closeViewer} />}
    </>,
    document.body
  )
}
