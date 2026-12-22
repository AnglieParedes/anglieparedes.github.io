import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Al entrar a una página desde un enlace, parte desde arriba.
// Con atrás/adelante (POP) el navegador recupera la posición en que estaba la persona.
export default function ScrollToTop() {
  const location = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => {
    if (type === 'POP' || location.hash) return
    // "instant" evita el desplazamiento suave definido en global.css
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location, type])
  return null
}
