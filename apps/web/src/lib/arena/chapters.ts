import type { CampaignMission } from './campaign'
import type { ArenaChallenge, ChallengeObjective } from './challenges/types'
import type { FighterId } from '@black-whale/clash/types'

type Trial = Pick<
  CampaignMission,
  'id' | 'chapter' | 'terrainId' | 'formatId' | 'opponentId' | 'doctrine' | 'difficulty' | 'boss'
> & {
  title: [string, string]
  enemy: FighterId
  objectives: ChallengeObjective[]
}
const win = { kind: 'win' } as const
const use = (action: 'GYO' | 'RYU' | 'KEN' | 'KO' | 'IN', count = 1): ChallengeObjective => ({
  kind: 'use',
  action,
  count,
})
const block = (count: number): ChallengeObjective => ({ kind: 'blocks', count })
const aim = (minimum: number): ChallengeObjective => ({ kind: 'accuracy', minimum })
const reserve = (minimum: number): ChallengeObjective => ({ kind: 'aura', minimum })
const casino = 'tier-1-vip-casino'
const deck = 'tier-3-observation-deck'
const pursuit = 'tier-1-vip-casino-pursuit'
const hold = 'tier-5-warehouse'
const screen = 'tier-2-screening-room'
const hall = 'tier-1-banquet-hall'

const trials: Trial[] = [
  {
    id: 'lookout',
    chapter: 4,
    title: ['Vigie du pont', 'Deck lookout'],
    terrainId: deck,
    enemy: 'franklin',
    opponentId: 'silent-gunner',
    doctrine: 'artillery',
    difficulty: 'fighter',
    formatId: 'first-to-three',
    objectives: [use('KEN'), win],
  },
  {
    id: 'blind-spot',
    chapter: 4,
    title: ['Angle mort', 'Blind spot'],
    terrainId: screen,
    enemy: 'hanzo',
    opponentId: 'in-examiner',
    doctrine: 'deceiver',
    difficulty: 'fighter',
    formatId: 'first-to-three',
    objectives: [use('GYO'), block(1), win],
  },
  {
    id: 'dealer',
    chapter: 4,
    title: ['La mise du croupier', 'Dealer’s wager'],
    terrainId: casino,
    enemy: 'hisoka',
    opponentId: 'gum-jailer',
    doctrine: 'binder',
    difficulty: 'fighter',
    formatId: 'sudden-death',
    objectives: [aim(0.5), win],
  },
  {
    id: 'hold-line',
    chapter: 4,
    title: ['Tenir la cale', 'Hold the cargo bay'],
    terrainId: hold,
    enemy: 'phinks',
    opponentId: 'counter-student',
    doctrine: 'counter',
    difficulty: 'fighter',
    formatId: 'survival',
    objectives: [block(2), win],
  },
  {
    id: 'interception',
    chapter: 4,
    title: ['Interception au casino', 'Casino interception'],
    terrainId: pursuit,
    enemy: 'machi',
    opponentId: 'aura-auditor',
    doctrine: 'binder',
    difficulty: 'fighter',
    formatId: 'forced-mastery',
    objectives: [use('RYU'), reserve(20), win],
    boss: true,
  },
  {
    id: 'mask',
    chapter: 5,
    title: ['Sous couverture', 'Under cover'],
    terrainId: hall,
    enemy: 'illumi',
    opponentId: 'in-examiner',
    doctrine: 'deceiver',
    difficulty: 'fighter',
    formatId: 'first-to-three',
    objectives: [use('IN'), use('GYO'), win],
  },
  {
    id: 'crosswind',
    chapter: 5,
    title: ['Vent de travers', 'Crosswind'],
    terrainId: deck,
    enemy: 'franklin',
    opponentId: 'silent-gunner',
    doctrine: 'artillery',
    difficulty: 'master',
    formatId: 'first-to-three',
    objectives: [use('KEN'), aim(0.5), win],
  },
  {
    id: 'last-card',
    chapter: 5,
    title: ['Dernière carte', 'Last card'],
    terrainId: casino,
    enemy: 'hisoka',
    opponentId: 'gum-jailer',
    doctrine: 'binder',
    difficulty: 'master',
    formatId: 'sudden-death',
    objectives: [reserve(50), win],
  },
  {
    id: 'reversal',
    chapter: 5,
    title: ['Contre toute attente', 'Against the odds'],
    terrainId: screen,
    enemy: 'feitan',
    opponentId: 'counter-student',
    doctrine: 'counter',
    difficulty: 'master',
    formatId: 'first-to-three',
    objectives: [block(1), use('KO'), win],
  },
  {
    id: 'lockdown',
    chapter: 5,
    title: ['Pont verrouillé', 'Deck lockdown'],
    terrainId: pursuit,
    enemy: 'illumi',
    opponentId: 'aura-auditor',
    doctrine: 'binder',
    difficulty: 'master',
    formatId: 'forced-mastery',
    objectives: [use('RYU', 3), use('GYO'), win],
    boss: true,
  },
  {
    id: 'watch',
    chapter: 6,
    title: ['Quart de nuit', 'Night watch'],
    terrainId: hold,
    enemy: 'hanzo',
    opponentId: 'in-examiner',
    doctrine: 'deceiver',
    difficulty: 'master',
    formatId: 'survival',
    objectives: [use('GYO'), reserve(30), win],
  },
  {
    id: 'dead-centre',
    chapter: 6,
    title: ['Plein centre', 'Dead centre'],
    terrainId: deck,
    enemy: 'franklin',
    opponentId: 'silent-gunner',
    doctrine: 'artillery',
    difficulty: 'master',
    formatId: 'sudden-death',
    objectives: [aim(1), win],
  },
  {
    id: 'double-guard',
    chapter: 6,
    title: ['Double parade', 'Double parry'],
    terrainId: casino,
    enemy: 'phinks',
    opponentId: 'counter-student',
    doctrine: 'counter',
    difficulty: 'master',
    formatId: 'first-to-three',
    objectives: [block(2), aim(0.5), win],
  },
  {
    id: 'last-exit',
    chapter: 6,
    title: ['Dernière sortie', 'Last exit'],
    terrainId: pursuit,
    enemy: 'machi',
    opponentId: 'gum-jailer',
    doctrine: 'binder',
    difficulty: 'master',
    formatId: 'first-to-three',
    objectives: [use('KO'), reserve(25), win],
  },
  {
    id: 'final-audit',
    chapter: 6,
    title: ['Le prix de la maîtrise', 'The price of mastery'],
    terrainId: hall,
    enemy: 'chrollo',
    opponentId: 'aura-auditor',
    doctrine: 'binder',
    difficulty: 'master',
    formatId: 'forced-mastery',
    objectives: [use('RYU', 3), block(1), aim(0.6), win],
    boss: true,
  },
]

export const laterMissions: CampaignMission[] = trials.map(
  ({ title, objectives: _, ...trial }, i) => ({
    ...trial,
    titleFr: title[0],
    titleEn: title[1],
    challengeId: trial.id,
    requires: { challenge: trials[i - 1]?.id ?? 'zetsu' },
  }),
)
export const laterChallenges: ArenaChallenge[] = trials.map(({ id, title, objectives }) => ({
  id,
  titleFr: title[0],
  titleEn: title[1],
  objectives,
}))
