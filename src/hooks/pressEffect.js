// Rebote elástico al presionar botones, enlaces y tarjetas. Usa la propiedad `scale`
// para no pisar los `transform` ni las transiciones que ya tiene cada elemento.
export function listenToPresses() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  let release = null

  const onDown = (e) => {
    release?.()
    const el = e.target.closest?.('a, button, [role="button"]')
    if (!el?.animate || calm.matches || e.button > 0) return
    // mientras más grande el elemento, menos se hunde
    const depth = el.offsetWidth > 260 ? '0.98' : '0.94'
    const press = el.animate({ scale: ['1', depth] }, { duration: 130, easing: 'ease-out', fill: 'forwards' })
    release = () => {
      release = null
      press.cancel()
      el.animate({ scale: [depth, '1'] }, { duration: 480, easing: 'cubic-bezier(0.3, 1.9, 0.5, 1)' })
    }
  }
  const onUp = () => release?.()

  document.addEventListener('pointerdown', onDown, true)
  document.addEventListener('pointerup', onUp, true)
  document.addEventListener('pointercancel', onUp, true)
  return () => {
    document.removeEventListener('pointerdown', onDown, true)
    document.removeEventListener('pointerup', onUp, true)
    document.removeEventListener('pointercancel', onUp, true)
  }
}
