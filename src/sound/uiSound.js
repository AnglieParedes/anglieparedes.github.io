import { useSyncExternalStore } from 'react'

// Sonidos de interfaz generados con Web Audio: no se descarga ningún archivo.
// Solo suenan como respuesta a una acción de la persona, nunca solos.
const KEY = 'ui-sound'

// Notas cálidas tipo marimba: [inicio (s), frecuencia (Hz), duración (s), volumen, ataque (s)]
const SOUNDS = {
  tap: [[0, 392, 0.2, 0.13, 0.006]],
  tick: [[0, 784, 0.12, 0.06, 0.004]],
  // acorde de Fa mayor 7 que sube, a la par de la cascada del panel
  open: [[0, 349.2, 0.7, 0.085, 0.012], [0.07, 440, 0.7, 0.075, 0.012], [0.14, 523.3, 0.8, 0.065, 0.012], [0.21, 659.3, 0.95, 0.05, 0.012]],
  close: [[0, 523.3, 0.35, 0.065, 0.01], [0.07, 349.2, 0.5, 0.075, 0.01]],
  // bienvenida al activar el sonido
  on: [[0, 261.6, 1.5, 0.07, 0.05], [0.05, 392, 1.5, 0.06, 0.05], [0.1, 523.3, 1.5, 0.05, 0.05], [0.18, 659.3, 1.6, 0.045, 0.05], [0.28, 784, 1.7, 0.035, 0.05]],
}
// Armónicos de cada nota: [múltiplo, volumen, parte de la duración]
const PARTIALS = [[1, 1, 1], [2, 0.22, 0.55], [4, 0.06, 0.2]]

let enabled = true
try { enabled = localStorage.getItem(KEY) !== 'off' } catch { /* sin acceso a localStorage */ }

let ctx = null
const listeners = new Set()

const buses = new WeakMap()

// Salida común: filtro que quita brillo, un eco corto de sala y el volumen general
function getBus(audio) {
  if (buses.has(audio)) return buses.get(audio)
  const master = audio.createGain()
  master.connect(audio.destination)
  const input = audio.createBiquadFilter()
  input.type = 'lowpass'
  input.frequency.value = 2600
  const length = Math.floor(audio.sampleRate * 1.1)
  const impulse = audio.createBuffer(2, length, audio.sampleRate)
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.5
  }
  const reverb = audio.createConvolver()
  reverb.buffer = impulse
  const wet = audio.createGain()
  wet.gain.value = 0.28
  input.connect(master)
  input.connect(reverb).connect(wet).connect(master)
  const bus = { input, master }
  buses.set(audio, bus)
  return bus
}

export function schedule(audio, name) {
  const { input } = getBus(audio)
  const now = audio.currentTime + 0.005
  for (const [at, freq, length, volume, attack] of SOUNDS[name]) {
    for (const [ratio, level, part] of PARTIALS) {
      const start = now + at
      const end = start + Math.max(length * part, attack + 0.03)
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.frequency.value = freq * ratio
      // entrada y salida suaves para que no se oiga un chasquido
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(volume * level, start + attack)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(gain).connect(input)
      osc.start(start)
      osc.stop(end + 0.02)
    }
  }
}

export function playSound(name) {
  if (!enabled || !SOUNDS[name]) return
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state !== 'running') ctx.resume()
    schedule(ctx, name)
  } catch { /* navegador sin Web Audio: el sitio funciona igual, sin sonido */ }
}

// Al silenciar baja también lo que esté sonando, sin corte brusco
export function setMuted(audio, muted) {
  getBus(audio).master.gain.setTargetAtTime(muted ? 0 : 1, audio.currentTime, muted ? 0.015 : 0.001)
}

export function toggleSound() {
  enabled = !enabled
  if (ctx) setMuted(ctx, !enabled)
  try { localStorage.setItem(KEY, enabled ? 'on' : 'off') } catch { /* no se recuerda la preferencia */ }
  playSound('on')
  listeners.forEach(fn => fn())
}

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export const useSoundEnabled = () => useSyncExternalStore(subscribe, () => enabled)

// Un solo listener para todo el sitio. data-sound="open|close|tick" cambia el sonido; "none" lo omite.
export function listenToClicks() {
  const onClick = (e) => {
    const el = e.target.closest?.('a, button, [role="button"]')
    if (!el || el.disabled) return
    playSound(el.dataset.sound || 'tap')
  }
  document.addEventListener('click', onClick, true)
  return () => document.removeEventListener('click', onClick, true)
}
