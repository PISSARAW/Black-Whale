import * as THREE from 'three'
import { buildFounder, buildSupporting } from './cast/castModel'
import { foundersKuroro } from './cast/foundersKuroro'
import { namedSupporting } from './cast/namedSupporting'
import { buildNeighborhood } from './neighborhood'
import { establishDump, stageEstablishing } from './openingEstablishing'
import { accent } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { express } from './openingScreeningDay'
import { box } from './openingSet'

const fps = 24
const duration = 24
const width = Number(new URLSearchParams(location.search).get('width') ?? 1280)
const height = width * 9 / 16
const { lerp, smoothstep } = THREE.MathUtils
const scene = new THREE.Scene()
scene.background = new THREE.Color(0xe4b69c)
scene.fog = new THREE.FogExp2(0xc69f90, .022)

const landscape = establishDump(scene)
landscape.landscape.position.z -= 17
const neighborhood = buildNeighborhood()
neighborhood.position.set(-5.4, -.21, 28.5)
neighborhood.scale.setScalar(.78)
neighborhood.rotation.y = .34
scene.add(neighborhood)
const house = box([7.74, 2.92, 4.75], [0, 1.46, 1.05], 0x746357)
const roofLevel = 3.04
const roofEdge = -1.60
const roof = box([8.18, .16, 5.28], [0, roofLevel - .08, 1.04], 0x86736a)
const ledge = box([8.44, .12, .14], [0, roofLevel - .085, roofEdge], 0xaa8372)
house.receiveShadow = roof.receiveShadow = ledge.receiveShadow = true
scene.add(house, roof, ledge)
for (let index = 0; index < 36; index++) {
  const x = (index - 17.5) * .224
  const ridge = box([.105, .027 + .005 * (index % 4), 5.22], [x, roofLevel, 1.05], index % 3 ? 0x9a8072 : 0x8b746a)
  ridge.receiveShadow = true
  scene.add(ridge)
}
for (const [x, z] of [[-2.95, 1.26], [3.38, 2.24], [-3.02, .87]]) {
  const board = box([.45, .05, .86], [x, roofLevel + .03, z], 0x655b52)
  board.rotation.y = x * .49
  scene.add(board)
}
const sun = new THREE.Mesh(new THREE.SphereGeometry(3.0, 24, 16),
  new THREE.MeshBasicMaterial({ color: 0xffe6ad, fog: false, toneMapped: false }))
sun.position.set(-7.3, 10.1, -64)
const light = new THREE.DirectionalLight(0xffcd94, 2.75)
light.position.set(-8, 6, -8)
light.castShadow = true
Object.assign(light.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5, far: 24 })
light.shadow.mapSize.set(1024, 1024)
light.shadow.normalBias = .035
scene.add(sun, light, new THREE.HemisphereLight(0xf4d9d2, 0x746478, 2.11))

const group = [
  { id: 'pakunoda', x: -1.68, yaw: 2.95 },
  { id: 'chrollo-lucilfer', x: -.63, yaw: 3.05 },
  { id: 'sarasa', x: .46, yaw: 3.14 },
  { id: 'sheila', x: 1.60, yaw: 3.43 },
].map(({ id, x, yaw }) => {
  const founder = foundersKuroro.find((profile) => profile.id === id)
  const cast = founder ? buildFounder(founder, 'child')
    : buildSupporting(namedSupporting.find((profile) => profile.id === id)!)
  return { actor: addInvitationActor(scene, cast), x, yaw }
})

function rooftopPose(time: number) {
  stageEstablishing(landscape, 3.2 + time * .24)
  const play = accent(time, [4.1, 5.55, 7.24, 8.53])
  const grin = accent(time, [6.8, 8.19, 10.28, 12.62])
  const quiet = smoothstep(time, 13.45, 17.0)
  for (const [index, { actor, x, yaw }] of group.entries()) {
    const { cast } = actor
    const { model, rig } = cast
    const youngest = index === 2 ? 1 : 0
    const notice = smoothstep(time, 4.8 + index * .29, 6.25 + index * .32) * (1 - quiet)
    const reaction = accent(time, [6.4 + index * .37, 7.14 + index * .41, 8.87 + index * .21, 11.3 + index * .47])
    model.root.position.set(x, roofLevel, roofEdge + .075)
    model.root.rotation.y = yaw
    model.animate(time + index * .28, 'seated', {
      motion(joints) {
        joints.figure.rotation.x += .093 * notice + .045 * reaction
        joints.head.rotation.y += [-.41, -.32, .45, .40][index] * notice
        joints.head.rotation.x += -.047 + .075 * reaction - .08 * quiet
        joints.head.rotation.z += .06 * reaction * (index % 2 ? -1 : 1)
        for (const [side, signed] of [-1, 1].entries()) {
          joints.legs[side].rotation.set(-Math.PI / 2 - joints.figure.rotation.x, 0, signed * .075)
          joints.knees[side].rotation.x = 1.52 + .16 * (youngest + .2) * Math.sin(time * 2.71 + side + index)
          joints.arms[side].rotation.set(-.56, 0, signed * .14)
          model.joints.elbows[side].rotation.x = -.52
        }
        joints.arms[1].rotation.x -= 1.12 * youngest * play
        joints.arms[1].rotation.z += .34 * youngest * play
        model.joints.elbows[1].rotation.x -= .41 * youngest * play
      },
    })
    const hip = rig.legs[0].getWorldPosition(new THREE.Vector3()).lerp(rig.legs[1].getWorldPosition(new THREE.Vector3()), .5)
    model.root.position.y += roofLevel + .07 - hip.y
    express(actor, time + index * .91, {
      eye: .89 - .18 * reaction,
      smile: .22 + .61 * Math.max(grin * youngest, reaction), jaw: .15 * reaction,
      brow: .12 + .25 * youngest * play, cheekRaise: .45 * reaction,
      gaze: [-.28, -.16, .32, .28][index] * notice, gazeY: -.19 * quiet,
    })
  }
}

const camera = new THREE.PerspectiveCamera(39, width / height, 0.065, 180)
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = .92
document.body.append(renderer.domElement)

function render(time: number) {
  rooftopPose(time)
  const orbit = smoothstep(time, 1.0, 24)
  const radius = lerp(4.85, 7.2, orbit)
  const angle = lerp(.35, 3.34, orbit)
  const horizon = smoothstep(time, 12, 24)
  camera.position.set(Math.sin(angle) * radius, 3.49 + 1.07 * orbit, roofEdge - Math.cos(angle) * radius)
  camera.lookAt(lerp(.14, -.45, horizon), lerp(3.51, 4.89, horizon), roofEdge - 4.3 * horizon)
  renderer.render(scene, camera)
}

Object.assign(window, {
  rooftop: {
    fps, duration,
    jpeg(frame: number) {
      render(frame / fps)
      return renderer.domElement.toDataURL('image/jpeg', .95).split(',')[1]
    },
  },
})
if (!new URLSearchParams(location.search).has('capture')) {
  const start = performance.now()
  renderer.setAnimationLoop((now) => render(((now - start) / 1000) % duration))
}
