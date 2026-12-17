import { objectiveIds, type ObjectiveId } from './objectives'
import type { ArenaProfile } from './profile'

export interface Career {
  streak: number
  best: number
  cleared: ObjectiveId[]
}

export function count(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0
}

export function readCareer(value?: Career): Career {
  const streak = count(value?.streak)
  const cleared = value?.cleared
  return {
    streak,
    best: Math.max(streak, count(value?.best)),
    cleared: Array.isArray(cleared) ? objectiveIds.filter((id) => cleared.includes(id)) : [],
  }
}

export function advanceCareer(
  previous: Career | undefined,
  won: boolean,
  trial?: ObjectiveId,
): Career {
  const career = readCareer(previous)
  career.streak = won ? career.streak + 1 : 0
  career.best = Math.max(career.best, career.streak)
  if (won && trial && !career.cleared.includes(trial)) career.cleared.push(trial)
  return career
}

const titles = [
  ['Recrue', 'Rookie'],
  ['Challenger', 'Challenger'],
  ['Vétéran', 'Veteran'],
  ['Expert', 'Expert'],
  ['Maître', 'Master'],
]

// Derive XP from the original profile so older saves get credit without a second ledger.
export function standing(profile: ArenaProfile) {
  const career = readCareer(profile.career)
  const xp = 10 * profile.bouts + 15 * profile.wins + 25 * career.cleared.length
  const level = Math.floor(xp / 100) + 1
  const tier = Math.min(titles.length - 1, Math.floor((level - 1) / 3))
  return {
    ...career,
    xp,
    level,
    title: titles[tier],
    next: titles[tier + 1],
    nextLevel: (tier + 1) * 3 + 1,
  }
}

export function reward(before: ArenaProfile, after: ArenaProfile, fr: boolean) {
  const prior = standing(before)
  const current = standing(after)
  const label = fr ? 'Niveau' : 'Level'
  const gain = '+' + (current.xp - prior.xp) + ' XP'
  const badge = current.cleared.length > prior.cleared.length
  const promotion = current.level > prior.level
  return [
    gain,
    badge ? (fr ? 'Nouvelle médaille' : 'New medal') : '',
    (promotion ? '↑ ' : '') + label + ' ' + current.level,
    current.title[fr ? 0 : 1],
    (current.xp % 100) + '/100 XP',
  ]
    .filter(Boolean)
    .join(' · ')
}
