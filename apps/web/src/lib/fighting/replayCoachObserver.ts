import { guardAlternative, incomingContact } from './replayGuardProbe'
import { attackPhase, otherSide } from '@black-whale/clash/frameData'
import { visibleRecovery, coachTransitionSupported } from './replayCoachPerception'
import { probeRecoveryResponse } from './replayCoachProbe'
import { COACH_MAX_FINDINGS, COACH_MAX_PROBES, type ReplayCoachFinding } from './replayCoachTypes'
import type { FightSide, FightState } from '@black-whale/clash/types'

interface Window {
  key: string
  note: ReplayCoachFinding
  freeFrames: number
  answered: boolean
}
export function createReplayCoachObserver(side: FightSide) {
  let window: Window | null = null
  let lastKey = ''
  let lastOwnAction = 0
  let lastPunished = ''
  let probes = 0
  let round = -1
  const recent: number[] = []
  function clip(packet: number) {
    return { leadPacket: recent[0] ?? packet, stopPacket: packet + 1 }
  }
  function observeGuard(before: FightState, after: FightState, packet: number) {
    const hit = after.impact!
    if (
      !incomingContact(hit, side) ||
      probes >= COACH_MAX_PROBES ||
      findings.length >= COACH_MAX_FINDINGS
    )
      return
    probes++
    const alternative = guardAlternative(before, side, hit)
    if (!alternative) return
    add({
      id: 'guard:' + after.roundNumber + ':' + hit.sequence,
      kind: 'guard-opportunity',
      side,
      round: after.roundNumber,
      frame: after.frame,
      packet: clip(packet).leadPacket,
      ...clip(packet),
      alternative,
    })
  }
  const findings: ReplayCoachFinding[] = []
  function add(note: ReplayCoachFinding) {
    if (findings.length < COACH_MAX_FINDINGS) findings.push(note)
  }
  function close() {
    if (window && !window.answered && window.freeFrames >= (window.note.responseFrames ?? 1))
      add(window.note)
    window = null
  }
  function observeHit(before: FightState, after: FightState, packet: number) {
    const hit = after.impact
    if (!hit || hit.sequence === before.impact?.sequence) return
    if (hit.attacker === side && !hit.blocked && window) window.answered = true
    const id = `${after.roundNumber}:${hit.sequence}`
    if (!incomingPunish(after, side)) return observeGuard(before, after, packet)
    if (id === lastPunished) return
    lastPunished = id
    add({
      id: `punished:${id}`,
      ...clip(packet),
      kind: 'recovery-punished',
      side,
      round: after.roundNumber,
      frame: after.frame,
      packet: Math.max(0, lastOwnAction - 1),
    })
  }
  function observeRecovery(after: FightState, packet: number) {
    const enemy = after[otherSide(side)]
    const key = enemy.attack
      ? `${after.roundNumber}:${enemy.attack.moveId}:${after.frame - enemy.attack.frame}`
      : ''
    if (window && (key !== window.key || attackPhase(enemy) !== 'recovery')) close()
    if (!visibleRecovery(after, side)) return
    if (window) {
      window.freeFrames++
      return
    }
    if (lastKey === key || probes >= COACH_MAX_PROBES) return
    lastKey = key
    probes++
    const frames = probeRecoveryResponse(after, side)
    if (frames === null) return
    window = {
      key,
      freeFrames: 1,
      answered: false,
      note: {
        id: `recovery:${key}`,
        ...clip(packet),
        kind: 'recovery-opportunity',
        side,
        round: after.roundNumber,
        frame: after.frame,
        packet,
        responseFrames: frames,
      },
    }
  }
  return {
    observe(before: FightState, after: FightState, packet: number) {
      if (round !== after.roundNumber) {
        round = after.roundNumber
        recent.length = 0
        lastOwnAction = packet
        window = null
      }
      if (!coachTransitionSupported(before, after)) {
        recent.length = 0
        lastOwnAction = packet
        window = null
        return
      }
      if (before[side].attack?.frame === 0) lastOwnAction = packet
      recent.push(packet)
      if (recent.length > 31) recent.shift()
      observeHit(before, after, packet)
      observeRecovery(after, packet)
    },
    finish: close,
    get findings() {
      return findings.slice()
    },
    get probes() {
      return probes
    },
  }
}

function incomingPunish(state: FightState, side: FightSide) {
  const hit = state.impact
  return Boolean(hit && hit.attacker !== side && hit.punish && !hit.blocked && hit.damage > 0)
}
