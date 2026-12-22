import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Posición al navegar: las páginas parten desde arriba y los enlaces con #seccion van directo a ella.
// Con atrás/adelante (POP) el navegador recupera la posición en que estaba la persona.
export default function ScrollToTop() {
  const location = useLocation()
  const type = useNavigationType()
  const previous = useRef(null)

  useLayoutEffect(() => {
    const { pathname, hash } = location
    const firstLoad = previous.current === null
    const samePage = previous.current === pathname
    previous.current = pathname
    if (type === 'POP' && !(firstLoad && hash)) return

    const target = hash && document.getElementById(hash.slice(1))
    // desde otra página se llega directo; dentro de la misma, con desplazamiento suave
    if (target) target.scrollIntoView({ behavior: samePage ? 'smooth' : 'instant', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location, type])

  return null
}
