import * as T from 'three'
import { box, group, oval } from '../models/geometry'
import {
  makeMangaGrafino,
  makeMakuroCourt,
  makeMaskedVillain,
  makeMinions,
  makePossessedPink,
} from '../models/manga-villains'
import { finaleActors, finaleCamera } from './tour-finale'
import { clearStage, collectiveCleaning, radialFusion } from './tour-manga-fusion'
import { part, preserveRig, reachJoint } from './tour-pose'

const ease = T.MathUtils.smoothstep
type Motion = (phase: number, time: number) => void
type Staging = { id: string; scene: T.Scene; effects: Motion[] }
type Shot = { id: string; camera: T.PerspectiveCamera; phase: number; time: number }

function backdrop(scene: T.Scene, stops: [string, string, string]) {
  const page = document.createElement('canvas')
  page.width = 16
  page.height = 192
  const paint = page.getContext('2d')!
  const shade = paint.createLinearGradient(0, 0, 0, 192)
  shade.addColorStop(0, stops[0])
  shade.addColorStop(0.6, stops[1])
  shade.addColorStop(1, stops[2])
  paint.fillStyle = shade
  paint.fillRect(0, 0, 16, 192)
  const map = new T.CanvasTexture(page)
  map.colorSpace = T.SRGBColorSpace
  if (scene.background instanceof T.Texture) scene.background.dispose()
  scene.background = map
}

function firstGrafino(scene: T.Scene): Motion {
  const previous = part(scene, 'grafino-empilement-ferraille')
  if (previous) previous.visible = false
  backdrop(scene, ['#161c3c', '#352739', '#88504b'])
  const { root, head, arms, body } = makeMangaGrafino()
  root.position.set(0.03, -0.2, 0.12)
  root.rotation.y = -0.12
  scene.add(root)
  const flash = new T.PointLight(0xff8653, 5.0, 6)
  flash.position.set(-1.16, 1.77, 1.21)
  scene.add(flash)
  const paint = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.026, 0),
    new T.MeshStandardMaterial({ color: 0xe98e83, emissive: 0xc03756, emissiveIntensity: 1.55 }),
    51,
  )
  const drop = new T.Object3D()
  const origin = new T.Vector3()
  paint.frustumCulled = false
  scene.add(paint)
  return (_: number, time: number) => {
    const threat = ease(time, 0.025, 0.75)
    const attack = ease(time, 0.56, 1.13)
    root.position.z = 0.12 + attack * 0.39
    body.rotation.x = 0.15 * attack - 0.11 * threat
    head.rotation.set(0.05 + 0.18 * attack, -0.18 + 0.26 * threat, -0.08 * threat)
    for (const [i, { shoulder, elbow }] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      shoulder.rotation.set(
        0.08 + 0.27 * threat,
        side * (0.35 + 0.44 * attack),
        side * (0.13 + 0.28 * threat),
      )
      elbow.rotation.set(
        -0.37 + 0.27 * attack,
        side * (-0.24 + 0.52 * threat),
        side * 0.37 * attack,
      )
    }
    flash.intensity = 4.5 + attack * 7.7
    paint.visible = time > 0.65
    for (let i = 0; i < paint.count; i++) {
      const n = (time * 2.7 + i * 0.618) % 1
      const side = i % 2 === 0 ? -1 : 1
      const limb = arms[i % 2].elbow
      limb.localToWorld(origin.set(side * 0.09, 0.08, 0.56))
      drop.position.set(
        origin.x + side * n * (0.21 + (i % 5) * 0.11),
        origin.y + n * (0.28 + (i % 6) * 0.078) - 0.27 * n * n,
        origin.z + 1.6 * n,
      )
      drop.scale.setScalar(Math.sin(Math.PI * n) * (0.64 + (i % 5) * 0.24))
      drop.updateMatrix()
      paint.setMatrixAt(i, drop.matrix)
    }
    paint.instanceMatrix.needsUpdate = true
  }
}

function ledge(scene: T.Scene): Motion {
  clearStage(scene, 'P2-08')
  backdrop(scene, ['#17183d', '#5f365f', '#b87065'])
  scene.fog = new T.FogExp2(0x543653, 0.056)
  for (let i = 0; i < 15; i++) {
    const pillar = box(scene, 'paroi-dechiree-makuro', {
      size: [0.54, 1.45 + (i % 4) * 0.26, 1.85],
      at: [-3.6 + i * 0.51, 0.05 + Math.sin(i * 3.2) * 0.1, 0.12 + Math.sin(i) * 0.08],
      color: i % 3 === 0 ? 0x5b4b60 : 0x534659,
      radius: 0.074,
    })
    pillar.rotation.z = Math.sin(i * 31) * 0.17
  }
  const ridge = group('crête-makuro', scene, [0, 0.78, -0.47])
  const horde = makeMinions(ridge)
  const court = makeMakuroCourt()
  const grafino = makeMangaGrafino()
  ridge.add(grafino.root, ...court)
  grafino.root.position.set(0.05, -0.015, 0.32)
  grafino.root.scale.setScalar(0.76)
  for (const [i, noble] of court.entries()) {
    noble.position.set(i === 0 ? -0.95 : 1.0, -0.05, -0.27)
    noble.scale.setScalar(1.09)
    noble.rotation.y = i === 0 ? 0.34 : -0.35
  }
  const ash = new T.PointLight(0xfc976e, 6.6, 8)
  ash.position.set(0.07, 2.13, 1.85)
  scene.add(ash)
  return (_: number, time: number) => {
    const rise = ease(time, 0.06, 0.91)
    const menace = ease(time, 0.3, 1.27)
    grafino.root.position.z = 0.23 + 0.17 * menace
    grafino.head.rotation.set(0.17 - 0.27 * rise, 0.09 - 0.12 * menace, 0.07)
    for (const [i, { shoulder, elbow }] of grafino.arms.entries()) {
      const side = i === 0 ? -1 : 1
      shoulder.rotation.z = side * (0.12 + 0.31 * rise)
      shoulder.rotation.y = side * (0.05 + 0.22 * rise)
      elbow.rotation.x = -0.19 - 0.24 * menace
    }
    for (const [i, actor] of horde.entries()) {
      const side = i < 5 ? -1 : 1
      const n = i % 5
      const step = ease(time, 0.13 + n * 0.035, 0.8 + n * 0.08)
      actor.position.set(
        side * (1.6 + n * 0.395),
        0.011 + 0.028 * Math.sin(time * 7 + i),
        -0.4 + 0.27 * step + 0.1 * Math.sin(i * 2.1),
      )
      actor.rotation.z = 0.14 * Math.sin(time * 5 + i)
    }
    ash.intensity = 5.1 + rise * 4.9
  }
}

function underInfluence(scene: T.Scene): Motion {
  clearStage(scene, 'P3-06')
  backdrop(scene, ['#201632', '#56334e', '#905169'])
  const stage = group('plateau-de-l-emprise', scene)
  box(stage, 'fond-makuro', {
    size: [10, 6, 0.12],
    at: [0, 2.1, -0.82],
    color: 0x3e2945,
    radius: 0.057,
  })
  box(stage, 'plateforme-makuro', {
    size: [7, 0.14, 4],
    at: [0, -0.074, 0.12],
    color: 0x51384d,
    radius: 0.032,
  })
  const pink = makePossessedPink()
  const masked = makeMaskedVillain()
  const villains = makeMakuroCourt()
  stage.add(pink, masked, ...villains)
  pink.position.set(0.22, 0.015, 0.42)
  masked.position.set(-0.66, 0.018, 0.04)
  masked.rotation.y = 0.35
  villains[0].position.set(-1.33, 0.15, -0.41)
  villains[1].position.set(1.24, 0.15, -0.44)
  const head = part(pink, 'head')!
  const restore = preserveRig(pink)
  const arm = reachJoint(pink, 'arm', 'right')
  const vio = new T.PointLight(0xfa6bda, 4.7, 5)
  vio.position.set(0.31, 1.61, 1.16)
  scene.add(vio)
  const spell = group('halo-maquillage', stage, [0.22, 1.55, 0.42])
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    oval(spell, 'particule-emprise', {
      radii: [0.027, 0.023, 0.024],
      at: [Math.sin(a) * 0.56, Math.cos(a) * 0.46, 0.2 * Math.sin(a * 2)],
      color: 0xe095cf,
    })
  }
  const grip = new T.Vector3()
  const elbow = new T.Vector3(0.58, 0.9, 0.65)
  return (_: number, time: number) => {
    const wake = ease(time, 0.09, 1.19)
    const twitch = Math.sin(time * 13) * 0.045
    restore()
    pink.rotation.set(0.11 - 0.21 * wake, -0.31 + 0.32 * wake, -0.09 + wake * 0.07, 'YXZ')
    head.rotation.set(0.23 - 0.35 * wake, -0.19 + 0.26 * wake, twitch * (1 - wake))
    arm.aim(grip.set(0.47 + 0.27 * wake, 1.0 + 0.36 * wake, 0.69), elbow)
    masked.rotation.z = -0.12 * wake
    spell.rotation.z = time * 1.14
    spell.rotation.y = -0.15 + wake * 0.64
    spell.scale.setScalar(0.66 + 0.26 * wake)
    vio.intensity = 3.0 + 5.0 * wake
  }
}

function cleaningCamera() {
  const camera = new T.PerspectiveCamera(43, 16 / 9, 0.025, 180)
  camera.position.set(0.16, 1.14, 6.38)
  camera.lookAt(0.02, 1.28, 0.12)
  camera.updateMatrixWorld(true)
  return camera
}

export function mangaActors({ id, scene, effects }: Staging) {
  if (id === 'P3-05') effects.push(firstGrafino(scene))
  else if (id === 'P2-08') effects.push(ledge(scene))
  else if (id === 'P3-06') effects.push(underInfluence(scene))
  else if (id === 'P2-05') effects.push(radialFusion(scene))
  else if (id === 'P3-10') effects.push(collectiveCleaning(scene, cleaningCamera()))
  else if (id === 'P3-09') finaleActors({ id, scene, effects })
}

export function mangaCamera({ id, camera, phase, time }: Shot) {
  if (id === 'P3-09') {
    finaleCamera({ id, camera, phase, time })
    return
  }
  if (id === 'P3-05') {
    camera.position.set(-0.35 + 0.3 * phase, 1.72 - 0.11 * phase, 3.54 - 0.37 * phase)
    camera.lookAt(0.0, 1.86, 0.42)
    camera.fov = 43
  } else if (id === 'P2-08') {
    camera.position.set(-0.71 + 1.02 * phase, 0.38 + 0.77 * phase, 5.14 - 0.35 * phase)
    camera.lookAt(0.09, 1.93 + 0.26 * phase, -0.18)
    camera.rotateZ(0.09 * (1 - phase))
    camera.fov = 44
  } else if (id === 'P3-06') {
    camera.position.set(
      0.13 - 0.11 * phase,
      1.52 + 0.12 * phase,
      2.79 - 1.46 * ease(phase, 0.28, 1),
    )
    camera.lookAt(0.13 + 0.1 * phase, 1.43 + 0.22 * phase, 0.32)
    camera.rotateZ(-0.07 + 0.1 * phase)
    camera.fov = 41
  } else if (id === 'P2-05') {
    camera.position.set(0.07 - 0.24 * phase, 4.97 - 0.61 * phase, 0.04 + 0.18 * phase)
    camera.up.set(0, 0, -1)
    camera.lookAt(0, 1.31, 0)
    camera.up.set(0, 1, 0)
    camera.rotateZ(phase * 0.24)
    camera.fov = 45
  } else if (id === 'P3-10') {
    camera.position.set(0.16 + 0.48 * phase, 1.14 + 0.26 * phase, 6.38 - 0.5 * phase)
    camera.lookAt(0.02, 1.28 + 0.17 * phase, 0.12)
    camera.rotateZ(-0.08 + 0.12 * phase)
    camera.fov = 43 + 2 * phase
  } else return
  camera.clearViewOffset()
  camera.updateProjectionMatrix()
}
