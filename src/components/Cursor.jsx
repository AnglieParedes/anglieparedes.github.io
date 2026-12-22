import { useEffect, useRef, useState } from 'react'

// Hay mouse o trackpad, sin importar el ancho de la ventana
const MOUSE = '(hover: hover) and (pointer: fine)'

export default function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const pos = useRef({ x: 0, y: 0 })
  const ring = useRef({ x: 0, y: 0 })
  const raf = useRef(null)
  const [hasMouse, setHasMouse] = useState(() => window.matchMedia(MOUSE).matches)

  useEffect(() => {
    const media = window.matchMedia(MOUSE)
    const onChange = () => setHasMouse(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!hasMouse) return
    const html = document.documentElement
    let shown = false

    const onMove = (e) => {
      // el cursor normal se oculta (global.css) solo cuando el propio ya está a la vista
      if (!shown) {
        shown = true
        ring.current = { x: e.clientX, y: e.clientY }
        html.classList.add('custom-cursor')
      }
      pos.current = { x: e.clientX, y: e.clientY }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px)`
      }
    }

    const animate = () => {
      ring.current.x += (pos.current.x - ring.current.x) * 0.35
      ring.current.y += (pos.current.y - ring.current.y) * 0.35
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ring.current.x - 18}px, ${ring.current.y - 18}px)`
      }
      raf.current = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', onMove)
    raf.current = requestAnimationFrame(animate)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf.current)
      html.classList.remove('custom-cursor')
    }
  }, [hasMouse])

  if (!hasMouse) return null

  return (
    <>
      <div ref={dotRef} className="cursor-part" style={{
        position: 'fixed', top: 0, left: 0,
        width: 10, height: 10,
        background: 'var(--orange)', borderRadius: '50%',
        pointerEvents: 'none', zIndex: 9999,
        willChange: 'transform',
      }} />
      <div ref={ringRef} className="cursor-part" style={{
        position: 'fixed', top: 0, left: 0,
        width: 36, height: 36,
        border: '1px solid rgba(255,68,0,0.5)',
        borderRadius: '50%',
        pointerEvents: 'none', zIndex: 9998,
        willChange: 'transform',
      }} />
    </>
  )
}
