import type { FighterId } from '@black-whale/clash/types'
import type { OpponentDoctrine } from './ai'

export const profiles = {
  analyst: ['Analyste', 'Analyst'],
  manipulator: ['Manipulateur', 'Manipulator'],
  impulsive: ['Impulsif', 'Impulsive'],
  cautious: ['Prudent', 'Cautious'],
  opportunist: ['Opportuniste', 'Opportunist'],
  provocateur: ['Provocateur', 'Provocateur'],
  covert: ['Dissimulation', 'Concealment'],
  patient: ['Stratège patient', 'Patient strategist'],
}
export type Personality = keyof typeof profiles

// Design choices for the duel AI. Keep the roster exhaustive as it evolves.
const styles: Record<FighterId, Personality> = {
  gon: 'impulsive',
  kurapika: 'analyst',
  hisoka: 'provocateur',
  chrollo: 'patient',
  morena: 'manipulator',
  benjamin: 'impulsive',
  tserriednich: 'opportunist',
  feitan: 'opportunist',
  saiyu: 'manipulator',
  theta: 'cautious',
  biscuit: 'analyst',
  marayam: 'cautious',
  phinks: 'impulsive',
  franklin: 'patient',
  machi: 'cautious',
  illumi: 'manipulator',
  kalluto: 'covert',
  bonolenov: 'provocateur',
  shizuku: 'opportunist',
  hinrigh: 'analyst',
  mizaistom: 'patient',
  leorio: 'impulsive',
  hanzo: 'covert',
  rihan: 'analyst',
  zakuro: 'covert',
  melody: 'patient',
  basho: 'provocateur',
  camilla: 'provocateur',
  halkenburg: 'patient',
  gel: 'cautious',
  lynch: 'impulsive',
  luini: 'covert',
  bill: 'cautious',
  furykov: 'analyst',
  cluck: 'opportunist',
  beyond: 'patient',
  fugetsu: 'covert',
  kacho: 'cautious',
  luzurus: 'opportunist',
  momoze: 'manipulator',
  salesale: 'provocateur',
  zhanglei: 'patient',
  gidal: 'opportunist',
  longhi: 'analyst',
  musse: 'covert',
  padaille: 'impulsive',
  tubeppa: 'analyst',
  tyson: 'manipulator',
  sayird: 'manipulator',
  terebellum: 'cautious',
  voconte: 'covert',
  yokotani: 'manipulator',
}
const fallback: Record<OpponentDoctrine, Personality> = {
  counter: 'analyst',
  binder: 'manipulator',
  artillery: 'cautious',
  deceiver: 'covert',
}
export function personality(fighter: FighterId | undefined, doctrine: OpponentDoctrine) {
  return fighter ? styles[fighter] : fallback[doctrine]
}
