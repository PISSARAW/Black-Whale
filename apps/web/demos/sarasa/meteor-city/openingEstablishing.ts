import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../../src/lib/tour/banquetDetailBuilder'
import { tape } from './openingSet'

export const smokeCut = 7.625
export const tapeCut = 10.4583
export const childrenCut = 12.4166
const { lerp, smoothstep } = THREE.MathUtils

function randomSource() {
  let seed = 395100
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function mountains(into: BanquetDetailBuilder, random: () => number) {
  const crests = [10, 20, 33, 17, 25, 16, 29, 37, 18, 30, 20, 26, 13, 30, 38, 21, 28, 17, 27, 16]
  for (const [layer, depth] of [-103, -78].entries()) {
    const positions: number[] = []
    const vertices = crests.map((height, index) => {
      const x = (index - 9.5) * 10
      const peak = height * (layer === 0 ? 1.06 : 0.63)
      return [
        [x, 0, depth + 24],
        [x - 3 + random() * 6, peak * (0.36 + random() * 0.18), depth + 9],
        [x - 3 + random() * 6, peak, depth - random() * 12],
        [x, 0, depth - 15],
      ]
    })
    for (let index = 0; index < vertices.length - 1; index++) {
      const a = vertices[index]
      const b = vertices[index + 1]
      for (let slope = 0; slope < 3; slope++) {
        positions.push(...a[slope], ...b[slope], ...a[slope + 1])
        positions.push(...a[slope + 1], ...b[slope], ...b[slope + 1])
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.computeVertexNormals()
    into.add(geometry, { at: [0, 0, 0], colour: layer === 0 ? 0x918e85 : 0x767669 })
  }
}

function shacks(into: BanquetDetailBuilder, random: () => number, spread = 1) {
  const wallColours = [0x514b3d, 0x695a45, 0x77705a, 0x6a6659]
  const roofColours = [0x856850, 0x898273, 0xa39a81, 0x586361]
  for (let index = 0; index < 38; index++) {
    const signed = index % 2 ? -1 : 1
    const x = spread * signed * (2.9 + (index % 6) * 1.62 + random() * 1.12)
    const z = 24.4 - Math.floor(index / 6) * 1.69 + random() * 1.16
    const width = 0.83 + random() * 0.41
    const height = 0.64 + random() * 0.42
    const depth = 0.85 + random() * 0.56
    const yaw = (random() - 0.5) * 0.48
    const wall = wallColours[index % wallColours.length]
    const roof = roofColours[(index + Math.floor(index / 4)) % roofColours.length]
    into.box([width, height, depth], {
      at: [x, height / 2, z],
      rotation: [0, yaw, 0],
      colour: wall,
    })
    for (const side of [-1, 1]) {
      into.box([width * 0.64, 0.043, depth * 1.21], {
        at: [x + side * width * 0.25, height + 0.12, z],
        rotation: [0, yaw, -side * 0.32],
        colour: roof,
      })
    }
    for (let ridge = -2; ridge <= 2; ridge++) {
      into.box([0.025, 0.022, depth * 1.23], {
        at: [x + (ridge * width) / 5, height + 0.23 - Math.abs(ridge) * 0.066, z],
        rotation: [0, yaw, 0],
        colour: wall,
      })
    }
  }
}

export function distantDumpShacks() {
  const into = new BanquetDetailBuilder(THREE)
  shacks(into, randomSource(), 0.35)
  const settlement = into.finish('escape-hamlet')
  settlement.scale.set(1, 1, 0.88)
  settlement.position.set(0, 0, -46)
  return settlement
}

function horizon(scene: THREE.Scene) {
  const random = randomSource()
  const into = new BanquetDetailBuilder(THREE)
  into.box([220, 0.2, 195], { at: [0, -0.37, -58], colour: 0x676455 })
  mountains(into, random)
  for (let index = 0; index < 210; index++) {
    const x = (random() - 0.5) * 158
    const z = -38 - random() * 51
    const height = 0.8 + random() * 4.7
    into.add(
      new THREE.IcosahedronGeometry(1, 0).scale(2.8 + 5.3 * random(), height, 2.8 + 4.2 * random()),
      {
        at: [x, -0.35, z],
        rotation: [0, random() * 6.28, 0],
        colour: index % 3 === 0 ? 0x7d7462 : 0x706b5a,
      },
    )
  }
  for (let index = 0; index < 150; index++) {
    const x = (index % 2 ? -1 : 1) * (12 + random() * 44)
    const z = 21 - random() * 66
    const scale = 0.43 + random() * 3.2
    into.add(new THREE.IcosahedronGeometry(1, 0).scale(scale * 1.33, scale * 0.63, scale), {
      at: [x, -0.07, z],
      rotation: [0, random() * 6.28, 0],
      colour: index % 4 === 0 ? 0x827760 : 0x6e6a56,
    })
  }
  shacks(into, random)
  const landscape = into.finish('meteor-city-horizon')
  scene.add(landscape)
  return landscape
}

function smokeMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const random = randomSource()
  for (let i = 0; i < 29; i++) {
    const x = 33 + random() * 62
    const y = 33 + random() * 62
    const radius = 11 + random() * 20
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, 'rgba(255,255,255,0.28)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  return new THREE.CanvasTexture(canvas)
}

function chimneys(scene: THREE.Scene) {
  const map = smokeMap()
  return [
    { x: -9.0, y: 3.5, z: -13.1, size: 0.86 },
    { x: 1.3, y: 0.35, z: -20.6, size: 1.16 },
    { x: 12.0, y: 3.8, z: -24.8, size: 1.05 },
  ].map(({ x, y, z, size }, column) => ({
    x,
    y,
    z,
    size,
    column,
    particles: Array.from({ length: 19 }, () => {
      const particle = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map,
          color: 0x504d43,
          transparent: true,
          depthWrite: false,
        }),
      )
      scene.add(particle)
      return particle
    }),
  }))
}

function scrapReflections(scene: THREE.Scene) {
  const random = randomSource()
  const positions: number[] = []
  const phases: number[] = []
  for (let index = 0; index < 630; index++) {
    const x = (random() - 0.5) * 112
    const z = 21 - random() * 94
    positions.push(x, 0.16 + random() ** 3 * 3.3, z)
    phases.push(random())
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('phase', new THREE.Float32BufferAttribute(phases, 1))
  const material = new THREE.ShaderMaterial({
    uniforms: { seconds: { value: 0 }, visibility: { value: 1 } },
    vertexShader: `
      attribute float phase;
      varying float flash;
      uniform float seconds;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * view;
        float sweep = sin(phase * 41.0 + seconds * (1.2 + phase) + position.z * 0.055);
        flash = pow(max(0.0, sweep), 7.0) * (0.25 + phase * 0.75);
        gl_PointSize = clamp(200.0 / max(20.0, -view.z), 1.2, 4.0);
      }
    `,
    fragmentShader: `
      varying float flash;
      uniform float visibility;
      void main() {
        float core = 1.0 - smoothstep(0.04, 0.45, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(1.0, 0.86, 0.58, core * flash * visibility * 0.86);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const reflections = new THREE.Points(geometry, material)
  scene.add(reflections)
  return reflections
}

const descent = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-8.1, 25.6, 55),
  new THREE.Vector3(-4.3, 19.5, 43),
  new THREE.Vector3(1.8, 12.2, 28.5),
  new THREE.Vector3(4.5, 8.0, 15.6),
  new THREE.Vector3(0.4, 6.35, 8.1),
])
const lookout = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-2, 14.8, -23.8),
  new THREE.Vector3(-1, 3.6, -34.2),
  new THREE.Vector3(0.25, 2.9, -27.8),
  new THREE.Vector3(1.1, 3.1, -22),
  new THREE.Vector3(1.94, 4.4, -18.5),
])

export function establishDump(scene: THREE.Scene) {
  const landscape = horizon(scene)
  const smoke = chimneys(scene)
  const reflections = scrapReflections(scene)
  const insert = new THREE.Scene()
  insert.background = new THREE.Color(0xbab299)
  const prop = tape()
  const light = new THREE.DirectionalLight(0xffead0, 2.6)
  light.position.set(-1, 2, 3)
  insert.add(prop, light, new THREE.HemisphereLight(0xf6efdc, 0x777166, 2.15))
  return { landscape, smoke, reflections, insert, prop }
}

export function stageEstablishing(stage: ReturnType<typeof establishDump>, t: number) {
  stage.landscape.visible = t < tapeCut
  stage.reflections.visible = t < smokeCut
  stage.reflections.material.uniforms.seconds.value = t
  stage.reflections.material.uniforms.visibility.value = 1 - smoothstep(t, 3.2, smokeCut)
  for (const { x, y, z, size, column, particles } of stage.smoke) {
    for (const [index, puff] of particles.entries()) {
      const age = (index / particles.length + t * 0.165 + column * 0.17) % 1
      puff.visible = t < tapeCut
      puff.position.set(
        x + size * (age ** 1.42 * 5 + Math.sin(age * 19 - t * 0.61 + column) * age * 0.86),
        y + age * size * 9.3,
        z - age * size * 2.42,
      )
      const scale = size * (0.66 + age * 4.35)
      puff.scale.set(scale, scale * 1.13, 1)
      puff.material.opacity = 0.33 * smoothstep(age, 0, 0.12) * (1 - smoothstep(age, 0.47, 1))
      puff.material.rotation = index * 2.4 + t * 0.08
    }
  }
  const turn = smoothstep(t, tapeCut, childrenCut)
  stage.prop.rotation.set(-0.15 + 0.23 * turn, -0.23 + 0.18 * turn, 0.52 - 0.2 * turn)
  stage.prop.position.y = lerp(-0.023, 0.009, turn)
}

export function establishingCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < tapeCut) {
    const glide = THREE.MathUtils.clamp(t / tapeCut, 0, 1)
    descent.getPoint(glide, camera.position)
    camera.lookAt(lookout.getPoint(glide))
    return lerp(22, 29, smoothstep(t, 2.15, tapeCut))
  }
  const close = smoothstep(t, tapeCut, childrenCut)
  camera.position.set(lerp(0.034, -0.006, close), lerp(0.027, 0.012, close), lerp(0.46, 0.4, close))
  camera.lookAt(0, -0.005, 0)
  return 43
}
