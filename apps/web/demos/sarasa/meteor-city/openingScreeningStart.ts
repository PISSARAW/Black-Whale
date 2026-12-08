import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { addHumanHandRig, humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { dustInBeam } from './openingProjectionDust'
import { prepareLapCloth } from './openingAuditoriumClothes'
import { buildAuditorium } from './auditorium'
import { buildFounder, buildSupporting } from './cast/castModel'
import { ensembleSupporting } from './cast/ensembleSupporting'
import { foundersKuroro } from './cast/foundersKuroro'
import { foundersUvo } from './cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { prepareDinoBook } from './openingFirstScriptBook'
import { addInvitationActor } from './openingInvitationStreet'
import { accent, pacePaku } from './openingInvitationMotion'
import { prepareRangerBroadcast, updateRangerArgument } from './openingRangerBroadcast'
import { prepareSalassaIntervention } from './openingSalassaIntervenes'
import { express, reach, stillFeet } from './openingScreeningDay'
import { box } from './openingSet'
import { hallCut, outsideCamera } from './openingScreeningCamera'
import { hallCamera } from './openingProjectionCamera'
import { dressScreeningRizole } from './openingScreeningWelcome'
export { hallCamera } from './openingProjectionCamera'

const { lerp, smoothstep } = THREE.MathUtils
const switchAt = 13.11
const floorAtProjector = 3.024
const lampAt = new THREE.Vector3(0.54, floorAtProjector + 1.081, 13.247)
const imageAt = new THREE.Vector3(0, 4.2, -13.61)
const imageStarts = 16.3125
const helperDesign = ensembleSupporting.find((item) => item.id === 'market-porter')!
type Voice = readonly (number | undefined)[]
type Route = Parameters<typeof pacePaku>[2]['route']

function projectorBeam() {
  const length = lampAt.distanceTo(imageAt)
  const geometry = new THREE.CylinderGeometry(0.018, 1, length, 40, 1, true)
  geometry.scale(2.94, 1, 1.81)
  const material = new THREE.ShaderMaterial({
    uniforms: { level: { value: 0 }, time: { value: 0 } },
    vertexShader: `
      varying vec2 uvBeam;
      void main() {
        uvBeam = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform float level;
      uniform float time;
      varying vec2 uvBeam;
      void main() {
        float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898,78.233)) + floor(time*15.)) * 43758.5);
        float falloff = (.24 + .76*uvBeam.y) * smoothstep(0., .055, uvBeam.y);
        gl_FragColor = vec4(.58, .69, .93, level * falloff * (.093 + .038*grain));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const beam = new THREE.Mesh(geometry, material)
  beam.position.copy(lampAt).lerp(imageAt, 0.5)
  beam.quaternion.setFromUnitVectors(
    THREE.Object3D.DEFAULT_UP,
    lampAt.clone().sub(imageAt).normalize(),
  )
  return beam
}

const crowdTypes = [
  'first-auditorium-volunteer',
  'young-auditorium-spectator',
  'older-auditorium-spectator',
].map((id) => ensembleSupporting.find((item) => item.id === id)!)

function child(scene: THREE.Scene, name: string) {
  const founder = [...foundersKuroro, ...foundersUvo].find((item) => item.id === name)
  const model = founder
    ? buildFounder(founder, 'child')
    : buildSupporting(namedSupporting.find((item) => item.id === name)!)
  return addInvitationActor(scene, model)
}

function auditoriumCrowd(scene: THREE.Scene) {
  const rowWidths: readonly (readonly number[])[] = [
    [-5.0, -3.8, -2.55, -1.75, -1.10, 0.98, 1.60, 2.3, 3.5, 4.9],
    [-5.7, -4.7, -3.45, -2.2, -1.15, 1.07, 2.05, 2.9, 3.9, 5.4],
    [-5.3, -3.9, -2.63, -1.54, -1.04, 1.07, 2.1, 3.18, 4.55],
    [-5.95, -4.8, -3.6, -2.1, -1.15, 1.02, 1.7, 3.05, 4.2],
    [-5.2, -3.8, -2.4, -1.08, 1.04, 2.13, 3.8, 5.14],
    ...Array.from({ length: 7 }, (_, row) =>
      [-5.5, -3.7, -1.48, 1.34, 3.2, 5.65].map((x) => x + (row % 3 - 1) * 0.23),
    ),
  ]
  const principals = ['chrollo-lucilfer', 'pakunoda', 'sarasa', 'sheila'].map((name) =>
    child(scene, name),
  )
  const coats = [0x91857c, 0x7f875b, 0x917775, 0x61828a, 0x916a4f, 0x8881a2]
  return rowWidths.flatMap((xs, row) =>
    xs.map((x, index) => {
      const guest = crowdTypes[(row * 2 + index) % crowdTypes.length]
      const lead = row === 0 && index >= 2 && index < 6 ? principals[index - 2] : null
      const cast =
        lead?.cast ??
        buildSupporting(
          {
            ...guest,
            id: `audience-${row}-${index}`,
            profile: { ...guest.profile, jacket: coats[(index * 7 + row * 3) % coats.length] },
          },
          'seated',
        )
      if (!lead) scene.add(cast.model.root)
      const z = -5.13 + row * 1.49 + 0.065
      const level = (row + 1) * 0.252
      return {
        x,
        z,
        level,
        cast,
        lead,
        cloth: lead && prepareLapCloth(cast),
        phase: row * 0.52 + index * 0.29,
      }
    }),
  )
}

function aisleRoute(index: number) {
  const x = index % 2 ? 0.33 : -0.33
  const start = 4.95 + 0.46 * index
  const stop = 11.52 + 0.32 * index
  const z = 13.93 - 0.24 * index
  const speed = 0.87 + 0.115 * (index % 2)
  const route: Route = {
    keys: [
      [start, x, z, 0, -speed],
      [stop, x, z - (stop - start) * speed, 0, -speed],
    ],
    contacts: Array.from({ length: 21 }, (_, step) => start + step * (0.32 + index * 0.019)),
    heading: [Math.PI, Math.PI],
    rush: [30, 31, 32, 33],
  }
  return route
}

export function prepareHall() {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x1d1b20)
  room.fog = new THREE.FogExp2(0x3e3336, 0.012)
  const hall = buildAuditorium()
  room.add(hall)
  const fill = new THREE.HemisphereLight(0xd8d4e4, 0x866049, 1.45)
  const house = new THREE.PointLight(0xffdfae, 55, 24, 1.2)
  house.position.set(-2.2, 6.42, 0.5)
  const booth = new THREE.PointLight(0xffdcae, 22, 7.1, 1.75)
  booth.position.set(1.0, 5.22, 13.2)
  const wash = new THREE.PointLight(0xa6c8ff, 0, 28, 1.35)
  wash.position.set(0, 3.25, -9.47)
  room.add(fill, house, booth, wash)
  const projection = hall.getObjectByName('projection-surface') as THREE.Mesh
  const image = new THREE.Mesh(new THREE.PlaneGeometry(6.36, 3.58))
  image.position.copy(imageAt)
  image.position.z += 0.017
  const broadcast = prepareRangerBroadcast(image, true)
  room.add(image)
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(6.37, 3.59),
    new THREE.MeshBasicMaterial({ color: 0xd4e7fd, transparent: true, opacity: 0 }),
  )
  halo.position.copy(image.position)
  halo.position.z += 0.018
  room.add(halo)
  const projector = hall.getObjectByName('projector-and-stand')!
  const switchButton = box([0.095, 0.021, 0.06], [-0.198, 1.182, 0.042], 0x865c46)
  projector.add(switchButton)
  switchButton.name = 'projector-power-switch'
  const lens = new THREE.Mesh(
    new THREE.SphereGeometry(0.037, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0xe7f4ff }),
  )
  lens.scale.z = 0.28
  lens.position.copy(lampAt)
  lens.position.z -= 0.021
  const beam = projectorBeam()
  room.add(beam, lens)
  const rizole = child(room, 'lisores')
  dressScreeningRizole(rizole.cast)
  const helper = addInvitationActor(room, buildSupporting({
    ...helperDesign,
    id: 'auditorium-projection-assistant',
    decorate: undefined,
  }))
  const balcony = [-6.6, -4.9, -3, 2.5, 4.65, 6.6].map((x, index) => {
    const guest = buildSupporting(crowdTypes[index % crowdTypes.length])
    room.add(guest.model.root)
    guest.model.root.position.set(x, 5.55, 13.53 + 0.18 * (index % 2))
    guest.model.root.rotation.y = Math.PI + x * 0.024
    return guest
  })
  addHumanHandRig({
    THREE,
    root: rizole.cast.model.root,
    profile: rizole.cast.profile,
    side: 'left',
  })
  const seats = auditoriumCrowd(room)
  const aisle = [1, 0, 2].map((choice, index) => ({
    actor: addInvitationActor(room, buildSupporting(crowdTypes[choice])),
    route: aisleRoute(index),
  }))
  const sheera = seats.find(({ lead }) => lead?.cast.identity === 'sheila')!.cast
  const book = prepareDinoBook(sheera)
  return {
    room,
    rearWall: hall.getObjectByName('auditorium-rear-wall')!,
    balconyStructure: hall.getObjectByName('auditorium-balcony')!,
    beam,
    broadcast,
    projection,
    halo,
    image,
    lens,
    fill,
    house,
    booth,
    wash,
    switchButton,
    rizole,
    helper,
    balcony,
    seats,
    aisle,
    book,
  }
}
type Hall = ReturnType<typeof prepareHall>

function aisleFloor(z: number) {
  const step = Math.floor((z + 5.875) / 0.745) + 1
  return THREE.MathUtils.clamp(step, 0, 24) * 0.126
}

function walkDownAisle(stage: Hall, t: number) {
  for (const [index, { actor, route }] of stage.aisle.entries()) {
    const { cast } = actor
    pacePaku(cast, t, { route, glance: 0, relaxedWalk: true })
    const position = cast.model.root.position
    const ankles = cast.model.joints.feet.map((foot) => foot.getWorldPosition(new THREE.Vector3()))
    position.y += (aisleFloor(ankles[0].z) + aisleFloor(ankles[1].z)) / 2
    for (const [side, point] of ankles.entries()) {
      point.y += aisleFloor(point.z)
      placeKuroroFoot(cast, { point, yaw: Math.PI, pitch: 0 }, side)
    }
    const look = accent(t + index * 0.19, [6.22, 6.93, 7.42, 8.33])
    cast.rig.head.rotation.y -= 0.41 * look
    express(actor, 40 + t, { smile: 0.33, brow: 0.28 * look })
    cast.model.root.visible = t < 11.5
  }
}

function seatAttitude(seat: Hall['seats'][number], t: number) {
  const { cast, phase, x, z, level, lead, cloth } = seat
  const { model, rig } = cast
  const expect = smoothstep(t - phase * 0.3, 14.06, 16.2)
  const flare = accent(t - phase * 0.22, [14.82, 15.26, 15.46, 16.35])
  const grin = smoothstep(t - phase * 0.24, 17.02, 19.13)
  const cheer = accent(t - 0.10 * Math.cos(phase), [18.96, 19.40, 20.25, 21.23])
  const surprise = accent(t - 0.07 * Math.cos(phase), [17.02, 17.39, 17.79, 18.42])
  const nudge = accent(t + phase * 0.13, [9.42, 10.36, 11.41, 12.66])
  const angle = Math.atan2(-x, -13.61 - z)
  const eager = accent(t + phase * 0.28, [8.14, 8.67, 10.1, 12.22])
  const reply = Math.sin(phase * 4.2 + t * 1.7)
  const rise = !lead && Math.cos(phase * 5.2) > 0.49
    ? 1 - smoothstep(t - phase * 0.09, 8.2, 10.85)
    : 0
  model.root.position.set(x, level, z)
  model.root.rotation.y = Math.PI
  model.animate(300 + t + phase, 'seated', {
    motion(joints) {
      joints.figure.rotation.x += 0.075 * expect - surprise * 0.10 + 0.034 * Math.sin(t * 2.15 + phase) + rise * 0.15
      joints.head.rotation.x -= 0.12 * expect + 0.132 * flare + 0.075 * surprise
      joints.head.rotation.y += angle - Math.PI * Math.sign(angle) + 0.29 * nudge * Math.cos(phase) + 0.65 * eager * reply
      joints.head.rotation.z += 0.053 * grin * Math.cos(phase * 2)
      for (const [side, signed] of [-1, 1].entries()) {
        joints.legs[side].rotation.set(lerp(-Math.PI / 2, -0.19, rise) - joints.figure.rotation.x, 0, signed * 0.045)
        joints.knees[side].rotation.set(lerp(Math.PI / 2 - 0.115 * grin, 0.34, rise), 0, 0)
        joints.arms[side].rotation.set(-0.29 - 0.13 * grin - 0.67 * eager * Math.max(0, signed * reply), 0, signed * (0.1 + 0.22 * eager))
        model.joints.elbows[side].rotation.x = -0.75 - 0.12 * expect
      }
      const side = Math.sin(phase * 3.5) > 0 ? 1 : 0
      joints.arms[side].rotation.x -= cheer * (1.36 + 0.27 * Math.sin(t * 12 + phase))
      model.joints.elbows[side].rotation.x -= 0.27 * cheer
    },
  })
  const hips = rig.legs[0]
    .getWorldPosition(new THREE.Vector3())
    .lerp(rig.legs[1].getWorldPosition(new THREE.Vector3()), 0.5)
  model.root.position.y += level + 0.536 + rise * 0.14 - hips.y
  hips.y = level + 0.536
  if (cloth) cloth.position.copy(model.root.worldToLocal(hips))
  if (lead && cast.identity !== 'sheila') {
    for (const side of [0, 1]) {
      const knee = rig.knees[side].getWorldPosition(new THREE.Vector3())
      const palm = rig.legs[side].getWorldPosition(new THREE.Vector3()).lerp(knee, 0.6)
      palm.y += 0.125
      reach(cast, { side, weight: 1, point: palm })
    }
  }
  if (lead)
    express(lead, 40 + t + phase, {
      eye: 0.85 + 0.31 * flare + 0.13 * expect + 0.21 * surprise,
      brow: 0.38 * flare + 0.26 * grin,
      smile: 0.16 + 0.64 * grin,
      jaw: 0.13 * flare + 0.11 * grin + 0.24 * surprise,
    })
}

function bookOnLap(stage: Hall) {
  const actor = stage.seats.find(({ lead }) => lead?.cast.identity === 'sheila')!.cast
  const { book } = stage
  const hip = actor.rig.pelvis.getWorldPosition(new THREE.Vector3())
  hip.y += 0.164
  hip.z -= 0.23
  book.position.copy(actor.model.root.worldToLocal(hip))
  book.rotation.set(-1.51, 0.18, 0.05)
  for (const [side, direction] of [-1, 1].entries())
    reach(actor, {
      side,
      weight: 1,
      point: book.localToWorld(new THREE.Vector3(0.105 * direction, 0.067, 0.025)),
    })
}

function host(stage: Hall, t: number, jaw: number) {
  const { rizole, helper, switchButton } = stage
  const { cast } = rizole
  const { model } = cast
  const address = accent(t, [8.5, 9.02, 10.35, 11.32])
  const press = accent(t, [12.42, switchAt, 13.62, 14.47])
  const button = switchButton.position
  button.y = 1.182 - 0.014 * accent(t, [13.00, switchAt, 13.30, 13.58])
  model.root.position.set(-0.15, floorAtProjector, 13.42)
  model.root.rotation.y = lerp(2.57, 1.72, press)
  model.animate(300 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.098 * address + 0.14 * press
      rig.torso.rotation.y += 0.21 * address
      rig.head.rotation.y += -0.35 * address + 0.17 * press
      rig.head.rotation.x += 0.25 * press
      rig.arms[0].rotation.set(-0.19 - 1.14 * press, 0.12, -0.16)
      rig.arms[1].rotation.set(-0.16 - 0.78 * address, -0.1, 0.18 + 0.14 * address)
      model.joints.elbows[1].rotation.x = -0.26 - 0.62 * address
    },
  })
  settleOn(model.root, model.joints.feet, floorAtProjector)
  const hand = model.joints.hands[0]
  const target = switchButton.localToWorld(new THREE.Vector3(0, 0.012, 0))
  const wrist = target.clone().add(new THREE.Vector3(-0.066, 0.068, 0.01))
  reach(cast, { side: 0, weight: press, point: wrist })
  const grip = humanHandRig(hand)!
  grip.pose('point', press)
  const handAt = hand.getWorldPosition(new THREE.Vector3())
  const tip = grip.fingers[1].distal.getWorldPosition(new THREE.Vector3())
  const turn = new THREE.Quaternion().setFromUnitVectors(
    tip.sub(handAt).normalize(),
    target.sub(handAt).normalize(),
  )
  const parent = hand.parent!.getWorldQuaternion(new THREE.Quaternion())
  const aim = parent.clone().invert().multiply(turn).multiply(parent).multiply(hand.quaternion)
  hand.quaternion.rotateTowards(aim, 1.28 * press)
  express(rizole, 40 + t, {
    jaw,
    smile: 0.32 + 0.18 * address,
    gazeY: -0.51 * press,
    brow: 0.21 * address,
  })
  const ready = accent(t, [10.84, 11.72, 14.45, 15.18])
  const mechanic = helper.cast
  mechanic.model.root.position.set(1.34, floorAtProjector, 13.69)
  mechanic.model.root.rotation.y = -1.9
  mechanic.model.animate(300 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.12 + 0.24 * ready
      rig.head.rotation.x += 0.14 + 0.20 * ready
      rig.head.rotation.y += 0.24 * (1 - ready)
      rig.knees[0].rotation.x += 0.13 * ready
    },
  })
  settleOn(mechanic.model.root, mechanic.model.joints.feet, floorAtProjector)
  reach(mechanic, {
    side: 1,
    weight: ready,
    point: switchButton.parent!.localToWorld(new THREE.Vector3(0.302, 1.202, -0.10)),
  })
  express(helper, 40 + t, { eye: 0.86, brow: 0.14 * ready })
}

function lights(stage: Hall, t: number) {
  const down = smoothstep(t, 13.78, 14.96)
  const flicker = 0.89 + 0.11 * Math.sin(61 * t) + 0.035 * Math.sin(107 * t)
  const light = smoothstep(t, 15.17, 15.52) * flicker
  stage.fill.intensity = lerp(1.74, 0.25, down)
  stage.house.intensity = lerp(78, 6, down)
  stage.booth.intensity = lerp(43, 9.2, down)
  stage.wash.intensity = 10 * light + 15 * smoothstep(t, 16.17, 18.42)
  ;(stage.projection.material as THREE.MeshStandardMaterial).color
    .set(0xebe4d6)
    .lerp(new THREE.Color(0x4b515d), down)
  stage.lens.visible = light > 0.05
  stage.beam.material.uniforms.level.value = light
  stage.beam.material.uniforms.time.value = t
  stage.beam.visible = light > 0.012
  stage.halo.material.opacity = light * (1 - smoothstep(t, 15.83, 17.03)) * 0.87
  stage.halo.visible = stage.halo.material.opacity > 0.009
  stage.image.visible = t >= imageStarts
}

export function playHall(stage: Hall, t: number, voice: Voice) {
  const inside = t < 13.42 || t >= 14.5
  stage.rearWall.visible = inside
  stage.balconyStructure.visible = inside
  stage.seats.forEach((seat) => seatAttitude(seat, t))
  stage.balcony.forEach((guest, index) => {
    guest.model.root.visible = inside
    guest.model.animate(t + index * 0.8, 'idle')
  })
  bookOnLap(stage)
  walkDownAisle(stage, t)
  host(stage, t, voice[5] ?? 0)
  lights(stage, t)
}

function playOutside(yard: ReturnType<typeof prepareSalassaIntervention>, t: number, voice: Voice) {
  yard.play(299.94, [])
  const { paku, kuroro } = yard.actors
  const ask = accent(t, [0.2, 0.45, 1.43, 1.87])
  const reassure = accent(t, [2.41, 3.09, 5.84, 6.28])
  const connect = smoothstep(t, 0, 0.48)
  const hesitate = accent(t, [1.71, 2.01, 2.19, 2.64])
  const soften = smoothstep(t, 4.65, 6.36)
  const nod = accent(t, [6.36, 6.67, 6.76, 7.10])
  paku.cast.rig.torso.rotation.y += 0.15 * reassure
  paku.cast.rig.head.rotation.y += 0.37 * connect
  paku.cast.rig.head.rotation.x += 0.11 * ask - 0.09 * reassure
  paku.cast.rig.arms[1].rotation.x -= 0.25 * ask + 0.18 * reassure
  paku.cast.model.joints.elbows[1].rotation.x -= 0.59 * ask
  express(paku, 40 + t, {
    jaw: voice[6] ?? 0,
    smile: 0.20 + 0.49 * reassure,
    brow: -0.15 * ask + 0.12 * reassure,
    gazeY: -0.12 * reassure,
  })
  kuroro.cast.model.root.rotation.y -= 1.45 * connect
  stillFeet(kuroro.cast, 0.54)
  kuroro.cast.rig.head.rotation.y -= 0.48 * connect + 0.09 * hesitate
  kuroro.cast.rig.head.rotation.x += 0.17 * hesitate + 0.22 * nod - 0.054 * soften
  express(kuroro, 40 + t, {
    jaw: voice[2] ?? 0,
    eye: 0.96 + 0.13 * hesitate - 0.19 * soften,
    smile: 0.10 + 0.69 * soften,
    brow: -0.19 * hesitate,
    gazeY: -0.30 * hesitate,
    cheekRaise: 0.46 * soften,
    mouthPress: 0.21 * hesitate,
  })
}

export function prepareScreeningStart() {
  const yard = prepareSalassaIntervention()
  const stage = prepareHall()
  const dust = dustInBeam(stage.room, { from: lampAt, to: imageAt })
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 300
      return t < hallCut ? outsideCamera(camera, t, yard) : hallCamera(camera, t)
    },
    play(time: number, voice: Voice) {
      const t = time - 300
      if (t < hallCut) playOutside(yard, t, voice)
      else {
        playHall(stage, t, voice)
        dust(t, stage.beam.material.uniforms.level.value)
      }
    },
    scene(time: number) {
      return time - 300 < hallCut ? yard.scene() : stage.room
    },
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 300
      if (t < imageStarts) return
      updateRangerArgument(stage.broadcast, renderer, {
        seconds: -0.24 + 0.06 * (t - 20),
        reelTime: (t - imageStarts) * 0.43,
      })
    },
  }
}
