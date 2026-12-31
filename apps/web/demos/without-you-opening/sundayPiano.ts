import * as THREE from 'three'
import { buildBanquetPiano, KEENEY_PIANO } from '../../src/lib/tour/banquetPiano'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import type { HumanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, performer } from './cast'
import { handAt } from './greeting'
import { fps, piano } from './sundayBanquetScore.json'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const ship = theShip()
const tier = ship.plans.get('tier-1')!
const platform = tier.structures.find((item) => item.id === 'tier-1-banquet-hall-stage')!
export const stageFloor =
  floorOf(ship.spaces.get(platform.spaceId)!, tier.tier) -
  floorOf(ship.spaces.get('tier-1-banquet-hall')!, tier.tier) +
  platform.base +
  platform.height +
  0.055
type Piano = ReturnType<typeof buildBanquetPiano>
type Digit = HumanHandRig['fingers'][number]

const fingerOrder = [[1], [2, 1]]
const tipMarkers = new WeakMap<Digit, THREE.Object3D>()
const beatFrame = (at: number) => Math.round(at * fps) / fps
export const pianoStart = beatFrame(piano[0]!.at)
const phrases = ['left', 'right'].map((side) => {
  const hand = side as 'left' | 'right'
  const chords = piano.filter((chord) => chord[hand].length)
  return chords.map((chord, index) => {
    const at = beatFrame(chord.at)
    const end = Math.min(at + chord.hold, beatFrame(chords[index + 1]?.at ?? 21.8) - 2 / fps)
    return { at, end, notes: chord[hand] }
  })
})

function keyPoint(key: THREE.Mesh) {
  const black = key.userData.rest > 0.756
  return key.position.clone().add(v(0, 0.012, black ? -0.044 : -0.036))
}

function chordPoint(notes: readonly number[], keys: Piano['keys']) {
  return notes
    .reduce((centre, note) => centre.add(keyPoint(keys.get(note)!)), v())
    .divideScalar(notes.length)
}

function pressure(t: number, chord: { at: number; end: number }) {
  return ease(chord.at - 1 / fps, chord.at, t) * (1 - ease(chord.end - 1 / fps, chord.end, t))
}

function tipMarker(finger: Digit) {
  const marker = tipMarkers.get(finger) ?? new THREE.Object3D()
  if (!marker.parent) {
    marker.name = `${finger.distal.name}-piano-key-tip`
    marker.position.set(0, finger.distal.position.y * 0.76, 0)
    finger.distal.add(marker)
    tipMarkers.set(finger, marker)
  }
  return marker
}

function pressFinger(finger: Digit, scene: Piano, point: THREE.Vector3) {
  const end = tipMarker(finger)
  const pole = finger.proximal.getWorldPosition(v()).add(v(0, 0.075, 0))
  reachHumanLimb(
    { root: finger.proximal, hinge: finger.middle, end },
    scene.root.localToWorld(point),
    { pole },
  )
}

function playHand(t: number, stage: ReturnType<typeof sundayPiano>, index: number) {
  const { player, root, keys } = stage
  const phrase = phrases[index]!
  const slot = Math.max(
    0,
    phrase.findLastIndex((chord) => chord.at <= t + 2 / fps),
  )
  const chord = phrase[slot]!
  const old = phrase[Math.max(0, slot - 1)]!
  const lands = ease(chord.at - 2 / fps, chord.at, t)
  const plays = pressure(t, chord)
  const target = chordPoint(old.notes, keys).lerp(chordPoint(chord.notes, keys), lands)
  const wrist = target.add(v(0, 0.024 + 0.016 * (1 - plays), -0.026))
  const orient = root.getWorldQuaternion(new THREE.Quaternion())
  const hand = handAt(player, index, {
    at: root.localToWorld(wrist),
    toward: v(0, -1, -0.09).applyQuaternion(orient),
    fingers: v(0, -0.22, 1).applyQuaternion(orient),
    pole: root.localToWorld(v(index ? 0.52 : -0.52, 0.72, -1.08)),
  })
  if (!hand) return
  hand.pose('guard', 0.36)
  for (const digit of hand.fingers) {
    digit.proximal.rotation.y = 0
    digit.proximal.rotation.z = 0
    digit.middle.rotation.y = 0
    digit.middle.rotation.z = 0
  }
  const order = fingerOrder[chord.notes.length - 1]!
  chord.notes.forEach((note, i) => {
    const digit = hand.fingers[order[i]!]!
    const point = keyPoint(keys.get(note)!).add(v(0, 0.001 + 0.013 * (1 - plays), 0))
    if (lands > 0.8) pressFinger(digit, stage, point)
  })
}

function plantShoes({ player, root }: ReturnType<typeof sundayPiano>) {
  const { knees, feet } = humanJointSlots(player.rig)
  const level = root.getWorldQuaternion(new THREE.Quaternion())
  feet.forEach((foot, i) => {
    const hip = player.rig.legs[i]!
    const knee = knees[i]!
    const side = i ? 1 : -1
    const target = root.localToWorld(v(side * 0.13, 0.037, i ? -0.59 : -0.64))
    const pole = root.localToWorld(v(side * 0.15, 0.46, -0.28))
    reachHumanLimb({ root: hip, hinge: knee, end: foot }, target, { pole })
    foot.quaternion.copy(knee.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(level))
  })
}

export function sundayPiano() {
  const { root, keys } = buildBanquetPiano(THREE, true)
  root.position.set(KEENEY_PIANO.x, stageFloor, KEENEY_PIANO.z - 0.32)
  root.rotation.y = KEENEY_PIANO.heading
  const player = performer({ id: 'keeney', position: [0, 0.3, -0.955], pose: 'seated' })
  const lyre = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.59, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x30262a }),
  )
  lyre.name = 'keeney-piano-pedal-support'
  lyre.position.set(0, 0.375, -0.109)
  root.add(player.root, lyre)
  return { root, player, keys }
}

export function poseSundayPiano(t: number, instrument: ReturnType<typeof sundayPiano>) {
  const { player, keys } = instrument
  player.update(t + 4.13)
  player.rig.figure.rotation.x += 0.13
  player.head.rotation.x += 0.32
  plantShoes(instrument)
  for (const key of keys.values()) key.position.y = key.userData.rest
  for (const phrase of phrases) {
    for (const chord of phrase) {
      const amount = pressure(t, chord)
      for (const note of chord.notes) keys.get(note)!.position.y -= 0.012 * amount
    }
  }
  playHand(t, instrument, 0)
  playHand(t, instrument, 1)
}
