import * as T from 'three'
import { nextLayout, stageNextCard } from './tour-next'
import { groupLayout, stageGroup } from './tour-group'
import { animateTank } from './tour-orbit'
import { stageRedCivil, stageRedSwing } from './tour-red'
import { stageGrafino } from './tour-grafino'
import { stagePinkShield, stagePinkCivil } from './tour-pink'
import { atPoint, depthOf, part, placeWorld, poseMatch } from './tour-pose'

export interface Layout {
  eye: [number, number, number]
  target: [number, number, number]
  fov: number
}
export type PrologueMotion = (phase: number, time: number) => void

const RGB = new T.Vector3()
function sky(color: number, horizon: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 20, 128)
  gradient.addColorStop(0, '#' + new T.Color(color).getHexString())
  gradient.addColorStop(1, '#' + new T.Color(horizon).getHexString())
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

function palette(
  scene: T.Scene,
  {
    colors: [ambient, main, rim, haze, horizon],
  }: { colors: readonly [number, number, number, number, number] },
) {
  if (scene.background instanceof T.Texture) scene.background.dispose()
  const texture = sky(haze, horizon)
  texture.colorSpace = T.SRGBColorSpace
  scene.background = texture
  scene.fog = new T.FogExp2(new T.Color(haze), 0.017)
  let directional = 0
  scene.traverse((node) => {
    if (node instanceof T.HemisphereLight) {
      node.color.set(ambient)
      node.intensity *= 0.66
    } else if (node instanceof T.DirectionalLight) {
      node.color.set(directional === 0 ? main : rim)
      node.intensity *= directional === 0 ? 0.85 : 0.57
      directional++
    }
  })
}

function fogTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const data = ctx.createImageData(128, 128)
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const dx = (x - 63.5) / 64,
        dy = (y - 63.5) / 64
      const radius = Math.hypot(dx, dy)
      const f = Math.max(0, 1 - radius) ** 1.4
      const lobes =
        0.68 +
        0.12 * Math.sin(dx * 18 + dy * 11) +
        0.13 * Math.cos(dy * 21 - dx * 13) +
        0.09 * Math.sin(dx * 35 + dy * 28)
      const i = (y * 128 + x) * 4
      data.data.set([209, 205, 208, Math.round(235 * f * lobes)], i)
    }
  ctx.putImageData(data, 0, 0)
  const result = new T.CanvasTexture(canvas)
  result.colorSpace = T.SRGBColorSpace
  return result
}

function mist(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  { depth, amount }: { depth: number; amount: number },
) {
  const map = fogTexture()
  const particles: { sprite: T.Sprite; point: [number, number]; z: number }[] = []
  for (let i = 0; i < 17; i++) {
    const material = new T.SpriteMaterial({
      map,
      color: i % 2 ? 0x695b62 : 0x99828a,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
    const sprite = new T.Sprite(material)
    const side = i % 2 === 0
    const x = (side ? 0.04 : 0.89) + Math.sin(i * 3.48) * 0.18
    const y = 0.32 + (i % 6) * 0.144
    const z = depth * (0.72 + (i % 5) * 0.117)
    sprite.scale.setScalar(depth * (0.25 + (i % 5) * 0.045))
    sprite.scale.y *= 0.79
    sprite.position.copy(atPoint(camera, [x, y], z))
    scene.add(sprite)
    particles.push({ sprite, point: [x, y], z })
  }
  return (phase: number, time: number) => {
    for (const [i, { sprite, point, z }] of particles.entries()) {
      sprite.position.copy(
        atPoint(camera, [point[0] + time * (i % 2 ? 0.052 : -0.037), point[1] - 0.041 * time], z),
      )
      sprite.material.opacity = amount * (0.63 + 0.26 * Math.sin(phase * 3 + i * 1.72))
    }
  }
}

function streaks(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  { name, count }: { name: string; count: number },
) {
  const segments = new T.BufferGeometry()
  const coords = new Float32Array(count * 6)
  segments.setAttribute('position', new T.BufferAttribute(coords, 3))
  const shell = new T.LineSegments(
    segments,
    new T.LineBasicMaterial({
      color: name === 'P3-02' ? 0xffa65b : 0xffc775,
      transparent: true,
      opacity: 0.53,
      depthWrite: false,
    }),
  )
  shell.frustumCulled = false
  scene.add(shell)
  return (_: number, time: number) => {
    for (let i = 0; i < count; i++) {
      const n = (i * 0.61803399) % 1
      const u = ((i * 0.2531 + 0.77 + time * (0.85 + n * 0.55)) % 1.35) - 0.13
      const v = (i * 0.347 + 0.49) % 1
      const d = 9.4 + (i % 7) * 0.38
      const a = atPoint(camera, [u, v], d)
      const b = atPoint(camera, [u + 0.044 + n * 0.16, v - 0.024 - n * 0.046], d)
      coords.set([...a.toArray(), ...b.toArray()], i * 6)
    }
    segments.getAttribute('position').needsUpdate = true
  }
}

function waterTrail(scene: T.Scene, camera: T.PerspectiveCamera, depth: number) {
  const geometry = new T.TorusGeometry(1.38, 0.043, 9, 92)
  const spread = new T.Group()
  const material = new T.MeshStandardMaterial({
    color: 0x80e0ff,
    emissive: 0x279cef,
    emissiveIntensity: 0.39,
    roughness: 0.27,
    transparent: true,
    opacity: 0.64,
  })
  const ring = new T.Mesh(geometry, material)
  spread.add(ring)
  for (let i = 0; i < 68; i++) {
    const a = (i / 68) * Math.PI * 2
    const particle = new T.Mesh(new T.IcosahedronGeometry(0.021 + (i % 9) * 0.004, 0), material)
    particle.position.set(
      Math.cos(a) * (1.37 + (i % 6) * 0.05),
      Math.sin(a) * (1.37 + (i % 7) * 0.045),
      0.23 * Math.sin(i * 3.17),
    )
    spread.add(particle)
  }
  spread.position.copy(atPoint(camera, [0.42, 0.51], depth * 1.05))
  spread.quaternion.copy(camera.quaternion)
  spread.rotateY(-0.29)
  spread.scale.setScalar(depth * 0.29)
  const base = spread.quaternion.clone()
  scene.add(spread)
  return (phase: number, time: number) => {
    spread.quaternion.copy(base)
    spread.rotateZ(time * 0.91)
    spread.scale.setScalar(depth * (0.283 + 0.017 * Math.sin(phase * Math.PI)))
  }
}

export function openingLayout(
  scene: T.Scene,
  id: string,
  { layout, aspect }: { layout: Layout; aspect: number },
) {
  const camera = new T.PerspectiveCamera(layout.fov, aspect, 0.023, 180)
  let eye = new T.Vector3(...layout.eye)
  let target = new T.Vector3(...layout.target)
  let fov = layout.fov
  const monster = part(scene, 'grafino-empilement-ferraille')
  const vortex = part(scene, 'cyclone-ferraille')
  if (id === 'P2-04' && vortex) {
    palette(scene, { colors: [0x829cc4, 0xcae2fc, 0x7794c9, 0x102943, 0x203653] })
  } else if (id === 'P3-05' && monster) {
    const head = part(monster, 'head')!
    head.getWorldPosition(target)
    target.add(RGB.set(-0.41, -0.32, 0.2))
    eye = target.clone().add(RGB.set(-0.88, -0.64, 3.13))
    fov = 41
    palette(scene, { colors: [0x77768a, 0xeec092, 0xfc7745, 0x211c31, 0x3c202b] })
    scene.fog = new T.FogExp2(0x30243b, 0.122)
  } else if (id === 'P1-01') {
    eye = new T.Vector3(-0.05, 0.21, 0.64)
    target = new T.Vector3(-0.158, 0.103, 0.09)
    fov = 41
    palette(scene, { colors: [0x8e7796, 0xffa55f, 0xe29b6d, 0x100b1b, 0x441d16] })
  } else if (id === 'P3-02') {
    palette(scene, { colors: [0xbc7198, 0xffc06d, 0xee6d66, 0x602557, 0xfc722c] })
  } else if (id === 'P3-04') {
    palette(scene, { colors: [0x749bcc, 0xc3e7ff, 0xd89dd7, 0x153f84, 0x876da7] })
  } else if (id === 'P1-04') {
    eye = new T.Vector3(0.05, 0.98, 3.42)
    target = new T.Vector3(0.03, 0.52, 0.38)
    fov = 38
    palette(scene, { colors: [0xe7b3cf, 0xffdeba, 0xce73a2, 0x4168a5, 0xf6a57d] })
  } else if (id === 'P1-05') {
    eye = new T.Vector3(0.24, 1.42, 4.65)
    target = new T.Vector3(-0.1, 0.83, 0.2)
    fov = 46
    palette(scene, { colors: [0xe4a1ba, 0xffd0db, 0xd664a8, 0x2353a2, 0xa96ea3] })
  } else {
    palette(scene, { colors: [0xa2b7e5, 0xffd6a5, 0xa1c7ff, 0x326bd2, 0xf6a57d] })
  }
  const next = nextLayout(id) ?? groupLayout(id)
  if (next) {
    eye.set(...next.eye)
    target.set(...next.target)
    fov = next.fov
    palette(scene, { colors: next.colors })
  }
  camera.fov = fov
  camera.position.copy(eye)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  const effects: PrologueMotion[] = []
  if (id === 'P3-05' && monster) {
    effects.push(stageGrafino(monster))
    effects.push(
      mist(scene, camera, { depth: depthOf(camera, part(monster, 'head')!), amount: 0.91 }),
    )
  }
  if (id === 'P3-02') {
    const halo = part(scene, 'fx-energy')
    if (halo) halo.visible = false
    effects.push(streaks(scene, camera, { name: id, count: 82 }))
  }
  if (id === 'P2-04') {
    const waves = animateTank(scene)
    if (waves) effects.push(waves)
  }
  if (id === 'P1-01') {
    const cuff = part(scene, 'orange-gauntlet')
    const watch = part(scene, 'commande-poignet-macro')
    if (cuff && watch) {
      const wrist = part(watch, 'rotary-control')!
      cuff.rotation.z = -1.15
      cuff.scale.multiplyScalar(0.54)
      const palm = part(cuff, 'hand-pad')!
      const needed = wrist.getWorldPosition(new T.Vector3()).add(new T.Vector3(0.151, 0.042, 0.043))
      placeWorld(
        cuff,
        cuff
          .getWorldPosition(new T.Vector3())
          .add(needed.sub(palm.getWorldPosition(new T.Vector3()))),
      )
    }
  }
  return { camera, layout: { eye: eye.toArray(), target: target.toArray(), fov }, effects }
}

export function openingActors(
  scene: T.Scene,
  id: string,
  { camera, effects }: { camera: T.PerspectiveCamera; effects: PrologueMotion[] },
) {
  if (id === 'P3-01') {
    effects.push(stageRedCivil(scene, camera))
  } else if (id === 'P3-02') {
    effects.push(stageRedSwing(scene, camera))
  } else if (id === 'P1-04') {
    effects.push(stagePinkCivil(scene, camera))
  } else if (id === 'P1-05') {
    effects.push(stagePinkShield(scene))
  } else if (id === 'P3-04') {
    const blue = part(scene, 'clean-blue-armor')!
    poseMatch(blue, camera, {
      head: [0.457, 0.373, 0.8],
      hips: [0.534, 0.669, 0.97],
      angle: -0.14,
      front: 0.65,
      leftHand: [0.09, 0.78, 0.5],
      leftElbow: [0.283, 0.574, 0.73],
      rightHand: [0.67, 0.372, 1.23],
      rightElbow: [0.578, 0.3, 1.12],
      leftFoot: [0.472, 0.88, 1.46],
      rightFoot: [0.693, 0.816, 1.44],
    })
    part(blue, 'hand-left')?.scale.multiplyScalar(1.48)
    const old = part(scene, 'fx-water')
    if (old) old.visible = false
    effects.push(waterTrail(scene, camera, depthOf(camera, part(blue, 'head')!)))
  }
  const action = stageNextCard(scene, camera, id) ?? stageGroup(scene, id)
  if (action) effects.push(action)
}
