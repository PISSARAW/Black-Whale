import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, performer, type Performer } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'
import { kachoActs, seikoActs, proposalFrame, proposalStage } from './proposal'
import { compileSignalPulses, keyPressure } from './signalKey'
import { mosquitone } from './study'
import { touch } from './wormMotion'
import { signals } from './banquetPlanScore.json'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mix = THREE.MathUtils.lerp
const quiet: MouthAt = () => undefined
const [kachoSignal, melodySignal] = signals.map((cue) => compileSignalPulses([cue]))
const seikoWalk = v(0.03, 0, -3.45)
const kachoStart = v(-0.55, 0, -0.06)
const kachoWalk = v(-3.43, 0, 1.23)
const kaiserStart = v(0.44, 0, -2.2)
const kaiserWalk = v(-3.04, 0, 2.6)
const melodyStart: [number, number, number] = [-4.68, 0, 2.23]

function leave(t: number, who: Performer) {
  const turn = ease(0.48, 1.14, t)
  const travel = progress(t, [0.79, 3.22, 0.31])
  who.root.position.lerp(seikoWalk, travel)
  who.root.rotation.y = mix(who.root.rotation.y, 2.47 + 0.2 * travel, turn)
  walk(who, 3.24 * travel, ease(0.72, 1.23, t))
  who.head.rotation.y *= 1 - turn
}

function moveKacho(t: number, who: Performer) {
  const travel = progress(t, [3.36, 10.12, 0.63])
  const sharp = arc(t, [3.17, 3.63, 4.38, 5.06])
  const turn = ease(3.12, 3.94, t)
  const barks = arc(t, [17.08, 17.62, 18.86, 19.86])
  who.root.position.copy(kachoStart).addScaledVector(kachoWalk, travel)
  who.root.rotation.y = mix(-1.966, -1.23, turn) - 0.46 * barks
  who.rig.figure.rotation.x += 0.09 * sharp + 0.025 * barks
  who.rig.figure.rotation.z -= 0.044 * sharp
  who.head.rotation.x += 0.15 * sharp - 0.1 * barks
  who.head.rotation.y += 0.59 * arc(t, [4.54, 5.29, 6.17, 7.18]) - 0.18 * barks
  walk(who, travel * kachoWalk.length(), arc(t, [3.3, 3.96, 9.61, 10.34]))
  touch(who, 0, {
    point: who.root.localToWorld(v(-0.4 - 0.04 * barks, 0.82 + 0.22 * barks, 0.43)),
    amount: 0.89 * barks,
    fingers: v(-0.88, -0.41, -0.19),
    palm: v(-0.15, 0.75, -0.23),
    pole: who.root.localToWorld(v(-0.36, 0.72, 0.11)),
    pose: 'relaxed',
  })
}

function figures(t: number, cast: Cast, mouthAt: MouthAt) {
  const { kacho, seiko, kaiser, melody } = cast
  const opening = t < 3.25
  seiko.root.visible = opening
  if (opening) {
    kachoActs(t + 20, kacho, quiet)
    seikoActs(t + 20, seiko, quiet)
    leave(t, seiko)
  } else {
    kacho.update(t + 21.62)
    moveKacho(t, kacho)
    const irritation = arc(t, [3.12, 3.55, 4.49, 5.35])
    face(kacho, {
      t: t + 20.42,
      mouth: mouthAt('kacho'),
      look: 0.27 * irritation,
      details: {
        brow: 0.18 + 0.29 * irritation,
        frown: 0.13 + 0.32 * irritation,
        mouthPress: 0.12,
      },
    })
  }
  followKacho(t, kaiser, mouthAt)
  const replies = arc(t, [12.33, 12.94, 16.8, 17.23])
  melody.update(t + 7.2)
  melody.head.rotation.x += 0.13 + 0.13 * replies
  melody.head.rotation.y -= 0.11 * ease(17.3, 18.85, t)
  face(melody, {
    t: t + 0.66,
    look: -0.22 * replies,
    details: { gazeY: -0.012 * replies, mouthPress: 0.12, brow: 0.07 + 0.13 * replies },
  })
}

function followKacho(t: number, who: Performer, mouthAt: MouthAt) {
  const travel = progress(t, [3.14, 10.47, 0.56])
  const turn = ease(2.91, 3.81, t)
  const speaks = arc(t, [4.96, 5.36, 6.22, 6.93])
  who.update(t + 5.31)
  who.root.position.copy(kaiserStart).addScaledVector(kaiserWalk, travel)
  who.root.rotation.y = mix(-0.25, -0.862, turn)
  who.head.rotation.y -= 0.31 * speaks
  who.head.rotation.x += 0.125 * speaks
  const pace = arc(t, [3.12, 3.84, 9.71, 10.56])
  walk(who, travel * kaiserWalk.length(), 0.82 * pace)
  who.rig.legs.forEach((leg, index) => {
    leg.position.x += (index ? 1 : -1) * 0.025 * pace
  })
  who.rig.torso.rotation.y *= 1.44
  who.rig.figure.rotation.x += 0.046 * pace
  face(who, {
    t: t + 1.72,
    mouth: mouthAt('kaiser'),
    details: { brow: 0.12, gazeY: -0.013 * speaks, mouthPress: 0.08 },
  })
}

function transmit(t: number, actor: Performer, cue: { device: Device; reply: boolean }) {
  const { device, reply } = cue
  const strength = reply ? arc(t, [12.32, 12.65, 16.93, 17.34]) : arc(t, [7.31, 7.64, 12.18, 12.62])
  device.root.visible = strength > 0.02
  if (!device.root.visible) return
  const keyed = keyPressure(t, reply ? melodySignal : kachoSignal)
  const at = actor.root.localToWorld(v(0.3, 0.93 + 0.021 * keyed, 0.09 + 0.022 * strength))
  touch(actor, 1, {
    point: at,
    amount: 0.94 * strength,
    fingers: v(0.18, -0.91, -0.21),
    palm: v(-0.43, -0.31, 0.91),
    pole: actor.root.localToWorld(v(0.4, 0.96, -0.11)),
    pose: 'book',
  })
  const wrist = humanJointSlots(actor.rig).hands[1]
  device.root.position.copy(wrist.localToWorld(v(-0.006, -0.074, 0.03)))
  device.root.quaternion.copy(wrist.getWorldQuaternion(new THREE.Quaternion()))
  device.root.rotateX(Math.PI / 2)
  device.key.position.y = 0.022 - 0.004 * keyed
}

type Device = ReturnType<typeof mosquitone>
type Cast = ReturnType<typeof proposalStage> & {
  kaiser: Performer
  melody: Performer
  device: Device
}

function departureFrame(t: number, camera: THREE.PerspectiveCamera, cast: Cast) {
  const settle = ease(1.22, 2.79, t)
  const follow = ease(0.48, 1.38, t)
  proposalFrame(t + 20, camera, cast)
  if (t < 0.4) return
  const seiko = cast.seiko.head.getWorldPosition(v())
  const kaiser = cast.kaiser.head.getWorldPosition(v())
  const target = seiko.lerp(kaiser, settle).add(v(0, -0.065 - 0.13 * follow, 0))
  camera.position.add(v(-0.48 * follow, -0.058 * follow, 0.49 * follow))
  camera.lookAt(target)
  camera.fov = 29 + 20 * follow - 5 * settle
  camera.updateProjectionMatrix()
}

function frame(t: number, camera: THREE.PerspectiveCamera, cast: Cast) {
  const girl = cast.kacho.head.getWorldPosition(v())
  const guard = cast.kaiser.head.getWorldPosition(v())
  const listener = cast.melody.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 7.5) {
    const target = girl.lerp(guard, 0.41).add(v(0, -0.37, 0))
    camera.position.copy(target).add(v(0.06, 0.1, 2.64))
    camera.lookAt(target)
    camera.fov = 49
  } else if (t < 12.5) {
    const rise = ease(9.24, 10.96, t)
    const hip = cast.kacho.root.localToWorld(v(0.2, 0.85, 0.09))
    camera.position
      .copy(cast.kacho.root.position)
      .add(v(mix(0.35, 0.41, rise), mix(0.96, 1.66, rise), mix(0.79, 1.13, rise)))
    camera.lookAt(hip.lerp(girl.add(v(0, -0.1, 0)), rise))
    camera.fov = mix(32, 38, rise)
  } else if (t < 17.25) {
    const drift = ease(12.5, 17.25, t)
    camera.position.set(-5.02 + 0.13 * drift, 1.28, 0.94)
    camera.lookAt(listener.add(v(-0.028, -0.29, 0.02)))
    camera.fov = 50
  } else {
    banquetPlanClosingFrame(t, camera, cast)
    return
  }
  camera.updateProjectionMatrix()
}

export function banquetPlanClosingFrame(t: number, camera: THREE.PerspectiveCamera, cast: Cast) {
  const girl = cast.kacho.head.getWorldPosition(v())
  const guard = cast.kaiser.head.getWorldPosition(v())
  const drift = ease(17.25, 20, t)
  camera.up.set(0, 1, 0)
  camera.position.set(-5.59 + 0.09 * drift, 1.52, 3.08)
  camera.lookAt(girl.lerp(guard, 0.32).add(v(-0.62, -0.36, -0.06)))
  camera.fov = 56
  camera.updateProjectionMatrix()
}

function castAtStart(): Cast {
  const stage = proposalStage()
  const kaiser = performer({ id: 'kaiser', position: kaiserStart.toArray(), heading: -0.25 })
  const melody = performer({ id: 'melody', position: melodyStart, heading: 2.82 })
  const device = mosquitone()
  stage.scene.add(kaiser.root, melody.root, device.root)
  return { ...stage, kaiser, melody, device }
}

function departure(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, cast: Cast) {
  const { scene, seiko, kaiser } = cast
  let lens: { composer: EffectComposer; bokeh: BokehPass } | undefined
  return (t: number) => {
    departureFrame(t, camera, cast)
    if (t < 0.44) {
      renderer.render(scene, camera)
      return
    }
    if (!lens) {
      const composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      const bokeh = new BokehPass(scene, camera, { focus: 1, aperture: 0.012, maxblur: 0.012 })
      composer.addPass(bokeh)
      composer.addPass(new OutputPass())
      lens = { composer, bokeh }
    }
    const focus = seiko.head
      .getWorldPosition(v())
      .lerp(kaiser.head.getWorldPosition(v()), ease(1.76, 2.78, t))
    lens.bokeh.materialBokeh.uniforms.focus.value = focus
      .sub(camera.position)
      .dot(camera.getWorldDirection(v()))
    lens.composer.render()
  }
}

function entranceLeaves(room: THREE.Group) {
  const leaves: NonNullable<DoorGroupWithAnimators['animatedDoors']>[number]['leaves'] = []
  room.traverse((part) => {
    const doors = (part as DoorGroupWithAnimators).animatedDoors ?? []
    const door = doors.find(({ center: [x, z] }) => Math.abs(x) < 0.03 && Math.abs(z + 3) < 0.03)
    if (door) leaves.push(...door.leaves)
  })
  return leaves
}

export function banquetPlanStage() {
  const cast = castAtStart()
  const { scene, device } = cast
  const reply = mosquitone()
  const staff = performer({ id: 'royal-army-guard', position: [-5.98, 0, 0.06], heading: 0.98 })
  device.root.visible = false
  reply.root.visible = false
  scene.add(reply.root, staff.root)
  return { ...cast, reply, staff }
}

export function holdBanquetRoom(t: number, cast: ReturnType<typeof banquetPlanStage>) {
  figures(t + 20, cast, quiet)
  cast.staff.update(t + 28)
}

export function banquetPlan(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const cast = banquetPlanStage()
  const { scene, kacho, melody, device, reply, staff } = cast
  const filmDeparture = departure(renderer, camera, cast)
  const leaves = entranceLeaves(cast.room)
  return (t: number, mouthAt: MouthAt) => {
    const open = arc(t, [0.83, 1.82, 4.22, 5.15])
    for (const leaf of leaves) {
      leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * open
    }
    figures(t, cast, mouthAt)
    staff.update(t + 8)
    transmit(t, kacho, { device, reply: false })
    transmit(t, melody, { device: reply, reply: true })
    if (t < 3.25) filmDeparture(t)
    else {
      frame(t, camera, cast)
      renderer.render(scene, camera)
    }
  }
}
