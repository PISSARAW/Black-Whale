import { NEN_PRESENTATION, type NenTechnique } from '@black-whale/nen-engine'
import { arenaNen, type TourNenState } from '../nen/tourAdapters'
import type { FighterState } from '../combat/types'
import type { CommandAnimation } from './nenCommands'

export type Principle = Exclude<NenTechnique, 'on'>

/** Preserve the audio envelope across movement, aura drain and the Ko countdown. */
export function createPlayerNen() {
  let key = ''
  let last: TourNenState
  return (fighter: FighterState, on: boolean) => {
    const next = JSON.stringify([
      fighter.mode,
      fighter.gyo,
      fighter.in,
      fighter.ken,
      fighter.en,
      fighter.shuObjectId,
      fighter.ko?.zone,
      fighter.attackShare,
      fighter.guard,
      !!fighter.ryuShift,
      on,
    ])
    if (key !== next) {
      key = next
      last = { ...arenaNen(fighter), on }
    }
    return last
  }
}

function redistributed(player: FighterState) {
  return player.ryuShift || player.attackShare !== 0.5 || player.guard !== 'torso'
}

export function activePrinciples(player: FighterState): Principle[] {
  const active: Principle[] = [player.mode]
  if (player.mode === 'zetsu') return active
  if (player.ken) active.push('ken')
  if (player.in) active.push('in')
  if (player.shuObjectId) active.push('shu')
  if (player.en !== null) active.push('en')
  if (!player.ko && redistributed(player)) active.push('ryu')
  if (player.gyo) active.push('gyo')
  if (player.ko) active.push('ko')
  return active
}

export function focusPrinciple(active: Principle[], command: CommandAnimation | null): Principle {
  if (active.includes('zetsu')) return 'zetsu'
  if (active.includes('ko')) return 'ko'
  if (command?.startsWith('zone-') || command?.startsWith('ryu-')) return 'ryu'
  return active.find((id) => id === command) ?? active[active.length - 1]
}

const paths: Record<Principle, string> = {
  ten: 'M12 2C7 6 4 9 4 14a8 8 0 0 0 16 0c0-5-3-8-8-12Z M9 15q1 3 4 3',
  ren: 'M4 20V8l4 4 4-10 4 10 4-4v12Z M12 14v6',
  zetsu: 'M3 3l18 18 M6 10a7 7 0 0 0 8 9 M10 5a7 7 0 0 1 9 9',
  gyo: 'M2 12Q12 -2 22 12Q12 26 2 12Z M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  in: 'M3 8q9 8 18 0 M7 11l-2 4 M17 11l2 4 M12 13v5',
  en: 'M12 12l8-6 M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5',
  ken: 'M12 2L3 6v5q1 7 9 11 8-4 9-11V6Z M12 6v11',
  ko: 'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M9 12l3-3 3 3-3 3Z',
  ryu: 'M3 8h17l-4-4 M21 16H4l4 4',
  shu: 'M12 2l9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5 M12 12v10',
}

export function signature(id: Principle) {
  const profile = NEN_PRESENTATION[id]
  const colour = '#' + profile.colours[0].toString(16).padStart(6, '0')
  return { path: paths[id], colour, seconds: 1 / profile.pulseHz }
}

export function tacticalHint(player: FighterState, id: Principle, french: boolean) {
  const split = Math.round((player.ryuShift?.attackShare ?? player.attackShare) * 100)
  const hints: Record<Principle, [string, string]> = {
    ten: ['Garde équilibrée', 'Balanced defence'],
    ren: ['Frappes renforcées', 'Stronger strikes'],
    zetsu: ['Récupération rapide · garde ouverte', 'Fast recovery · exposed'],
    gyo: ['Lecture de la garde adverse', 'Read their guard'],
    in: ['Répartition masquée sauf sous Gyo', 'Gyo can see through concealment'],
    en: [`${player.en} m · défense réduite`, `${player.en} m · reduced defence`],
    ken: ['Protection renforcée', 'Stronger defence'],
    ko: ['Autres zones exposées', 'Other zones exposed'],
    ryu: [
      `Attaque ${split}% · défense ${100 - split}%`,
      `Attack ${split}% · defence ${100 - split}%`,
    ],
    shu: ['Objet enveloppé d’aura', 'Object coated in aura'],
  }
  return hints[id][french ? 0 : 1]
}
