import type { StateKind, StateResult } from '@black-whale/world-model'

export interface StateRow {
  slug: string
  name: string
  kind: StateKind
  label: string
  labelFr: string
  text: string
  textFr: string
  status: StateResult['status'] | 'PROBABLE' | 'POSSIBLE'
  sources: { chapter: number; href: string }[]
}

export const stateNames: Record<StateKind, [string, string]> = {
  position: ['Position', 'Position'],
  life: ['Vie', 'Life'],
  health: ['Santé', 'Health'],
  consciousness: ['Conscience', 'Consciousness'],
  possession: ['Possession', 'Possession'],
  nen: ['Nen', 'Nen'],
  identity: ['Identité', 'Identity'],
  mission: ['Mission', 'Mission'],
  alliance: ['Alliance', 'Alliance'],
  authority: ['Autorité', 'Authority'],
  intention: ['Intention', 'Intention'],
  knowledge: ['Connaissance', 'Knowledge'],
  access: ['Accès', 'Access'],
  communication: ['Communication', 'Communication'],
}
export const stateStatus: Record<StateRow['status'], [string, string]> = {
  PROBABLE: ['Probable', 'Probable'],
  POSSIBLE: ['Possible', 'Possible'],
  CONFIRMED: ['Confirmé', 'Confirmed'],
  PERSISTING: ['Présumé encore valable', 'Presumed ongoing'],
  HISTORICAL: ['Dernière observation', 'Last observed'],
  CONFLICT: ['Sources contradictoires', 'Conflicting sources'],
  UNKNOWN: ['Indéterminé', 'Unknown'],
}
