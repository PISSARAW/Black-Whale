import type { NenControlText } from '$lib/tour/nenText'
import type { NenCause } from '$lib/tour/nenFeedback'
import type { NenRefusalCode } from '$lib/tour/nenRefusal'
export const controls: NenControlText = {
  awaken: 'Despierta el Nen con Ten.',
  openNodes: 'Abre los nodos para sentir otras auras.',
  hideRest: 'Oculta el aura manteniendo Ten.',
  aim: 'Mira un objeto.',
  hatsuNeedsZetsu: 'Esta habilidad necesita Zetsu.',
  zetsuCloses: 'Zetsu detiene esta habilidad.',
  action: 'Interactuar',
  radius: 'Radio',
  enRadius: 'Radio de En',
  shortcuts: 'T/R/X · G/I/K · Ryu −/+ · zonas 1–4 · Ko C · acción F · Hatsu H · En N · Shu U',
  zones: { head: 'Cabeza', torso: 'Torso', hands: 'Manos', feet: 'Pies' },
}
export const refusals: Record<NenRefusalCode, string> = {
  RESERVE_TOO_LOW: 'Reserva baja. Descansa con Ten o Zetsu.',
  NODES_SHUT: 'Abre los nodos con Ten.',
  ZETSU_HAS_NO_AURA: 'Sin aura durante Zetsu.',
  RADIUS_MUST_BE_POSITIVE: 'El radio de En debe ser positivo.',
  RYU_DISTRIBUTION_EMPTY: 'Distribuye aura en al menos una zona.',
  ON_FORCES_RYU: 'On impone su distribución de Ryu.',
}
export const nenNames: Record<string, string> = {
  enhancer: 'Intensificación',
  emitter: 'Emisión',
  transmuter: 'Transformación',
  conjurer: 'Materialización',
  manipulator: 'Manipulación',
  specialist: 'Especialización',
  'enhanced-effort': 'Esfuerzo reforzado',
  'remote-pulse': 'Pulso remoto',
  'adhesive-link': 'Enlace adhesivo',
  'specified-tool': 'Herramienta específica',
  'marked-command': 'Orden marcada',
  'conditional-trace-reading': 'Lectura condicional',
  'pilot-service-door': 'Puerta de servicio cerrada',
  'pilot-control-panel': 'Panel de control',
  'pilot-cargo-crate': 'Caja de carga',
  'pilot-injured-worker': 'Trabajador herido',
  ABILITY_NOT_LEARNED: 'Habilidad sin aprender',
  ZETSU_HAS_NO_AURA: refusals.ZETSU_HAS_NO_AURA,
  INSUFFICIENT_AURA: 'Aura insuficiente',
  TARGET_INCOMPATIBLE: 'Objetivo incompatible',
  OUT_OF_RANGE: 'Fuera de alcance',
  PREPARATION_MISSING: 'Falta preparación',
  MASTERY_REQUIRED: 'Dominio insuficiente',
  ten: 'Ten',
  ren: 'Ren',
  zetsu: 'Zetsu',
  on: 'On',
  gyo: 'Gyo',
  in: 'In',
  en: 'En',
  ken: 'Ken',
  ko: 'Ko',
  shu: 'Shu',
  ryu: 'Ryu',
  hatsu: 'Hatsu',
}
export function causeText(cause: NenCause) {
  if (cause.code === 'ACTION_ACCEPTED')
    return `Activación de ${nenNames[cause.action.toLowerCase()] ?? cause.action}.`
  if (cause.code === 'ACTION_REFUSED') return refusals[cause.reason]
  if (cause.code === 'EN_CONTACT') return `En ha tocado a ${cause.name}.`
  if (cause.code === 'PRESSURE_WITNESS')
    return `${cause.name} ha sentido ${cause.pressure === 'on' ? 'On' : 'Ren'}.`
  if (cause.code === 'EXHAUSTED') return 'Aura agotada. Vuelves a Ten.'
  if (cause.code === 'SHU_TRACE') return `Queda un rastro de Shu en ${cause.objectId}.`
  if (cause.code === 'RUMOR_SPREAD') return `Corre un rumor desde ${cause.spaceId}.`
  return `Inspección prevista en ${cause.spaceId}.`
}
