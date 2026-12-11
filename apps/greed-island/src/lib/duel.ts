import { nenDefenceFactor } from '../../../../packages/nen-engine/src/techniques'
import type { IslandNen } from './islandNen'
import type { Hatsu, NenCast } from './nenHatsu'
import { distance, stepToward, walk, walkable, type Point } from './terrain'

import { practiceField, practiceOpponent } from './placeLayout'

export const duelCentre = practiceField
export const opponentHome = practiceOpponent
export { opponent } from './tourCharacters'
export const challengeRange = 7
const retreatRange = 13

type AttackKind = 'light' | 'heavy' | 'chain' | 'strike' | 'song'
type Attack = {
  kind: AttackKind
  started: number
  yaw: number
  target: Point
  resolved: boolean
}
type Phase = 'waiting' | 'active' | 'won' | 'lost' | 'retreated'
type Stance = 'approach' | 'guard' | 'windup' | 'strike' | 'recover' | 'calmed'
export type DuelView = {
  phase: Phase
  health: number
  opponentHealth: number
  stance: Stance
  guarding: boolean
  hiddenAura: boolean
  message: string
  opponent?: string
  trapped?: boolean
}

const attacks: Record<AttackKind, { hit: number; end: number; range: number; damage: number }> = {
  light: { hit: 0.19, end: 0.44, range: 2.45, damage: 12 },
  heavy: { hit: 0.35, end: 0.83, range: 2.65, damage: 22 },
  chain: { hit: 0.31, end: 0.72, range: 6.8, damage: 27 },
  strike: { hit: 0.46, end: 0.88, range: 1.65, damage: 31 },
  song: { hit: 0.42, end: 0.7, range: 6.2, damage: 0 },
}

export const waitingDuel: DuelView = {
  phase: 'waiting',
  health: 100,
  opponentHealth: 100,
  stance: 'approach',
  guarding: false,
  hiddenAura: false,
  message: '',
}

export function bearing(from: Point, to: Point) {
  return Math.atan2(to.x - from.x, (to.y - from.y) / 1.5)
}

export function ahead(origin: Point, yaw: number, length: number) {
  return {
    x: origin.x + Math.sin(yaw) * length,
    y: origin.y + Math.cos(yaw) * length * 1.5,
  }
}

function inFront(from: Point, to: Point, yaw: number) {
  return distance(from, to) < 0.3 || Math.cos(bearing(from, to) - yaw) > 0.34
}

type Frame = {
  time: number
  elapsed: number
  position: Point
  nen: IslandNen
  bridgeOpen: boolean
}

function hatsuTarget(
  kind: 'chain' | 'strike' | 'song',
  origin: { position: Point; yaw: number },
  enemy: Point,
) {
  const { position, yaw } = origin
  if (kind === 'song') return position
  const reach = kind === 'strike' ? 8.6 : 6.8
  if (inFront(position, enemy, yaw) && distance(position, enemy) <= reach) return { ...enemy }
  return ahead(position, yaw, reach)
}

type Arena = {
  name: string
  centre: Point
  home: Point
  pit?: Point
  impact?: (started: number) => boolean
}

const practiceArena: Arena = {
  name: 'Hanzo',
  centre: duelCentre,
  home: opponentHome,
}

export function makeDuel(onView: (state: DuelView) => void, interruptHatsu: () => void) {
  let arena = practiceArena
  let view = waitingDuel
  let enemy = arena.home
  let enemyYaw = -0.5
  let attack: Attack | undefined
  let time = 0
  let phaseStarted = 0
  let exchange = 0
  let surprisedUntil = 0
  let playerHitAt = -10
  let enemyHitAt = -10
  let started = 0

  function change(update: Partial<DuelView>) {
    view = { ...view, ...update }
    onView(view)
  }

  function stance(next: Stance, message: string, hiddenAura = false) {
    phaseStarted = time
    change({ stance: next, message, hiddenAura })
  }

  function finish(phase: 'won' | 'lost' | 'retreated', message: string) {
    attack = undefined
    interruptHatsu()
    change({ phase, guarding: false, hiddenAura: false, message })
  }

  function start(position: Point, next: Arena = practiceArena) {
    if (view.phase === 'active' || distance(position, next.centre) > challengeRange) return false
    arena = next
    enemy = arena.home
    started = Date.now()
    enemyYaw = bearing(enemy, position)
    attack = undefined
    phaseStarted = time
    exchange = 0
    surprisedUntil = time
    change({
      ...waitingDuel,
      phase: 'active',
      opponent: arena.name,
      message: arena.pit
        ? 'Genthru s’avance. Attire-le de l’autre côté de la fosse.'
        : `${arena.name} s’avance. Oriente-toi vers lui pour frapper.`,
    })
    return true
  }

  function queue(kind: AttackKind, frame: { yaw: number; target?: Point }) {
    if (view.phase !== 'active' || attack || view.guarding) return false
    attack = {
      kind,
      started: time,
      yaw: frame.yaw,
      target: frame.target ?? enemy,
      resolved: false,
    }
    return true
  }

  function prepareHatsu(
    hatsu: Hatsu,
    frame: { position: Point; yaw: number; bridgeOpen: boolean },
  ) {
    if (view.phase !== 'active') return undefined
    const { position, yaw, bridgeOpen } = frame
    const at = { ...position }
    if (attack || view.guarding)
      return { message: 'Attends la fin de ton geste pour lancer le Hatsu.' }
    if (hatsu.kind === 'rest')
      return {
        cast: { hatsu, origin: at, target: at, elapsed: 0, combat: true },
        message: `Cookie restaure ton aura. Un coup de ${arena.name} interrompt le soin.`,
      }

    const kind = hatsu.kind === 'seek' ? 'chain' : hatsu.kind
    const endpoint = hatsuTarget(kind, frame, enemy)
    if (kind === 'strike' && !walkable(endpoint, bridgeOpen))
      return { message: 'Vise un point au sol à portée du poing.' }
    queue(kind, { yaw, target: endpoint })
    const cast: NenCast = {
      hatsu,
      origin: at,
      target: endpoint,
      elapsed: 0,
      combat: true,
    }
    return {
      cast,
      message: `${hatsu.name} · ${kind === 'song' ? 'reste immobile' : 'attaque lancée'}.`,
    }
  }

  function connected(move: Attack, position: Point) {
    const range = attacks[move.kind].range
    if (move.kind === 'strike') return distance(enemy, move.target) <= range
    if (move.kind === 'song') return distance(position, enemy) <= range
    return distance(position, enemy) <= range && inFront(position, enemy, move.yaw)
  }

  function damageOpponent(move: Attack, frame: Frame) {
    const blocked = view.stance === 'guard' && !(view.hiddenAura && frame.nen.technique.gyo)
    const ren = frame.nen.technique.mode === 'ren' ? 1.27 : 1
    const damage = Math.round(attacks[move.kind].damage * ren * (blocked ? 0.32 : 1))
    enemyHitAt = time
    change({
      opponentHealth: Math.max(arena.pit ? 1 : 0, view.opponentHealth - damage),
      message: blocked ? `${arena.name} bloque.` : `${arena.name} est touché.`,
    })
    if (!view.opponentHealth)
      finish('won', `Victoire. ${arena.name} te laisse reprendre l’exploration.`)
    else if (!blocked && move.kind !== 'light') {
      enemy = walk(enemy, ahead(enemy, bearing(frame.position, enemy), 0.38), frame.bridgeOpen)
      stance('recover', `${arena.name} recule sous l’impact.`)
    }
  }

  function land(move: Attack, frame: Frame) {
    if (move.kind !== 'light' && move.kind !== 'heavy' && !frame.nen.cast) return
    if (!connected(move, frame.position))
      return change({ message: 'Hors de portée ou hors de l’axe.' })
    if (move.kind !== 'song') return damageOpponent(move, frame)
    surprisedUntil = time + 2.35
    stance('calmed', `${arena.name} est apaisé par la sonate.`)
  }

  function advanceAttack(frame: Frame) {
    if (!attack) return
    const age = time - attack.started
    if (!attack.resolved && age >= attacks[attack.kind].hit) {
      attack.resolved = true
      land(attack, frame)
    }
    if (attack && age >= attacks[attack.kind].end) attack = undefined
  }

  function enemyStrike(frame: Frame) {
    const littleFlower = arena.name === 'Genthru' && exchange % 3 === 1
    if (
      distance(enemy, frame.position) > (littleFlower ? 2.25 : 2.7) ||
      !inFront(enemy, frame.position, enemyYaw)
    )
      return stance('strike', `Tu as évité l’attaque de ${arena.name}.`)
    const protection = nenDefenceFactor(frame.nen.technique)
    const strength = littleFlower ? 34 : arena.pit ? 24 : 19
    const damage = Math.round(strength * (1 - protection * 0.32) * (view.guarding ? 0.32 : 1))
    playerHitAt = time
    if (!view.guarding) {
      attack = undefined
      interruptHatsu()
    }
    change({ health: Math.max(0, view.health - damage) })
    reportEnemyStrike(littleFlower)
  }

  function reportEnemyStrike(littleFlower: boolean) {
    if (!view.health)
      finish(
        'lost',
        `${arena.name} remporte le duel. Tu peux reprendre l’exploration ou réessayer.`,
      )
    else
      stance(
        'strike',
        view.guarding
          ? 'Coup bloqué.'
          : littleFlower
            ? 'Petite Fleur te touche.'
            : `${arena.name} te touche.`,
      )
  }

  function approach(frame: Frame) {
    enemyYaw = bearing(enemy, frame.position)
    if (distance(enemy, frame.position) > 1.95) {
      const speed = frame.nen.technique.in ? 0.31 : 0.43
      enemy = walk(
        enemy,
        stepToward(enemy, frame.position, frame.elapsed * speed),
        frame.bridgeOpen,
      )
      return
    }
    exchange++
    if (exchange % 3 === 2) stance('guard', `${arena.name} prend sa garde.`, true)
    else if (arena.name === 'Genthru' && exchange % 3 === 1)
      stance('windup', 'Genthru tend la main pour saisir sa cible. Garde tes distances.')
    else stance('windup', `${arena.name} prépare un coup. Écarte-toi ou garde.`)
  }

  function advanceOpponent(frame: Frame) {
    const age = time - phaseStarted
    if (view.stance === 'approach') return approach(frame)
    if (view.stance === 'windup') {
      if (age >= 0.64) enemyStrike(frame)
      return
    }
    if (view.stance === 'calmed') {
      if (time >= surprisedUntil) stance('approach', `${arena.name} reprend ses esprits.`)
      return
    }
    const reactions = {
      strike: {
        delay: 0.27,
        next: 'recover',
        message: `${arena.name} se rétablit.`,
      },
      guard: {
        delay: 0.95,
        next: 'windup',
        message: `${arena.name} prépare un coup.`,
      },
      recover: { delay: 0.7, next: 'approach', message: '' },
    } as const
    const { delay, next, message } = reactions[view.stance]
    if (age >= delay) stance(next, message)
  }

  function advanceTrap() {
    if (!arena.pit || distance(enemy, arena.pit) > 0.9) return false
    if (!view.trapped) {
      attack = undefined
      change({
        trapped: true,
        guarding: false,
        hiddenAura: false,
        message: 'Genthru tombe dans la fosse. Actionne la corde au bord du piège.',
      })
    }
    if (arena.impact?.(started)) {
      change({ opponentHealth: 0 })
      finish('won', 'Le rocher tombe dans la fosse. Genthru est vaincu.')
    }
    return true
  }

  return {
    start,
    prepareHatsu,
    queue,
    guard(guarding: boolean) {
      if (guarding && attack) return
      if (view.phase === 'active' && view.guarding !== guarding) change({ guarding })
    },
    heal() {
      if (view.phase !== 'active' || view.health >= 100) return false
      change({
        health: 100,
        message: 'Le Souffle de l’Archange a guéri tes blessures.',
      })
      return true
    },
    leave() {
      if (view.phase === 'active') finish('retreated', 'Tu as quitté le duel.')
    },
    tick(frame: Frame) {
      time = frame.time
      if (view.phase !== 'active') return
      if (distance(frame.position, arena.centre) > retreatRange)
        return finish('retreated', 'Tu as quitté la zone du duel.')
      if (advanceTrap()) return
      advanceAttack(frame)
      if (view.phase === 'active') advanceOpponent(frame)
    },
    pose() {
      return { view, enemy, enemyYaw, attack, time, playerHitAt, enemyHitAt }
    },
  }
}

export type Duel = ReturnType<typeof makeDuel>
