import * as THREE from 'three'
import { JUSTICE_HALL } from '../../../src/lib/tour/justiceBureauView'
import { ease, face, performer } from '../cast'
import { justiceStage, shadowSpirits } from '../justiceEnding'
import { justiceMelody, justiceShoulders } from '../room1010Set'
import { arc, walk } from '../passage'
import { reset } from '../reunionActing'
import { touch } from '../wormMotion'
import { frame, head, v } from './secondWaveFinaleShared'

export const duration = 7
export const extendedDuration = 12
const dark = 0x18212a

function stage() {
  const hall = justiceStage(JUSTICE_HALL, 0, -2.125)
  const melody = performer({ id: 'melody', position: [-1.7, 0, -0.35], heading: Math.PI / 2 })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [1.6, 0, 0.34],
    heading: -Math.PI / 2,
    royalCostume: 'twins-banquet',
  })
  const kacho = performer({
    id: 'prince-kacho',
    position: [2.46, 0, 0.44],
    heading: -Math.PI / 2,
    royalCostume: 'twins-banquet',
  })
  const guard = performer({
    id: 'hunter-association-security',
    position: [-1.14, 0, -0.72],
    heading: Math.PI / 2,
  })
  justiceMelody(melody)
  justiceShoulders(fugetsu)
  justiceShoulders(kacho)
  const cold = new THREE.PointLight(0xc9dff9, 15.8, 9, 1.46)
  cold.position.set(0.84, 2.26, -0.41)
  const light = new THREE.PointLight(0xffe0b7, 9.3, 4.1, 1.39)
  light.position.set(-0.7, 2.23, 0.43)
  hall.scene.background = new THREE.Color(dark)
  hall.scene.add(melody.root, fugetsu.root, kacho.root, guard.root, cold, light)
  return { ...hall, melody, fugetsu, kacho, guard }
}

function blocking(t: number, cast: ReturnType<typeof stage>) {
  const travel = 0.53 * Math.min(t, 6.82) + 0.17 * Math.max(0, t - 6.82)
  for (const [i, actor] of [cast.melody, cast.fugetsu, cast.kacho, cast.guard].entries())
    reset(actor, 39 + t + i * 0.55)
  cast.guard.root.position.set(-1.93 + 0.77 * t, 0, -0.73)
  cast.melody.root.position.set(-3.13 + travel, 0, -0.36)
  cast.fugetsu.root.position.set(2.99 - 0.56 * t, 0, 0.37)
  cast.kacho.root.position.set(4.0 - 0.56 * t, 0, 0.46)
  walk(cast.guard, 0.77 * t, 0.85)
  walk(cast.melody, travel, 0.9 - 0.57 * ease(6.12, 7.17, t))
  walk(cast.fugetsu, 0.56 * t, 0.77)
  walk(cast.kacho, 0.56 * t + 0.24, 0.8)
  const notices = arc(t, [3.63, 4.25, 7.48, 9.45])
  const sleeve = arc(t, [4.79, 5.7, 7.32, 8.73])
  const recognizes = arc(t, [6.35, 7.64, 9.77, 11.06])
  cast.melody.head.rotation.y -= 0.64 * notices
  cast.melody.head.rotation.x += 0.042 + 0.1 * notices - 0.08 * recognizes
  cast.melody.head.rotation.z -= 0.058 * recognizes
  cast.melody.rig.figure.rotation.x -= 0.051 * recognizes
  cast.fugetsu.head.rotation.x += 0.16 + 0.15 * sleeve
  cast.fugetsu.rig.figure.rotation.x += 0.082
  cast.fugetsu.rig.arms[1].rotation.x -= 0.26 * sleeve
  touch(cast.fugetsu, 0, {
    point: cast.fugetsu.root.localToWorld(v(0.24, 0.91 + 0.074 * sleeve, 0.21)),
    amount: sleeve * 0.95,
    fingers: v(-0.9, 0.08, 0.24),
    palm: v(-0.24, 0.38, 0.9),
    pole: cast.fugetsu.root.localToWorld(v(-0.42, 0.85, 0.06)),
    pose: 'book',
  })
  face(cast.fugetsu, { t: t + 25, details: { eye: 0.55, brow: 0.45, mouthPress: 0.19 } })
  face(cast.kacho, { t: t + 23, details: { eye: 0.82, brow: 0.36, mouthPress: 0.14 } })
  const fault = ease(5.44, 7.68, t)
  face(cast.melody, {
    t: t + 5,
    look: -0.78 * notices,
    details: {
      brow: 0.25 + 0.25 * notices + 0.18 * fault,
      frown: 0.16 + 0.2 * fault,
      mouthPress: 0.16 + 0.15 * fault,
      eye: 0.87 - 0.13 * notices + 0.22 * recognizes,
      gazeY: -0.006 * notices + 0.01 * recognizes,
    },
  })
}

function fineDust() {
  const coords = new Float32Array(174)
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(coords, 3)
  geometry.setAttribute('position', position)
  const ink = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { opacity: { value: 0 } },
    vertexShader:
      'void main() { gl_PointSize = 4.3; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:
      'uniform float opacity; void main() { float a = 1.0 - smoothstep(.04, .49, length(gl_PointCoord-.5)); gl_FragColor = vec4(.92, .78, .53, a * opacity); }',
  })
  const dust = new THREE.Points(geometry, ink)
  dust.frustumCulled = false
  return {
    dust,
    morph(t: number) {
      const blown = ease(0.52, 2.62, t)
      ink.uniforms.opacity!.value = 0.66 * arc(t, [0.21, 0.88, 1.58, 3.38])
      for (let i = 0; i < position.count; i++) {
        const phase = i * 2.39996
        const cloud = ((i * 47) % 53) / 53
        position.setXYZ(
          i,
          -0.79 + 0.83 * cloud + 0.76 * blown + 0.34 * Math.sin(phase + t * 0.6),
          0.93 + cloud * 0.83 + 0.09 * Math.sin(phase * 1.5 + t) - 0.22 * blown,
          -0.51 + 0.34 * Math.cos(phase) + 0.27 * blown,
        )
      }
      position.needsUpdate = true
    },
  }
}

function refract() {
  const shape = new THREE.TorusGeometry(0.222, 0.0038, 5, 44, Math.PI * 1.04)
  const glass = new THREE.MeshBasicMaterial({
    color: 0xaad7fa,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    depthTest: false,
  })
  const loop = new THREE.Mesh(shape, glass)
  return { loop, glass }
}

function haunt(
  t: number,
  actor: ReturnType<typeof stage>['fugetsu'],
  {
    camera,
    spirits,
  }: { camera: THREE.PerspectiveCamera; spirits: ReturnType<typeof shadowSpirits> },
) {
  const notices = arc(t, [5.51, 6.22, 7.15, 7.82])
  spirits.group.visible = notices > 0.001
  spirits.group.position.copy(actor.root.position)
  spirits.haze.opacity = 0.79 * notices
  spirits.eyes.opacity = 0.71 * notices
  for (const [i, spirit] of spirits.shapes.entries()) {
    const lane = i % 2 === 0 ? 1 : -1
    const distance = 0.3 + 0.046 * (i % 3)
    spirit.position.set(
      0.18 * Math.sin(t * 1.9 + i * 1.38) + lane * distance,
      0.62 + 0.13 * i + 0.048 * Math.sin(t * 2.3 + i),
      0.24 + 0.06 * (i % 4) + 0.035 * Math.cos(t * 1.7 + i),
    )
    spirit.scale.setScalar(0.8 + 0.085 * (i % 4))
    spirit.lookAt(camera.position)
  }
}

export function buildExtended(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const corridor = stage()
  const camera = source.clone()
  const dust = fineDust()
  const aura = refract()
  const spirits = shadowSpirits()
  corridor.scene.add(dust.dust, aura.loop, spirits.group)
  return (t: number) => {
    blocking(t, corridor)
    dust.morph(t - 3.22)
    const fugetsu = head(corridor.fugetsu)
    const melody = head(corridor.melody)
    if (t < 3.6) {
      frame(camera, {
        at: corridor.melody.root.position.clone().add(v(-1.59, 1.52, -0.38)),
        aim: fugetsu
          .clone()
          .lerp(melody, 0.27)
          .add(v(0, -0.2, 0)),
        fov: 47,
      })
    } else if (t < 5.18) {
      frame(camera, {
        at: melody.clone().add(v(0.79, 0.002, 0.5)),
        aim: melody.clone().add(v(0, -0.04, 0)),
        fov: 39,
      })
    } else if (t < 7.27) {
      const coast = ease(5.18, 7.27, t)
      frame(camera, {
        at: fugetsu.clone().add(v(-1.08 + 0.15 * coast, 0.16, -0.71)),
        aim: fugetsu.clone().add(v(0.045, -0.245, 0)),
        fov: 49,
      })
    } else {
      const holds = ease(7.27, 8.22, t)
      frame(camera, {
        at: melody.clone().add(v(0.91, 0.02 - 0.06 * holds, 0.66 - 0.08 * holds)),
        aim: melody.clone().add(v(0, -0.058, 0)),
        fov: 39 - 2.5 * holds,
      })
    }
    aura.loop.position
      .copy(corridor.fugetsu.root.localToWorld(v(0.025, 1.34, 0.013)))
      .addScaledVector(camera.getWorldDirection(v()), -0.3)
    aura.loop.quaternion.copy(camera.quaternion)
    aura.loop.rotateZ(1.27)
    aura.loop.scale.set(1.34, 0.63, 1)
    aura.glass.opacity = 0.66 * arc(t, [5.17, 5.53, 5.91, 6.64])
    haunt(t, corridor.fugetsu, { camera, spirits })
    renderer.render(corridor.scene, camera)
  }
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const draw = buildExtended(renderer, source)
  return (t: number) => draw(t + extendedDuration - duration)
}
