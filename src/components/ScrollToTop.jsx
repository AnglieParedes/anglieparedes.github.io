import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Posición al navegar: las páginas parten desde arriba y los enlaces con #seccion van directo a ella.
// Con atrás/adelante (POP) el navegador recupera la posición en que estaba la persona.
export default function ScrollToTop() {
  const location = useLocation()
  const type = useNavigationType()
  const mounted = useRef(false)

  useLayoutEffect(() => {
    const { hash } = location
    const firstLoad = !mounted.current
    mounted.current = true
    if (type === 'POP' && !(firstLoad && hash)) return

    const target = hash && document.getElementById(hash.slice(1))
    // siempre directo: un desplazamiento suave se puede interrumpir a medio camino
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location, type])

  return null
}
