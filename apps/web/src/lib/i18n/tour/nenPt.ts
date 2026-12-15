import type { NenControlText } from '$lib/tour/nenText'
import type { NenCause } from '$lib/tour/nenFeedback'
import type { NenRefusalCode } from '$lib/tour/nenRefusal'
export const controls: NenControlText = {
  awaken: 'Desperte o Nen com Ten.',
  openNodes: 'Abra os poros para sentir outras auras.',
  hideRest: 'Oculte a aura mantendo Ten.',
  aim: 'Olhe para um objeto.',
  hatsuNeedsZetsu: 'Esta habilidade exige Zetsu.',
  zetsuCloses: 'Zetsu interrompe esta habilidade.',
  action: 'Interagir',
  radius: 'Raio',
  enRadius: 'Raio de En',
  shortcuts: 'T/R/X · G/I/K · Ryu −/+ · zonas 1–4 · Ko C · ação F · Hatsu H · En N · Shu U',
  zones: { head: 'Cabeça', torso: 'Tronco', hands: 'Mãos', feet: 'Pés' },
}
export const refusals: Record<NenRefusalCode, string> = {
  RESERVE_TOO_LOW: 'Reserva baixa. Descanse com Ten ou Zetsu.',
  NODES_SHUT: 'Abra os poros com Ten.',
  ZETSU_HAS_NO_AURA: 'Sem aura durante Zetsu.',
  RADIUS_MUST_BE_POSITIVE: 'O raio de En deve ser positivo.',
  RYU_DISTRIBUTION_EMPTY: 'Distribua aura em pelo menos uma zona.',
  ON_FORCES_RYU: 'On impõe sua própria distribuição de Ryu.',
}
export const nenNames: Record<string, string> = {
  enhancer: 'Reforço',
  emitter: 'Emissão',
  transmuter: 'Transformação',
  conjurer: 'Materialização',
  manipulator: 'Manipulação',
  specialist: 'Especialização',
  'enhanced-effort': 'Esforço reforçado',
  'remote-pulse': 'Pulso remoto',
  'adhesive-link': 'Vínculo adesivo',
  'specified-tool': 'Ferramenta específica',
  'marked-command': 'Ordem marcada',
  'conditional-trace-reading': 'Leitura condicional',
  'pilot-service-door': 'Porta de serviço fechada',
  'pilot-control-panel': 'Painel de controle',
  'pilot-cargo-crate': 'Caixa de carga',
  'pilot-injured-worker': 'Trabalhador ferido',
  ABILITY_NOT_LEARNED: 'Habilidade não aprendida',
  ZETSU_HAS_NO_AURA: refusals.ZETSU_HAS_NO_AURA,
  INSUFFICIENT_AURA: 'Aura insuficiente',
  TARGET_INCOMPATIBLE: 'Alvo incompatível',
  OUT_OF_RANGE: 'Fora de alcance',
  PREPARATION_MISSING: 'Falta preparação',
  MASTERY_REQUIRED: 'Domínio insuficiente',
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
    return `Ativação de ${nenNames[cause.action.toLowerCase()] ?? cause.action}.`
  if (cause.code === 'ACTION_REFUSED') return refusals[cause.reason]
  if (cause.code === 'EN_CONTACT') return `En tocou em ${cause.name}.`
  if (cause.code === 'PRESSURE_WITNESS')
    return `${cause.name} sentiu ${cause.pressure === 'on' ? 'On' : 'Ren'}.`
  if (cause.code === 'EXHAUSTED') return 'Aura esgotada. Você voltou a Ten.'
  if (cause.code === 'SHU_TRACE') return `Rastro de Shu em ${cause.objectId}.`
  if (cause.code === 'RUMOR_SPREAD') return `Um boato se espalhou a partir de ${cause.spaceId}.`
  return `Inspeção prevista em ${cause.spaceId}.`
}
