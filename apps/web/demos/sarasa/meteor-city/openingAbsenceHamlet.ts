import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersMachi } from '../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { namedSupporting } from './cast/namedSupporting'
import { buildChurch } from '../../../src/lib/scenery/meteor-city/church'
import { buildNeighborhood } from '../../../src/lib/scenery/meteor-city/neighborhood'
import { addInvitationActor } from './openingInvitationStreet'
import { pacePaku } from './openingInvitationMotion'
import { express, stillFeet } from './openingScreeningDay'
import { box, overcast } from './openingSet'
import { portrait } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
const { smoothstep } = THREE.MathUtils

export function prepareChurchSkyline() {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0xd8c6a9, 0.018)
  const light = new THREE.DirectionalLight(0xffe6c1, 2.25)
  light.position.set(-7, 12, 14)
  scene.add(
    buildChurch(),
    overcast(),
    light,
    new THREE.HemisphereLight(0xe5e9db, 0x7d695b, 1.55),
    box([110, 0.18, 110], [0, -0.12, 0.03], 0x95836d),
  )
  return scene
}

export function churchSkylineCamera(camera: THREE.PerspectiveCamera, t: number) {
  const glide = smoothstep(t, 22.05, 25.49)
  camera.position.set(-7.23 + 1.78 * glide, 4.65 + 0.57 * glide, 21.37 - 1.28 * glide)
  camera.lookAt(0.68, 7.17 + 0.53 * glide, -2.72)
  return 36
}

export function prepareAbsenceHamlet() {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0xc9bdab, 0.04)
  const sunlight = new THREE.DirectionalLight(0xffdfa9, 2.25)
  sunlight.position.set(-3.9, 6.8, 2.25)
  scene.add(
    buildNeighborhood(),
    overcast(),
    sunlight,
    new THREE.HemisphereLight(0xe5e9de, 0x736359, 1.65),
  )
  const kuroro = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find(({ id }) => id === 'chrollo-lucilfer')!,
      'child',
    ),
  )
  const sheera = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find(({ id }) => id === 'sheila')!),
  )
  const phinks = addInvitationActor(
    scene,
    buildFounder(
      foundersMachi.find(({ id }) => id === 'phinks-magcub')!,
      'child',
    ),
  )
  const feitan = addInvitationActor(
    scene,
    buildFounder(
      foundersMachi.find(({ id }) => id === 'feitan-portor')!,
      'child',
    ),
  )
  const nurse = addInvitationActor(
    scene,
    buildSupporting({
      id: 'salassa-foster-mother',
      label: 'Nourrice de Salassa',
      profile: {
        frame: 'adult',
        build: 'average',
        height: 0.96,
        face: 'round',
        hairStyle: 'bun',
        hair: 0x70695e,
        skin: 0xb58a6b,
        jacket: 0x6a665b,
        trousers: 0x655643,
        clothing: 'civilian',
        expression: 'neutral',
      },
    }),
  )
  const residents = Array.from({ length: 10 }, (_, index) => {
    const actor = buildSupporting({
      id: 'hamlet-resident-' + index,
      label: 'Habitant de la Comète',
      profile: {
        frame: index % 3 === 0 ? 'child' : 'adult',
        build: 'average',
        hairStyle: index % 2 ? 'bun' : 'short',
        jacket: [0x938063, 0x867963, 0x70695e, 0x949082][index % 4],
        trousers: 0x635d51,
        skin: [0xc1997b, 0xaa866d, 0xc3a993][index % 3],
      },
    })
    scene.add(actor.model.root)
    const side = index % 2 ? 1 : -1
    actor.model.root.position.set(side * (2.07 + (index % 3) * 0.32), 0, 3.03 + index * 1.28)
    actor.model.root.rotation.y = side * -0.86
    return actor
  })
  return { scene, kuroro, sheera, nurse, phinks, feitan, residents }
}
type Hamlet = ReturnType<typeof prepareAbsenceHamlet>

const routes: readonly Parameters<typeof pacePaku>[2]['route'][] = [
  {
    keys: [
      [29.27, 0.38, 4.21, -0.18, -1.65],
      [30.4, 0.14, 2.21, -0.23, -1.85],
      [31.37, -0.68, 0.69, 0, 0],
    ],
    rush: [29.27, 29.5, 30.76, 31.37],
    heading: [Math.PI, 4.94],
    contacts: [29.27, 29.6, 29.95, 30.3, 30.65, 30.99, 31.32, 31.52],
  },
  {
    keys: [
      [29.27, 1.19, 4.91, -0.22, -1.61],
      [30.46, 1.03, 2.94, -0.29, -1.72],
      [31.58, 0.26, 1.17, 0, 0],
    ],
    rush: [29.27, 29.6, 30.98, 31.58],
    heading: [Math.PI, 4.55],
    contacts: [29.27, 29.63, 30.01, 30.39, 30.75, 31.13, 31.5, 31.74],
  },
]

export function playAbsenceHamlet(stage: Hamlet, t: number, voice: Voice) {
  const { kuroro, sheera, nurse, phinks, feitan, residents } = stage
  residents.forEach(({ model }, index) => model.animate(t + index * 0.57, 'idle'))
  for (const [index, actor] of [kuroro, sheera].entries()) {
    pacePaku(actor.cast, t, { route: routes[index], glance: 0, relaxedWalk: true })
    const { rig } = actor.cast
    const reply = smoothstep(t, 32.66 + 0.11 * index, 34.22 + 0.1 * index)
    rig.head.rotation.x += 0.19 * reply
    rig.head.rotation.y -= 0.15 * reply
    express(actor, t, {
      jaw: voice[index ? 8 : 2] ?? 0,
      eye: 0.99 + 0.18 * reply,
      brow: 0.46 * reply,
      frown: 0.27 * reply,
    })
  }
  for (const [index, actor] of [nurse, phinks, feitan].entries()) {
    const { cast } = actor
    const { model } = cast
    const marks = [
      [-2.25, 0, 0.2, 1.26],
      [1.71, 0, 2.46, -2.56],
      [2.26, 0, 2.95, -2.65],
    ]
    const [x, y, z, yaw] = marks[index]
    model.root.position.set(x, y, z)
    model.root.rotation.y = yaw
    model.animate(t + 570 + index * 0.25, 'idle', {
      motion(rig) {
        rig.head.rotation.x += index ? -0.13 : 0.09
        rig.head.rotation.y += index ? 0.18 * smoothstep(t, 36.02, 36.68) : 0.15 * Math.sin(t * 3.8)
        if (!index) {
          rig.arms[0].rotation.x -= 0.235 * smoothstep(t, 32.23, 33.39)
          model.joints.elbows[0].rotation.x -= 0.61 * smoothstep(t, 32.23, 33.39)
        }
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, yaw)
    express(actor, t, {
      jaw: index ? 0.1 : (voice[20] ?? 0),
      eye: index ? 1.28 : 0.95,
      brow: 0.45,
      frown: 0.38,
    })
  }
}

export function absenceHamletCamera(camera: THREE.PerspectiveCamera, stage: Hamlet, t: number) {
  if (t < 31.77) {
    const travel = smoothstep(t, 29.27, 31.77)
    camera.position.set(0.13 + 0.47 * travel, 2.2 - 0.36 * travel, 8.29 - 4.14 * travel)
    camera.lookAt(-0.29, 0.91, -0.52)
    return 40
  }
  if (t < 32.62 || (t >= 35.2 && t < 36.18)) {
    camera.position.set(-1.32, 1.66, -1.17)
    camera.lookAt(-0.05, 1.14, 1.01)
    return 48
  }
  if (t < 36.18) return portrait(camera, stage.nurse, { x: 1.36, z: 0.89, height: -0.12, lens: 43 })
  return portrait(camera, stage.phinks, { x: -0.57, z: -1.36, height: 0.09, lens: 43 })
}
