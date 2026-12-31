import { RANGED_AURA_COST, rangedAuraCost } from './rangedCost'
import { BODYGUARD_PISTOL, hasBodyguardFirearm } from './bodyguardFirearms'
import { hasIllumiNeedles } from './illumiEquipment'
import { paperAvailable } from './kallutoPaper'
import { paperStockReady } from './kallutoMaterials'
import { illumiBodyFree } from './illumiState'
import { battleRangedAvailable } from './battleCantabileRules'
import { predatorNenLocked } from './predatorSeal'
import { CAMILLA_PISTOL, camillaCanFire } from './camillaWeapon'
import { firearmCanShoot } from './nenPillars'
import { hinrighCanThrow } from './hinrighKnives'
import { hasPrinceSidearm, princeCanFire, princeSidearmId } from './princeSidearm'
import { hasMoveResources } from './movesets'
import { moveForSlot } from './moveCatalogue'
import { franklinNenAvailable } from './franklinAttack'
import type { ArcadeFighter, FighterId, ProjectileMatter, ProjectileShape } from './types'

export interface ProjectileProfile {
  matter: ProjectileMatter
  labelFr: string
  labelEn: string
  shape: ProjectileShape
  colour: string
  speed: number
  damage: number
  hitstun: number
  blockstun: number
  hitstop: number
  knockback: number
  width: number
  height: number
  y: number
}

/**
 * `matter` says what Shizuku's Blinky may swallow: real objects (cards, bullets,
 * needles, paper, stones) but never conjured or emitted aura, nor Hinrigh's
 * living weapons.
 *
 * Only attacks the character is actually shown carrying or producing belong
 * here. Everyone else still gets the shared ranged arcade action, but throws a
 * mundane stone instead of gaining an invented Nen technique.
 */
const CANONICAL_PROJECTILES: Partial<Record<FighterId, ProjectileProfile>> = {
  gon: projectile({
    matter: 'nen',
    labels: ['Jajanken · Papier', 'Jajanken · Paper'],
    shape: 'orb',
    colour: '#ebc86a',
    speed: 42,
    damage: 7,
    size: [1.05, 0.8],
  }),
  hisoka: projectile({
    matter: 'object',
    labels: ['Carte', 'Card'],
    shape: 'card',
    colour: '#ff5fb7',
    speed: 68,
    damage: 8,
    size: [0.85, 0.45],
  }),
  musse: {
    ...projectile({
      matter: 'object',
      labels: ['Pistolet', 'Handgun'],
      shape: 'bullet',
      colour: '#e0d4b5',
      speed: 84,
      damage: 10,
      size: [0.45, 0.2],
    }),
    y: 11.4,
  },
  benjamin: projectile({
    matter: 'object',
    labels: ['Mitraillette · Rafale', 'Machine Gun · Burst'],
    shape: 'bullet',
    colour: '#d8c7a0',
    speed: 76,
    damage: 5,
    size: [0.65, 0.28],
  }),
  feitan: projectile({
    matter: 'object',
    labels: ['Pointe du parapluie', 'Umbrella spike'],
    shape: 'bullet',
    colour: '#cbd5e1',
    speed: 72,
    damage: 10,
    size: [0.9, 0.3],
  }),
  theta: projectile({
    matter: 'object',
    labels: ['Tir de pistolet', 'Handgun shot'],
    shape: 'bullet',
    colour: '#d8c7a0',
    speed: 76,
    damage: 10,
    size: [0.55, 0.2],
  }),
  franklin: projectile({
    matter: 'nen',
    labels: ['Balles d’aura', 'Aura bullets'],
    shape: 'bullet',
    colour: '#ef4444',
    speed: 82,
    damage: 11,
    size: [0.6, 0.24],
  }),
  machi: projectile({
    matter: 'nen',
    labels: ['Aiguille de pistage', 'Tracking needle'],
    shape: 'chain',
    colour: '#f472b6',
    speed: 60,
    damage: 8,
    size: [1.2, 0.3],
  }),
  illumi: projectile({
    matter: 'object',
    labels: ['Aiguille', 'Needle'],
    shape: 'needle',
    colour: '#a78bfa',
    speed: 74,
    damage: 9,
    size: [0.72, 0.22],
  }),
  kalluto: projectile({
    matter: 'object',
    labels: ['Confetti', 'Confetti'],
    shape: 'card',
    colour: '#fb7185',
    speed: 66,
    damage: 4,
    size: [0.7, 0.6],
  }),
  bonolenov: projectile({
    matter: 'nen',
    labels: ['Jupiter · Danse', 'Jupiter · Dance'],
    shape: 'orb',
    colour: '#d8aa72',
    speed: 84,
    damage: 38,
    size: [12, 12],
  }),
  hinrigh: projectile({
    matter: 'object',
    labels: ['Couteau réel', 'Real knife'],
    shape: 'needle',
    colour: '#d1d5db',
    speed: 76,
    damage: 10,
    size: [0.85, 0.22],
  }),
  leorio: projectile({
    matter: 'nen',
    labels: ['Poing à distance', 'Remote Punch'],
    shape: 'remote-fist',
    colour: '#bcecff',
    speed: 0,
    damage: 19,
    size: [1.6, 1.5],
  }),
}

const THROWN_STONE = projectile({
  matter: 'object',
  labels: ['Pierre', 'Stone'],
  shape: 'stone',
  colour: '#81715f',
  speed: 46,
  damage: 8,
  size: [0.72, 0.58],
})

interface ProjectileOptions {
  matter: ProjectileMatter
  labels: [string, string]
  shape: ProjectileShape
  colour: string
  speed: number
  damage: number
  size: [number, number]
}

export function projectile(options: ProjectileOptions): ProjectileProfile {
  return {
    matter: options.matter,
    labelFr: options.labels[0],
    labelEn: options.labels[1],
    shape: options.shape,
    colour: options.colour,
    speed: options.speed,
    damage: options.damage,
    width: options.size[0],
    height: options.size[1],
    hitstun: 13,
    blockstun: 9,
    hitstop: 5,
    knockback: 2.2,
    y: 6.1,
  }
}

export function projectileProfile(id: FighterId): ProjectileProfile {
  if (id === 'camilla' || princeSidearmId(id)) return CAMILLA_PISTOL
  return CANONICAL_PROJECTILES[id] ?? (hasBodyguardFirearm(id) ? BODYGUARD_PISTOL : THROWN_STONE)
}

export function canUseRangedAttack(fighter: ArcadeFighter): boolean {
  if (physicalRangedUnavailable(fighter)) return false
  if (fighter.id === 'kalluto' && (!paperAvailable(fighter) || !paperStockReady(fighter, 'plant')))
    return false
  if (fighter.id === 'illumi' && !hasIllumiNeedles(fighter)) return false
  if (!illumiBodyFree(fighter)) return false
  return battleRangedAvailable(fighter) ?? standardRangedAvailable(fighter)
}

export function physicalRangedUnavailable(fighter: ArcadeFighter): boolean {
  return (
    !firearmCanShoot(fighter) ||
    !camillaCanFire(fighter) ||
    !princeCanFire(fighter) ||
    !hinrighCanThrow(fighter) ||
    fighter.biohazardGunRounds === 0 ||
    Boolean(fighter.biohazardGun) ||
    Boolean(fighter.weaponsConfiscated && projectileProfile(fighter.id).matter === 'object')
  )
}

function standardRangedAvailable(fighter: ArcadeFighter): boolean {
  if (predatorNenLocked(fighter) && rangedAuraCost(fighter.id) > 0) return false
  if (fighter.id === 'franklin' && !franklinNenAvailable(fighter)) return false
  if (fighter.hanzoProjection) return false
  if (hasBodyguardFirearm(fighter.id)) return true
  if (fighter.id === 'leorio')
    return hasMoveResources(fighter, moveForSlot('leorio', 'neutralSpecial')!)
  return ordinaryRangedReady(fighter)
}

function ordinaryRangedReady(fighter: ArcadeFighter): boolean {
  return (
    ['benjamin', 'theta', 'camilla', 'hinrigh'].includes(fighter.id) ||
    hasPrinceSidearm(fighter) ||
    (fighter.aura >= RANGED_AURA_COST && fighter.nen.mode !== 'zetsu')
  )
}

export { RANGED_AURA_COST, rangedAuraCost } from './rangedCost'
