import * as T from 'three'
import { buildEmittedFist } from '@black-whale/scene-kit/tour/emittedFistModel'
import { surfaces } from '../../fighting-tserriednich-hisoka/stage'
import type { Point } from '../../../src/lib/scenery/princes/shots'
import { box, flat, interior, vec } from '../stage'
import { ease, framed, light, metal, mix, ring } from './sets'

function emission(scene: T.Scene, points: Point[]) {
  const path = new T.CatmullRomCurve3(points.map(vec))
  const segments = 96
  const geometry = new T.TubeGeometry(path, segments, 0.026, 6)
  const trail = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ color: 0x83dcff, toneMapped: false }),
  )
  const glow = light(scene, points[0], 0x5bc6ff)
  scene.add(trail)
  return (progress: number, strength = 1) => {
    trail.visible = strength > 0.03
    const head = Math.floor(segments * progress)
    const tail = Math.max(0, head - 23)
    geometry.setDrawRange(tail * 36, (head - tail) * 36)
    glow.position.copy(path.getPoint(progress))
    glow.position.y += 0.14
    glow.intensity = 16 * strength
  }
}

export function leorioCourse() {
  const scene = interior({
    space: 'tier-4-general-area-east-corridor',
    origin: [0, 0, 28],
    color: 0xa2b9c9,
    darkness: 0.69,
  })
  const conduit = metal(0x7d8c95, 0.32)
  const copper = flat(0xc28852)
  for (const x of [-1.04, 1.04]) {
    const pipe = box([0.053, 0.057, 37.5], [x, 2.53, -11.9], 0x7d8c95)
    pipe.material = conduit
    scene.add(pipe)
    for (const z of [-25.5, -21.2, -16.9, -12.6, -8.3, -4, 0.3, 4.6]) {
      const rail = box([0.058, 0.044, 1.71], [x, 1.05, z], 0x8e969c)
      rail.material = conduit
      const hazard = new T.Mesh(new T.BoxGeometry(0.018, 0.25, 0.17), copper)
      hazard.position.set(x - Math.sign(x) * 0.027, 1.34, z)
      scene.add(rail, hazard)
    }
  }
  const fixtures = [-25, -18, -11, -4, 3].map((z, index) => {
    const warm = index % 2 === 0
    const casing = box([1.54, 0.061, 0.12], [0, 2.72, z], 0x687781)
    const strip = new T.Mesh(new T.BoxGeometry(1.42, 0.016, 0.07), flat(warm ? 0xf3c894 : 0xc3e6ee))
    strip.position.set(0, 2.681, z)
    scene.add(casing, strip)
    const lamp = light(scene, [warm ? -0.5 : 0.5, 2.32, z], warm ? 0xf5a570 : 0x91bfd2)
    return { lamp, z, intensity: warm ? 7 : 4.5 }
  })
  const course: Point[] = [
    [0.2, 0.09, 6],
    [-0.39, 0.18, 0],
    [0.23, 0.23, -7],
    [-0.2, 0.15, -16],
    [0, 0.23, -26],
  ]
  const route = emission(scene, course)
  const path = new T.CatmullRomCurve3(course.map(vec))
  const fist = buildEmittedFist(T, new T.MeshBasicMaterial({ color: 0x86d8ff, toneMapped: false }))
  fist.scale.setScalar(0.19)
  scene.add(fist)
  const axis = new T.Vector3(0, 1, 0)
  return framed(
    scene,
    {
      marks: [
        [0.38, 0.79, 6.8],
        [0.14, 0.96, 2.6],
        [-0.26, 1.19, -6.4],
        [0, 1.08, -22.4],
      ],
      aims: [
        [0.1, 0.39, -4],
        [0, 0.78, -8],
        [0.11, 0.96, -15],
        [0, 1.2, -27.8],
      ],
      lens: 50,
    },
    (t) => {
      const travel = mix(0.092, 1, T.MathUtils.clamp(t / (27 / 24), 0, 1) ** 1.23)
      route(travel)
      path.getPoint(travel, fist.position)
      for (const { lamp, z, intensity } of fixtures) {
        const distance = (fist.position.z - z) / 2.45
        lamp.intensity = intensity + 8.5 * Math.exp(-distance * distance)
      }
      fist.quaternion.setFromUnitVectors(axis, path.getTangent(travel))
      fist.visible = travel < 0.985
    },
  )
}

function oceanInPorthole(scene: T.Scene, at: Point) {
  const view = new T.Mesh(
    new T.CircleGeometry(0.65, 64),
    new T.ShaderMaterial({
      vertexShader: `
        varying vec2 field;
        void main() {
          field=uv;
          gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 field;
        void main() {
          float horizon=.47;
          vec3 sky=mix(vec3(.82,.48,.40),vec3(.20,.17,.31),smoothstep(horizon,1.,field.y));
          vec3 sea=mix(vec3(.105,.16,.23),vec3(.27,.29,.35),smoothstep(0.,horizon,field.y));
          float ripples=sin(field.y*465.+sin(field.x*63.)*1.15)*.013;
          float cloud=max(0.,sin(field.x*28.+sin(field.y*32.)*.8)*sin(field.y*42.-field.x*7.));
          sky+=.042*cloud*smoothstep(horizon,.59,field.y);
          float sun=1.-smoothstep(.059,.065,length(field-vec2(.34,.52)));
          vec3 dusk=mix(sea+ripples,sky,smoothstep(horizon-.003,horizon+.003,field.y));
          gl_FragColor=vec4(mix(dusk,vec3(1.,.73,.46),sun),1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  view.position.set(...at)
  scene.add(view)
}

export function leorioPorthole() {
  const scene = interior({ color: 0xb7bed1, darkness: 0.69 })
  const deck = surfaces('tier-3-observation-deck', [-151, 0, 0])
  deck.rotation.y = -Math.PI / 2
  scene.add(deck)
  const wall = metal(0x475261, 0.38)
  const cladding = box([13.4, 4.7, 0.21], [0, 2.3, -5.4], 0x475261)
  cladding.material = wall
  scene.add(
    cladding,
    ring(0.67, [0, 1.7, -5.265], { thickness: 0.068, color: 0x9d8b72 }),
    ring(0.75, [0, 1.7, -5.261], { thickness: 0.018, color: 0x596e7b }),
    box([5.8, 0.1, 0.028], [0, 0.43, -5.275], 0x6d7784),
  )
  oceanInPorthole(scene, [0, 1.7, -5.254])
  light(scene, [0.1, 2.6, -4.15], 0xdfb798)
  const route = emission(scene, [
    [0, 0.035, -1.6],
    [0.44, 0.028, -3.2],
    [0.92, 0.032, -5.13],
    [0.96, 0.45, -5.27],
    [0.96, 1.62, -5.27],
  ])
  const fistMaterial = new T.MeshBasicMaterial({
    color: 0x71c8ff,
    toneMapped: false,
    transparent: true,
    depthWrite: false,
  })
  const fist = buildEmittedFist(T, fistMaterial)
  const exitDirection = new T.Vector3(-0.65, 0.26, 0.78).normalize()
  fist.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), exitDirection)
  fist.scale.setScalar(0.26)
  scene.add(fist)
  return framed(
    scene,
    {
      marks: [
        [0.08, 1.04, -0.5],
        [0.15, 1.56, -3.1],
        [0, 1.664, -4.88],
      ],
      aims: [
        [0.24, 1.03, -5.26],
        [0.08, 1.68, -5.26],
        [0, 1.664, -5.26],
      ],
      lens: 48,
    },
    (t) => {
      route(ease(t, 0, 0.53), 1 - ease(t, 0.39, 0.62))
      const emergence = ease(t, 0.42, 0.68)
      const dissolve = ease(t, 0.75, 1.03)
      fist.visible = emergence > 0 && dissolve < 1
      fist.position.set(0.96, 1.62, -5.53 + 0.46 * emergence)
      fistMaterial.opacity = 0.88 * emergence * (1 - dissolve)
    },
  )
}
