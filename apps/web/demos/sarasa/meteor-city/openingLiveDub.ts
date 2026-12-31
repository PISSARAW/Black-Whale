import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { playBackstage } from './openingScreeningBackstage'
import { buildFounder } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersMachi } from '../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { addInvitationActor } from './openingInvitationStreet'
import { accent } from './openingInvitationMotion'
import { walkToStageMicrophone } from './openingKuroroStageWalk'
import { prepareScreeningBreakdown } from './openingScreeningBreakdown'
import { express, reach } from './openingScreeningDay'
import { playStageMicrophone, prepareStageMicrophone } from './openingLiveMicrophone'
import { box } from './openingSet'
import { projectFromGallery, walkIn, yellowClose, yellowWide } from './openingLiveProjectionCamera'

const { lerp, smoothstep } = THREE.MathUtils
const crowdCut = 5.13
const requestCut = 7.24
const balconyCut = 10.77
const replyCut = 12.85
const pickupCut = 13.66
type Voice = readonly (number | undefined)[]
type Previous = ReturnType<typeof prepareScreeningBreakdown>
type Actor = ReturnType<typeof addInvitationActor>
type Room = Previous['hall']

function audioCassette(scene: THREE.Scene) {
  const joint = new THREE.Group()
  joint.name = 'tangled-dub-cassette'
  joint.add(box([0.196, 0.024, 0.115], [0, 0, 0], 0x303437))
  joint.add(box([0.104, 0.004, 0.046], [0, 0.014, 0.023], 0x80776a))
  for (const x of [-0.037, 0.037]) {
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.004, 12),
      new THREE.MeshStandardMaterial({ color: 0x313336 }),
    )
    hole.position.set(x, 0.017, 0.023)
    joint.add(hole)
  }
  const tape = new THREE.Line(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(new Float32Array(48), 3),
    ),
    new THREE.LineBasicMaterial({ color: 0x312118 }),
  )
  tape.frustumCulled = false
  joint.add(tape)
  scene.add(joint)
  return { joint, tape }
}
type Cassette = ReturnType<typeof audioCassette>

function showTape(prop: Cassette, struggle: number, t: number) {
  prop.joint.visible = t < crowdCut
  prop.joint.position.set(-0.109, 4.135, 13.669 - 0.032 * struggle)
  prop.joint.rotation.set(0.1 * struggle, 0.03 + 0.05 * struggle, 0)
  const samples = prop.tape.geometry.getAttribute('position')
  for (let i = 0; i < samples.count; i++) {
    const u = i / (samples.count - 1)
    samples.setXYZ(
      i,
      -0.068 + 0.15 * u + 0.031 * Math.sin(u * 15),
      -0.014 + Math.sin(u * Math.PI) * (0.017 + 0.083 * struggle),
      0.044 + 0.104 * Math.sin(u * Math.PI) + 0.034 * Math.sin(u * 14 + struggle),
    )
  }
  samples.needsUpdate = true
}

function booth(state: { previous: Previous; tape: Cassette }, t: number, voice: Voice) {
  const { previous, tape } = state
  const { rizole } = previous.hall
  const { boothKuroro } = previous
  const inspect = accent(t, [0.07, 0.56, 1.94, 3.03])
  const giveUp = accent(t, [1.71, 2.58, 4.67, 5.28])
  const ask = accent(t, [7.28, 7.59, 8.78, 9.19])
  const assent = accent(t, [8.44, 8.83, 8.94, 9.22])
  const point = accent(t, [8.63, 8.96, 9.11, 9.31])
  const hands = rizole.cast.model.joints.elbows
  rizole.cast.model.root.position.x -= 0.23 * inspect
  rizole.cast.model.root.rotation.y += 2.64 * inspect
  rizole.cast.rig.torso.rotation.x += 0.19 * inspect
  rizole.cast.rig.head.rotation.x += 0.32 * inspect - 0.11 * giveUp + 0.27 * assent
  rizole.cast.rig.head.rotation.y -= 0.44 * ask
  rizole.cast.rig.arms[0].rotation.set(-0.23 - 0.62 * point, 0.17, -0.23)
  hands[0].rotation.x = -0.35 - 0.73 * giveUp - 0.24 * point
  showTape(tape, inspect, t)
  reach(rizole.cast, {
    side: 1,
    point: tape.joint.localToWorld(new THREE.Vector3(0.041, 0.034, -0.056)),
    weight: inspect,
  })
  express(rizole, 80 + t, {
    jaw: voice[5] ?? 0,
    brow: 0.38 * inspect + 0.42 * giveUp,
    eye: 0.88 + 0.17 * ask,
    gazeY: -0.49 * inspect,
    smile: 0.02 + 0.24 * assent,
  })

  const { cast } = boothKuroro
  cast.rig.figure.rotation.x += 0.06 * inspect - 0.06 * ask
  cast.rig.torso.rotation.y += 0.19 * ask
  cast.rig.head.rotation.x += 0.19 * inspect - 0.18 * ask
  cast.rig.head.rotation.y += 0.41 * point
  cast.rig.arms[0].rotation.x -= 0.53 * ask
  cast.model.joints.elbows[0].rotation.x -= 0.85 * ask
  express(boothKuroro, 80 + t, {
    jaw: voice[2] ?? 0,
    eye: 0.87 + 0.36 * ask,
    brow: 0.4 * inspect + 0.21 * ask,
    smile: 0.08 + 0.31 * assent,
    gazeY: -0.28 * inspect + 0.25 * ask,
  })
}

function castForScene(room: Room) {
  const addBoy = (name: string) =>
    addInvitationActor(
      room.room,
      buildFounder(
        [...foundersKuroro, ...foundersUvo, ...foundersMachi].find((item) => item.id === name)!,
        'child',
      ),
    )
  const stageKuroro = addBoy('chrollo-lucilfer')
  const uvo = addBoy('uvogin')
  const machi = addBoy('machi-komacine')
  const replaceSeat = (actor: Actor, x: number) => {
    const spot = room.seats.find((seat) => seat.level > 1.24 && seat.level < 1.28 && seat.x === x)!
    spot.cast.model.root.removeFromParent()
    spot.cast = actor.cast
    spot.lead = actor
  }
  replaceSeat(uvo, -1.08)
  replaceSeat(machi, 1.04)
  const ears = room.seats.filter(
    (seat) => seat.level > 0.99 && seat.level < 1.03 && [-1.15, 1.02].includes(seat.x),
  )
  const speakers = room.seats
    .filter(({ level, x }) => level > 0.75 && level < 0.77 && [-2.63, -1.54].includes(x))
    .map(({ cast }) => addInvitationActor(room.room, cast))
  return { stageKuroro, uvo, machi, ears, speakers }
}
type Cast = ReturnType<typeof castForScene>

function seats(cast: Cast, t: number, voice: Voice) {
  const warn = accent(t, [12.69, 13.06, 13.51, 13.9])
  const bait = accent(t, [9.28, 9.62, 12.75, 13.26])
  const call = accent(t, [9.41, 9.95, 10.88, 11.75])
  const dig = accent(t, [11.18, 11.72, 12.47, 13.02])
  const { uvo, machi } = cast
  for (const [actor, x, pose] of [
    [uvo, -2.02, 'idle'],
    [machi, -0.98, 'seated'],
  ] as const) {
    const { model } = actor.cast
    model.root.position.set(x, 5.55, 13.32)
    model.root.rotation.y = Math.PI
    model.animate(340 + t, pose)
    settleOn(model.root, model.joints.feet, 5.55)
  }
  cast.speakers.forEach((actor, index) => {
    const beat = accent(t + index * 0.31, [5.09, 5.59, 6.54, 7.26])
    const { rig, model } = actor.cast
    rig.head.rotation.y += (index ? 0.54 : -0.51) * beat
    rig.torso.rotation.x += 0.15 * beat
    rig.arms[index].rotation.x -= 0.82 * beat
    model.joints.elbows[index].rotation.x -= 0.51 * beat
    express(actor, 80 + t, { jaw: voice[10 + index] ?? 0, brow: 0.45 * beat, frown: 0.35 * beat })
  })
  for (const { cast: child } of cast.ears) {
    const shield = accent(t, [9.56, 10.25, 12.65, 13.12])
    for (const [side, signed] of [-1, 1].entries())
      reach(child, {
        side,
        weight: shield,
        point: child.rig.head.localToWorld(new THREE.Vector3(signed * 0.163, -0.017, 0.002)),
      })
  }
  uvo.cast.rig.torso.rotation.x += 0.19 * call - 0.11 * dig - 0.12 * warn
  uvo.cast.rig.head.rotation.x -= 0.17 * call - 0.17 * warn
  uvo.cast.rig.head.rotation.y -= 0.44 * warn
  for (const side of [0, 1]) {
    const signed = side ? 1 : -1
    uvo.cast.rig.arms[side].rotation.set(-0.74, 0, signed * 0.27)
    uvo.cast.model.joints.elbows[side].rotation.set(-1.22, signed * 0.48, signed * -0.21)
    reach(uvo.cast, {
      side,
      weight: 0.94,
      point: uvo.cast.rig.torso.localToWorld(
        new THREE.Vector3(-signed * 0.137, 0.144 - side * 0.085, 0.241),
      ),
    })
  }
  express(uvo, 80 + t, {
    jaw: voice[3] ?? 0,
    eye: 0.83 + 0.18 * call,
    brow: 0.43 * dig - 0.17 * warn,
    smile: 0.13 + 0.59 * bait - 0.33 * warn,
    cheekRaise: 0.27 * bait,
    gaze: 0.25 * warn,
  })

  machi.cast.rig.torso.rotation.y += 0.4 * warn
  machi.cast.rig.head.rotation.y += 0.49 * bait + 0.54 * warn
  machi.cast.rig.head.rotation.x -= 0.16 * warn
  machi.cast.rig.arms[1].rotation.x -= 0.55 * warn
  machi.cast.rig.arms[1].rotation.z += 0.22 * warn
  machi.cast.model.joints.elbows[1].rotation.x -= 0.57 * warn
  express(machi, 80 + t, {
    jaw: voice[12] ?? 0,
    eye: 0.88 + 0.18 * warn,
    brow: 0.19 + 0.52 * warn,
    mouthPress: 0.48 * bait,
    frown: 0.38 + 0.29 * warn,
    gaze: 0.41 * warn,
  })
}

function kuroroOnStage(actor: Actor, t: number, voice: Voice) {
  const { cast } = actor
  walkToStageMicrophone(cast, t - (walkIn - 5.79))
  const hear = accent(t, [9.65, 10.14, 11.58, 12.68])
  const hold = accent(t, [13.02, 13.53, 14.1, 14.86])
  const inhale = accent(t, [14.03, 14.46, 14.56, 14.81])
  const hero = smoothstep(t, 14.65, 15.23)
  const embarrassed = accent(t, [16.06, 16.37, 17.27, 17.82])
  const release = accent(t, [18.23, 18.59, 19.29, 19.83])
  cast.rig.torso.rotation.x += -0.09 * hear + 0.08 * hold - 0.13 * hero + 0.18 * embarrassed
  cast.rig.torso.rotation.y += 0.21 * hear + 0.31 * hero - 0.44 * embarrassed + 0.32 * release
  cast.rig.head.rotation.y += 0.53 * hear - 0.28 * hold + 0.22 * hero - 0.34 * embarrassed
  cast.rig.head.rotation.x += 0.22 * hold - 0.12 * inhale - 0.09 * hero + 0.28 * embarrassed
  cast.rig.head.rotation.z += 0.11 * hear - 0.15 * embarrassed
  const leftArm = cast.rig.arms[0].rotation
  const act = smoothstep(t, 14.29, 15.18)
  leftArm.x = lerp(leftArm.x, -0.22 - 0.73 * hero - 0.41 * release, act)
  leftArm.y = lerp(leftArm.y, 0.23 * hero, act)
  leftArm.z = lerp(leftArm.z, -0.19 - 0.42 * hero + 0.14 * embarrassed, act)
  const elbow = cast.model.joints.elbows[0].rotation
  elbow.x = lerp(elbow.x, -0.39 - 0.65 * hero - 0.48 * embarrassed, act)
  express(actor, 80 + t, {
    jaw: Math.max(voice[13] ?? 0, 0.19 * inhale),
    eye: 0.86 + 0.38 * hear + 0.28 * hero - 0.23 * embarrassed,
    brow: 0.48 * hear + 0.21 * hold + 0.43 * hero + 0.29 * embarrassed,
    smile: 0.06 + 0.57 * hero - 0.38 * embarrassed,
    gazeY: -0.32 * hold + 0.29 * hero - 0.35 * embarrassed,
    mouthPress: 0.4 * hold,
    cheekRaise: 0.45 * hero,
  })
}

function liveCamera(camera: THREE.PerspectiveCamera, t: number, previous: Previous) {
  if (t < 0.2) return previous.camera(camera, 340)
  if (t < 1.5) {
    camera.position.set(0.26, 4.55, 13.05)
    camera.lookAt(-0.09, 4.13, 13.7)
    return 36
  }
  if (t < 2.76) {
    camera.position.set(-4.52, 4.72, 12.94)
    camera.lookAt(-0.45, 4.22, 13.44)
    return 34
  }
  if (t < crowdCut) {
    const creep = smoothstep(t, 2.76, crowdCut)
    camera.position.set(-1.98 + 0.24 * creep, 4.63 + 0.04 * creep, 12.98)
    camera.lookAt(-0.14, 4.82, 13.41)
    return 27
  }
  if (t < 6.26) {
    camera.position.set(3.75, 2.55, -6.31)
    camera.lookAt(-0.62, 2.08, 0.12)
    return 48
  }
  if (t < requestCut) {
    camera.position.set(-2.01, 1.99, -4.13)
    camera.lookAt(-2.02, 1.89, -2.15)
    return 42
  }
  if (t < walkIn) {
    camera.position.set(-3.64, 4.64, 12.72)
    camera.lookAt(-0.77, 4.26, 13.2)
    return 39
  }
  if (t < balconyCut) {
    const approach = smoothstep(t, walkIn, balconyCut)
    camera.position.set(-5.71 + 0.67 * approach, 1.94 + 0.14 * approach, -6.89)
    camera.lookAt(-5.12 + 0.63 * approach, 1.82, -9.83)
    return 39
  }
  if (t < replyCut) {
    camera.position.set(-1.39, 6.72, 10.19)
    camera.lookAt(-1.88, 6.78, 13.41)
    return 42
  }
  if (t < pickupCut) {
    camera.position.set(-0.78, 6.62, 11.47)
    camera.lookAt(-1.12, 6.42, 13.39)
    return 37
  }
  if (t < 14.89) {
    const creep = smoothstep(t, pickupCut, 14.89)
    camera.position.set(-1.88 - 0.13 * creep, 2.27 + 0.06 * creep, -7.93 - 0.19 * creep)
    camera.lookAt(-3.0, 2.12 + 0.1 * creep, -9.69)
    return 48
  }
  if (t < yellowClose) return projectFromGallery(camera, t)
  const push = smoothstep(t, yellowClose, 20)
  camera.position.set(-3.73 + 0.3 * push, 2.12 + 0.065 * push, -7.69 - 0.43 * push)
  camera.lookAt(-3.13 + 0.02 * push, 2.2 + 0.09 * push, -9.75)
  return 43
}

export function prepareLiveDub() {
  const previous = prepareScreeningBreakdown()
  const { hall, passage, backstage } = previous
  const cast = castForScene(hall)
  const tape = audioCassette(hall.room)
  const stageMic = prepareStageMicrophone(hall.room, cast.stageKuroro.cast)
  const stageKey = new THREE.PointLight(0xffe6c6, 0, 7, 1.65)
  stageKey.position.set(-4.4, 3.48, -7.91)
  hall.room.add(stageKey)
  return {
    hall,
    cast,
    stageMic,
    camera: (camera: THREE.PerspectiveCamera, time: number) =>
      liveCamera(camera, time - 340, previous),
    scene: () => hall.room,
    play(time: number, voice: Voice) {
      const t = time - 340
      previous.play(340 - 1 / 24, [])
      hall.wash.intensity += 12.8 * smoothstep(t, 5.89, 8.24) + 7.1 * smoothstep(t, 13.43, 14.86)
      hall.fill.intensity += 0.15 * smoothstep(t, 9.2, 14.9)
      stageKey.intensity = 12.4 * smoothstep(t, 14.39, 15.29)
      hall.seats.forEach(({ cast: { rig }, phase }) => {
        const chatter = accent(t + 0.27 * Math.sin(phase), [3.89, 5.26, 6.63, 7.75])
        rig.head.rotation.y += 0.65 * chatter * Math.cos(phase * 2.7 + t * 1.3)
        rig.torso.rotation.x += 0.11 * chatter * Math.cos(phase * 1.8)
        rig.arms[1].rotation.x -= 0.68 * chatter * Math.max(0, Math.sin(phase + t * 3.2))
      })
      const atProjector = t < crowdCut || (t >= requestCut && t < walkIn)
      passage.visible = atProjector
      hall.rearWall.visible = t < yellowWide || t >= yellowClose
      previous.boothKuroro.cast.model.root.visible = atProjector
      cast.stageKuroro.cast.model.root.visible = t >= walkIn
      playBackstage(backstage, t, { booth: true, visible: atProjector, voice })
      if (backstage.kuroro) backstage.kuroro.cast.model.root.visible = false
      seats(cast, t, voice)
      if (atProjector) booth({ previous, tape }, t, voice)
      else tape.joint.visible = false
      kuroroOnStage(cast.stageKuroro, t, voice)
      playStageMicrophone(stageMic, cast.stageKuroro.cast, t)
    },
  }
}
