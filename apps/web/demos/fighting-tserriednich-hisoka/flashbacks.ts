import { ease, filmActor, mix, peak, pistolInHand, type Actor } from './actors'
import { filmRoom, point } from './stage'
import { groundPose, lockStride, stepPath, travelYaw } from './cinemaContact'

export function flashback(name: 'theta' | 'benjamin') {
  const room = filmRoom(name)
  const { scene, id } = room
  const shooter = filmActor(name === 'theta' ? 'theta' : 'prince-benjamin', scene, { room: id })
  const prince = filmActor('prince-tserriednich', scene, {
    room: id,
    unmasked: true,
    training: true,
  })
  const copy = filmActor('prince-tserriednich', scene, {
    room: id,
    unmasked: true,
    training: true,
    extra: 'room-1004-projection',
  })
  const gun = pistolInHand(shooter, name === 'benjamin')
  const borrowedGun = pistolInHand(prince)
  borrowedGun.visible = name === 'benjamin'
  return { ...room, shooter, prince, copy, gun, borrowedGun }
}
export type Flashback = ReturnType<typeof flashback>

function aim(actor: Actor, t: number) {
  const draw = ease(t, 0.12, 0.61)
  const kick = peak(t, [0.76, 0.82, 1.08])
  actor.play(t, 'idle', (rig) => {
    rig.arms[1].rotation.set(-0.19 - draw * 1.44 - kick * 0.25, -0.07, -0.12 - 0.1 * draw)
    actor.joints.elbows[1].rotation.x = -0.78 + 0.66 * draw - 0.51 * kick
    rig.head.rotation.x += 0.11 * draw
    rig.figure.rotation.z += 0.11 * kick
    rig.figure.rotation.x -= 0.08 * kick
  })
  groundPose(actor, actor.root.position.y, { maxDrop: 0.08 })
  actor.face(t, { eye: 0.83, brow: 0.33 * draw })
}

function fallsBack(actor: Actor, t: number, strike: 'head' | 'abdomen') {
  const drops = ease(t, 0.02, 0.91)
  const impact = peak(t, [0, 0.14, 0.52])
  const folds = strike === 'abdomen' ? impact : 0
  actor.play(0, 'idle', (rig) => {
    rig.figure.position.y += 0.115 * drops + 0.08 * folds
    rig.figure.position.z -= 0.21 * drops + 0.16 * folds
    rig.figure.rotation.set(-1.57 * drops + 0.49 * folds, -0.13 * folds, 0)
    rig.head.rotation.x -= 0.24 * impact * (1 - folds)
    for (const index of [0, 1] as const) {
      rig.arms[index].rotation.x -= 1.46 * impact + 0.38 * drops
      rig.arms[index].rotation.z += (index === 0 ? 1 : -1) * (0.29 * impact + 0.63 * drops)
      rig.legs[index].rotation.x -= (index === 0 ? 0.4 : 0.31) * drops + 0.76 * folds
      rig.knees[index].rotation.x += 0.9 * drops + 0.6 * folds
    }
  })
  groundPose(actor, 0, { body: true })
  actor.face(t, { eye: 0.02 + 0.7 * impact, brow: 0.27 * impact })
}

const thetaRun = stepPath(
  [point(0.94, 0, 3.76), point(1.66, 0, 4.42), point(2.71, 0, 4.69), point(3.58, 0, 4.38)],
  () => 0,
)

function thetaEscape(actor: Actor, clock: number) {
  const slide = ease(clock, 0.57, 1.38)
  const distance = thetaRun.length * slide
  const settles = ease(clock, 1.16, 1.48)
  const drive = peak(clock, [0.57, 0.89, 1.34])
  actor.root.position.copy(thetaRun.sample(distance))
  const heading = travelYaw(thetaRun, distance, Math.PI / 2)
  actor.root.rotation.y = mix(heading, 1.96, settles)
  actor.play(clock, 'idle', (rig) => {
    rig.figure.rotation.x += 0.25 * drive + 0.15 * settles
    rig.figure.position.y -= 0.08 * drive + 0.32 * settles
    rig.arms[0].rotation.z += 0.38 * drive
    rig.legs[0].rotation.x -= 0.94 * settles
    rig.legs[1].rotation.x -= 0.53 * settles
    rig.knees[0].rotation.x += 1.04 * settles
    rig.knees[1].rotation.x += 1.12 * settles
  })
  lockStride(actor, distance, {
    track: thetaRun,
    running: true,
    step: 0.73,
    weight: (1 - settles) * ease(clock, 0.53, 0.68),
  })
  groundPose(actor, 0, { weight: settles, maxDrop: 0.1 })
  actor.face(clock, { eye: ease(clock, 0.4, 0.66), brow: 0.26 })
}

export function thetaMoment(room: Flashback, t: number, projectedFallRate = 1.65) {
  const replay = t >= 1.23
  const clock = replay ? t - 1.23 + 0.3 : t
  room.shooter.root.position.set(2.52, 0, 3.76)
  room.shooter.root.rotation.y = -Math.PI / 2
  room.copy.root.visible = replay && clock >= 0.57 && clock < 1.44
  const projected = replay ? room.copy : room.prince
  projected.root.position.set(0.94, 0, 3.76)
  projected.root.rotation.y = Math.PI / 2
  aim(room.shooter, clock)
  const speech = replay ? 0 : ease(clock, 0.08, 0.13) * (1 - ease(clock, 0.62, 0.73))
  room.shooter.face(clock, {
    eye: 0.84,
    brow: 0.23,
    jaw: speech * (0.18 + 0.25 * Math.sin(clock * 26) ** 2),
  })
  fallsBack(projected, (clock - 0.76) * projectedFallRate, 'head')
  if (replay) thetaEscape(room.prince, clock)
}

export function benjaminMoment(room: Flashback, t: number) {
  const emerge = ease(t, 0.56, 1.54)
  room.shooter.root.position.set(-2.35, 0, 8.55)
  room.shooter.root.rotation.y = -Math.PI / 2
  room.copy.root.position.set(-3.28, 0, 8.5)
  room.copy.root.rotation.y = Math.PI / 2
  room.copy.root.visible = true
  room.prince.root.position.set(-3.28 - 0.69 * emerge, 0, 8.5 + 0.96 * emerge)
  room.prince.root.rotation.y = mix(Math.PI / 2, 2.38, emerge)
  room.prince.root.visible = emerge > 0.39
  aim(room.shooter, t)
  room.shooter.rig.arms[1].rotation.x += 0.24
  room.gun.rotation.x = -0.19
  fallsBack(room.copy, (t - 0.76) * 1.28, 'abdomen')
  room.prince.play(t, 'idle', (rig) => {
    rig.head.rotation.x += 0.21 * ease(t, 1.4, 2.2)
    rig.head.rotation.y += 0.26 * ease(t, 1.5, 2.7)
  })
  room.prince.face(t, { eye: 0.75, mouthPress: 0.18, gazeY: -0.033 })
}
