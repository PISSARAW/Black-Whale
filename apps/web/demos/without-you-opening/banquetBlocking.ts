import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { face, rising, ease, type Mouth } from './cast'
import { greet, linkedHands } from './greeting'
import {
  continueAtBanquet,
  dinnerFugetsu,
  dinnerKacho,
  fugetsu,
  guests,
  host,
  kacho,
  nasubi,
  oito,
  royal,
  spectators,
  woble,
} from './film'

export function toast(t: number) {
  const glance = ease(4.25, 5.11, t) * (1 - ease(6.12, 6.92, t))
  const answer = ease(4.71, 5.51, t) * (1 - ease(6.07, 6.72, t))
  kacho.update(t)
  fugetsu.update(t + 0.53)
  kacho.root.rotation.y = -0.07 - 0.055 * answer
  fugetsu.root.rotation.y = 0.055 + 0.075 * glance
  kacho.rig.figure.rotation.z += 0.025 * answer - 0.018 * Math.sin(t * 1.86)
  fugetsu.rig.figure.rotation.z -= 0.03 * glance + 0.014 * Math.sin(t * 1.49)
  kacho.head.rotation.y -= answer * 0.28
  fugetsu.head.rotation.y += glance * 0.32
  kacho.head.rotation.x += answer * 0.072
  fugetsu.head.rotation.z -= glance * 0.061
  face(kacho, { t, smile: 0.41 + answer * 0.28, look: -0.65 * answer })
  face(fugetsu, { t: t + 0.72, smile: 0.26 + glance * 0.33, look: 0.68 * glance })
  linkedHands(t, { kacho, fugetsu })
  greet(kacho, t, { hand: 1, phase: 0.62, size: 0.91, lift: 0.035 })
  greet(fugetsu, t, { hand: 0, phase: -0.26, size: 0.55, lift: -0.08, glance: true })
  oito.update(t)
  woble.update(t)
  royal.forEach(({ actor, wave }, i) => {
    actor.update(t + i * 0.32)
    if (wave) greet(actor, t, wave)
  })
  spectators.forEach((actor, i) => {
    actor.update(t + i * 0.71)
    const arm = actor.rig.arms[i % 2]
    arm.rotation.x -= 0.32 + 0.19 * Math.sin(t * 2.4 + i)
  })
}

export function serve(t: number, speechAt: (speaker: string) => Mouth | undefined) {
  for (const person of [host, dinnerKacho, dinnerFugetsu]) person.update(t)
  host.root.position.set(7.61 + 0.57 * (1 - ease(11.1, 12.71, t)), 0, -15.55)
  if (continueAtBanquet) {
    const yieldPath = ease(20.83, 22.32, t)
    host.root.position.z -= 1.26 * yieldPath
    host.rig.figure.rotation.z += 0.08 * Math.sin(Math.PI * yieldPath)
  }
  dinnerKacho.root.rotation.y = THREE.MathUtils.lerp(0.15, 1.19, ease(12.39, 15.92, t))
  dinnerFugetsu.root.rotation.y = THREE.MathUtils.lerp(0.15, 1.02, ease(13.06, 17.11, t))
  rising(dinnerKacho, t, [11.75, 13.03])
  rising(dinnerFugetsu, t, [12.31, 13.71])
  dinnerKacho.root.position.set(6.65, 0, -15.4)
  dinnerFugetsu.root.position.set(5.36 + 0.32 * ease(13.09, 15.36, t), 0, -15.36)
  dinnerFugetsu.head.rotation.y += 0.13 * ease(16.29, 18.79, t)
  const stop = ease(12.72, 13.41, t) * (1 - ease(14.69, 15.41, t))
  host.rig.arms[1].rotation.x -= 0.24 * stop
  host.rig.arms[1].rotation.z -= 0.13 * stop
  humanJointSlots(host.rig).elbows[1].rotation.x -= 0.68 * stop
  const permission = ease(16.32, 17.24, t) * (1 - ease(17.91, 18.56, t))
  dinnerKacho.head.rotation.x -= 0.052 * permission
  dinnerKacho.rig.figure.rotation.z += 0.016 * permission
  dinnerFugetsu.rig.figure.rotation.z -= 0.017 * ease(17.83, 19.31, t)
  face(host, { t, mouth: speechAt('attendant'), look: -0.32 })
  face(dinnerKacho, {
    t,
    smile: 0.34 + 0.23 * ease(16.12, 16.69, t),
    mouth: speechAt('kacho'),
    look: 0.32,
  })
  face(dinnerFugetsu, { t: t + 0.34, look: 0.15 + ease(18.6, 19.2, t) * 0.62, smile: 0.07 })
  nasubi.update(t)
  guests.forEach((guest, i) => {
    const clock = t + i * 0.53
    guest.update(clock)
    guest.rig.head.rotation.y += Math.sin(clock * 0.92) * 0.12
    guest.rig.arms[i % 2].rotation.x += 0.17 * Math.sin(clock * 1.64)
  })
}
