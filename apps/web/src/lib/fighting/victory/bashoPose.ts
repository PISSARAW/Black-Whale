import { Quaternion, Vector3 } from 'three'
import type { VictoryContext } from './types'
import { localToHead } from './pose'
import { guardHand } from './personalGuardStaging'
import { poetHand } from './bashoHands'
import { stageBasho } from './bashoStaging'
import { bashoBeat, bashoPaperFlight, bashoWriting, BASHO_TIMING as T } from './bashoTrack'
import { ease } from '@black-whale/clash/victory/resources'

function rivalHands(context: VictoryContext) {
  const { age, hero, victim } = context
  const attack = ease((age - T.dodge + 23) / 42) * (1 - ease((age - 797) / 33))
  const pain = ease((age - T.impact) / 24) * (1 - ease((age - T.vanished + 96) / 96))
  const gap = victim.root.position.clone().add(new Vector3(-0.49, hero.height * 0.74, 0.085))
  const distance = victim.height / 2
  for (const side of ['left', 'right'] as const) {
    const sign = side === 'left' ? -1 : 1
    const guard = localToHead(
      victim,
      new Vector3(sign * 0.18, -0.39, 0.25).multiplyScalar(distance),
    )
    guard.y += (side === 'left' ? -0.13 : 0.11) * pain
    guard.z += (side === 'left' ? 0.14 : -0.047) * pain
    if (side === 'right') guard.lerp(gap, attack)
    guardHand(victim, side, guard)
  }
}

function releasedPage(page: Vector3, pageQ: Quaternion, age: number) {
  const t = bashoPaperFlight(age)
  return {
    page: page.clone().add(new Vector3(0.39 * t, 0.46 * t, -0.2 * t)),
    pageQ: pageQ
      .clone()
      .multiply(
        new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 0.7 * t + 0.12 * Math.sin(t * 7)),
      ),
  }
}

export function bashoPose(context: VictoryContext) {
  const { hero, age } = context
  const contact = stageBasho(context)
  const beat = bashoBeat(age)
  const inspiration = ease(age / 70) * (1 - ease((age - 106) / 74))
  const read = ease((age - T.writing + 25) / 45) * (1 - ease((age - T.written) / 36))
  hero.head.rotation.x += -0.23 * inspiration + 0.19 * read
  hero.head.rotation.y += -0.12 * inspiration
  hero.root.updateWorldMatrix(true, true)

  const orientation = hero.root.getWorldQuaternion(new Quaternion())
  const pageQ = orientation
    .clone()
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.62))
  const page = hero.head
    .getWorldPosition(new Vector3())
    .add(new Vector3(0.018, -0.52, 0.37).applyQuaternion(orientation))
  const pageGrip = new Vector3(-0.15, -0.085, 0).applyQuaternion(pageQ)
  const penAxis = new Vector3(0.028, 0.113, 0.062).applyQuaternion(pageQ)
  const inkHand = page
    .clone()
    .add(new Vector3(-0.12, 0.055, 0.02).applyQuaternion(pageQ))
    .add(penAxis)
  const handsReady = ease((age - 54) / 51)
  const guard = ease((age - T.written) / 85) * (1 - ease((age - 1050) / 93))
  const release = ease((age - T.release) / 31)
  const leftGuard = localToHead(hero, new Vector3(-0.13, -0.64, 0.16))
  const rightGuard = localToHead(hero, new Vector3(0.18, -0.43, 0.13))
  const brushAway = localToHead(hero, new Vector3(0.22, -0.65, 0.05))
  const leftHold = page.clone().add(pageGrip)
  const leftRest = localToHead(hero, new Vector3(-0.2, -0.91, 0.055))
  const rightRest = localToHead(hero, new Vector3(0.21, -0.89, 0.055))
  const left = leftGuard
    .clone()
    .lerp(leftHold, handsReady * (1 - guard) * (1 - release))
    .lerp(leftRest, release)
  const cock = ease((age - 813) / 20) * (1 - ease((age - 833) / 14))
  rightGuard.add(new Vector3(0.015, 0.08, -0.12).applyQuaternion(orientation).multiplyScalar(cock))
  const right = brushAway
    .clone()
    .lerp(inkHand, handsReady)
    .lerp(rightGuard, guard)
    .lerp(contact, beat.extension)
    .lerp(brushAway, ease((age - T.quote + 42) / 42))
    .lerp(rightRest, ease((age - T.quote) / 45))
  const handErrors = [poetHand(hero, 'left', left), poetHand(hero, 'right', right)]
  const hand = hero.root.getObjectByName('hand-right')!.getWorldPosition(new Vector3())
  const heldPage = hero.root
    .getObjectByName('hand-left')!
    .getWorldPosition(new Vector3())
    .sub(pageGrip)
  rivalHands(context)

  const paper =
    age >= T.release
      ? releasedPage(leftHold.sub(pageGrip), pageQ, age)
      : {
          page: heldPage,
          pageQ,
        }
  return { ...paper, penAxis, hand, handErrors, contact, beat, writing: bashoWriting(age) }
}
export type BashoPose = ReturnType<typeof bashoPose>
