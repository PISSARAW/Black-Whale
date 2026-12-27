import type { ListenerFrame } from './footfalls'

export const titles = {
  comete: 'La comète',
  dimanche: 'On joue dimanche',
  salassa: 'Salassa',
  foret: 'Kuroro après la forêt',
  tombes: 'Les petites tombes',
  serment: 'Le serment de l’Araignée',
  cleaners: 'Power Cleaners',
}
export type Theme = keyof typeof titles
export const themes: Record<string, Theme> = {
  quartier: 'dimanche',
  decharge: 'comete',
  foret: 'foret',
  abords: 'comete',
  eglise: 'salassa',
  auditorium: 'dimanche',
  repetition: 'dimanche',
  audiovisuel: 'cleaners',
  cimetiere: 'tombes',
  usine: 'serment',
  'vallee-brumeuse': 'foret',
  decombres: 'tombes',
}
const quiet = new Set(['eglise', 'cimetiere', 'auditorium', 'repetition', 'audiovisuel'])
export function musicDirector() {
  let place = '',
    since = 0,
    runUntil = 0,
    climbUntil = 0
  let x = 0,
    z = 0,
    runStart: number | undefined
  function change(v: ListenerFrame, time: number) {
    place = v.place
    since = time
    runStart = undefined
    runUntil = climbUntil = 0
    x = v.camera.position.x
    z = v.camera.position.z
  }
  function action(v: ListenerFrame, time: number) {
    const p = v.camera.position
    const moving = Math.hypot(p.x - x, p.z - z) > 0.001
    x = p.x
    z = p.z
    if (v.motion.grip) climbUntil = time + 8
    if (v.fast && moving) {
      runStart ??= time
      if (time - runStart > 1.3) runUntil = time + 4
    } else runStart = undefined
    if (time < climbUntil) return 'serment'
    if (time < runUntil) return 'cleaners'
    return themes[place]
  }
  return (v: ListenerFrame, time: number) => {
    if (place !== v.place) change(v, time)
    const theme = quiet.has(place) || v.walking === false ? themes[place] : action(v, time)
    // Ignore a brief step across a district boundary.
    return time - since >= 0.45 ? theme : undefined
  }
}

// Interpolate power rather than amplitude. A third cue can interrupt a fade
// without either of the first two jumping back to its original level.
export function blend(start: number, end: number, t: number) {
  const weight = Math.sin((t * Math.PI) / 2) ** 2
  return Math.sqrt((1 - weight) * start ** 2 + weight * end ** 2)
}
