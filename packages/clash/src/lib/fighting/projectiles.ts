import {
  type ProjectileProfile,
  projectile,
  projectileProfile,
  physicalRangedUnavailable,
} from './rangedAttack'
import { retainProjectileInterception } from './audio/projectileAudioEvents'
import { interceptProjectileWorld } from './projectileInterception'
import { passProjectileThroughDoor } from './voconteDoorProjectiles'
import { rosterProjectileTarget } from './rosterGuestContacts'
import { canReceiveCombatHit } from './combatTargets'
import { bodyguardShotHeight } from './bodyguardFirearms'
import { travelKallutoPaper } from './kallutoFlight'
import { paperZonePoint } from './kallutoPaper'
import { advanceJupiter } from './jupiterFlight'
import { commitProjectileNen } from './nenProjectiles'
import { travelFightProjectile, keepFightProjectile } from './projectileFlight'
import { spendCamillaRound } from './camillaWeapon'
import { spendFirearmRound } from './nenPillars'
import { spendHinrighKnife, hinrighRangedBody } from './hinrighKnives'
import { spendBiohazardGunRound } from './biohazardGun'
import { spendPrinceRound } from './princeSidearm'
import { thetaShotAim } from './thetaFirearm'
import { remotePunchCanHit, spawnRemotePunch } from './remotePunch'
import { benjaminBurstReady } from './benjaminWeapon'
import { comboShotHeight } from './culdceptHold'
import { spawnFranklinBarrage } from './franklinBarrage'
import { attackPhase, boxesOverlap, hurtboxes, otherSide, type FightBox } from './frameData'
import {
  bindGumThrow,
  travelGumProjectile,
  gumProjectileCanHit,
  settleGumProjectile,
  advanceGumObjectNen,
} from './bungeeProjectiles'
import type { ArcadeFighter, FightProjectile, FightSide, FightState } from './types'

export function spawnRangedProjectiles(state: FightState): FightState {
  const barrage = spawnFranklinBarrage(spawnFranklinBarrage(state, 'player'), 'opponent')
  const remote = spawnRemotePunch(spawnRemotePunch(barrage, 'player'), 'opponent')
  return spawnForSide(spawnForSide(remote, 'player'), 'opponent')
}

function spawnForSide(state: FightState, side: FightSide): FightState {
  const fighter = hinrighRangedBody(state[side])
  if (
    physicalRangedUnavailable(fighter) ||
    ['bonolenov', 'leorio', 'franklin', 'kalluto'].includes(fighter.id) ||
    fighter.hanzoProjection ||
    fighter.attack?.kind !== 'ranged' ||
    !benjaminBurstReady(fighter) ||
    attackPhase(fighter) !== 'active'
  ) {
    return state
  }
  const profile = projectileProfile(fighter.id)
  const aim =
    fighter.id === 'theta'
      ? thetaShotAim(fighter)
      : { y: bodyguardShotHeight(fighter, profile.y), targetZone: 'torso' as const }
  const projectile: FightProjectile = {
    id: state.nextProjectileId,
    owner: side,
    fighterId: fighter.id,
    x: fighter.x + fighter.facing * 3.4,
    y: comboShotHeight(state, side, fighter.y + aim.y),
    velocityX: fighter.facing * profile.speed,
    width: profile.width,
    height: profile.height,
    damage: profile.damage,
    hitstun: profile.hitstun,
    blockstun: profile.blockstun,
    hitstop: profile.hitstop,
    knockback: profile.knockback,
    targetZone: aim.targetZone,
    guard: 'mid',
    canHitDowned: Boolean(fighter.attack.accel),
    shape: profile.shape,
    colour: profile.colour,
    ...rangedMaterial(fighter, profile),
    concealed: fighter.attack.concealed,
    illusionHarmless: fighter.futureIllusionActive,
    age: 0,
    lifetime: 120,
  }
  const gum = bindGumThrow(state, projectile)
  return {
    ...gum.state,
    [side]: {
      ...spendRangedObject(gum.state[side]),
      attack: {
        ...fighter.attack,
        projectileSpawned: true,
        projectilesSpawned: (fighter.attack.projectilesSpawned ?? 0) + 1,
        impacted: true,
      },
    },
    projectiles: [
      ...gum.state.projectiles,
      { ...commitProjectileNen(gum.shot, fighter), hatsuPower: 1 },
    ],
    nextProjectileId: state.nextProjectileId + 1,
  }
}

function rangedMaterial(
  fighter: ArcadeFighter,
  profile: ProjectileProfile,
): Pick<FightProjectile, 'matter' | 'materialCopyId'> {
  const copyId = fighter.id === 'illumi' ? fighter.equipmentProps?.needles?.copyId : undefined
  return { matter: copyId ? 'nen' : profile.matter, materialCopyId: copyId }
}

export interface ProjectileHit {
  targetBody?: string
  projectile: FightProjectile
  defenderSide: FightSide
  position: { x: number; y: number }
}

export function advanceProjectiles(
  state: FightState,
  step: number,
): { state: FightState; hits: ProjectileHit[] } {
  const hits: ProjectileHit[] = []
  const kept: FightProjectile[] = []
  for (const held of state.projectiles) {
    const moved = advanceProjectileMotion(state, held, step)
    if (!moved) continue
    const passage = passProjectileThroughDoor(state, { projectile: moved, previousX: held.x })
    const projectile = passage.projectile
    const contact = interceptProjectileWorld(state, passage)
    state = contact.state
    if (contact.intercepted) {
      state = retainProjectileInterception(state, projectile, contact.terrain)
      if (contact.terrain && projectile.gumFlight) kept.push(settleGumProjectile(projectile, true))
      continue
    }
    const hit = projectileHit(state, projectile)
    if (hit) {
      hits.push(hit)
      if (projectile.remotePunch)
        projectile.remotePunch = { ...projectile.remotePunch, struck: true }
    }
    if (keepFightProjectile(projectile, Boolean(hit)))
      kept.push(settleGumProjectile(projectile, Boolean(hit)))
  }
  return { state: { ...state, projectiles: kept }, hits }
}
function projectileHit(state: FightState, projectile: FightProjectile): ProjectileHit | null {
  const defenderSide = otherSide(projectile.owner)
  const contact = rosterProjectileTarget(
    state,
    { projectile, main: projectileCollision(projectile, state[defenderSide]) },
    projectileCollision,
  )
  if (!contact) return null
  return {
    projectile,
    defenderSide,
    position: contact.position,
    ...(contact.targetBody ? { targetBody: contact.targetBody } : {}),
  }
}

function projectileCollision(
  projectile: FightProjectile,
  defender: ArcadeFighter,
): { x: number; y: number } | null {
  if (
    projectile.illusionHarmless ||
    !gumProjectileCanHit(projectile) ||
    !remotePunchCanHit(projectile) ||
    !canReceiveCombatHit(defender, projectile.canHitDowned)
  )
    return null
  if (projectile.kallutoPaper) {
    const point = paperZonePoint(defender, projectile.targetZone)
    if (
      Math.abs(projectile.x - point.x) > projectile.width + 1.5 ||
      Math.abs(projectile.y - point.y) > projectile.height + 1
    )
      return null
  }
  const box: FightBox = {
    left: projectile.x - projectile.width,
    right: projectile.x + projectile.width,
    bottom: projectile.y - projectile.height,
    top: projectile.y + projectile.height,
  }
  const hurtbox = hurtboxes(defender).find((candidate) => boxesOverlap(box, candidate))
  if (!hurtbox) return null
  return {
    x: (Math.max(box.left, hurtbox.left) + Math.min(box.right, hurtbox.right)) / 2,
    y: (Math.max(box.bottom, hurtbox.bottom) + Math.min(box.top, hurtbox.top)) / 2,
  }
}

function advanceProjectileMotion(
  state: FightState,
  held: FightProjectile,
  step: number,
): FightProjectile | null {
  if (held.gumFlight) return advanceGumObjectNen(travelGumProjectile(state, held, step))
  if (held.jupiter) return advanceJupiter(state, held, step) ?? null
  return held.kallutoPaper
    ? travelKallutoPaper(state, held, step)
    : travelFightProjectile(held, step)
}

function spendRangedObject(fighter: ArcadeFighter): ArcadeFighter {
  fighter = hinrighRangedBody(fighter)
  const spent = spendPrinceRound(spendFirearmRound(spendHinrighKnife(spendCamillaRound(fighter))))
  return (fighter.nenOwner ?? fighter.id) === 'camilla' ? spent : spendBiohazardGunRound(spent)
}

export {
  RANGED_AURA_COST,
  type ProjectileProfile,
  projectileProfile,
  canUseRangedAttack,
  rangedAuraCost,
} from './rangedAttack'
