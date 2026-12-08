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
  const melody = performer({ id: 'melody', position: [-1.7, 0, -.35], heading: Math.PI / 2 })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [1.6, 0, .34], heading: -Math.PI / 2, royalCostume: 'twins-banquet' })
  const kacho = performer({ id: 'prince-kacho', position: [2.46, 0, .44], heading: -Math.PI / 2, royalCostume: 'twins-banquet' })
  const guard = performer({ id: 'hunter-association-security', position: [-1.14, 0, -.72], heading: Math.PI / 2 })
  justiceMelody(melody)
  justiceShoulders(fugetsu)
  justiceShoulders(kacho)
  const cold = new THREE.PointLight(0xc9dff9, 15.8, 9, 1.46)
  cold.position.set(.84, 2.26, -.41)
  const light = new THREE.PointLight(0xffe0b7, 9.3, 4.1, 1.39)
  light.position.set(-.7, 2.23, .43)
  hall.scene.background = new THREE.Color(dark)
  hall.scene.add(melody.root, fugetsu.root, kacho.root, guard.root, cold, light)
  return { ...hall, melody, fugetsu, kacho, guard }
}

function blocking(t: number, cast: ReturnType<typeof stage>) {
  const travel = .53 * Math.min(t, 6.82) + .17 * Math.max(0, t - 6.82)
  for (const [i, actor] of [cast.melody, cast.fugetsu, cast.kacho, cast.guard].entries()) reset(actor, 39 + t + i * .55)
  cast.guard.root.position.set(-1.93 + .77 * t, 0, -.73)
  cast.melody.root.position.set(-3.13 + travel, 0, -.36)
  cast.fugetsu.root.position.set(2.99 - .56 * t, 0, .37)
  cast.kacho.root.position.set(4.00 - .56 * t, 0, .46)
  walk(cast.guard, .77 * t, .85)
  walk(cast.melody, travel, .90 - .57 * ease(6.12, 7.17, t))
  walk(cast.fugetsu, .56 * t, .77)
  walk(cast.kacho, .56 * t + .24, .80)
  const notices = arc(t, [3.63, 4.25, 7.48, 9.45])
  const sleeve = arc(t, [4.79, 5.70, 7.32, 8.73])
  const recognizes = arc(t, [6.35, 7.64, 9.77, 11.06])
  cast.melody.head.rotation.y -= .64 * notices
  cast.melody.head.rotation.x += .042 + .10 * notices - .08 * recognizes
  cast.melody.head.rotation.z -= .058 * recognizes
  cast.melody.rig.figure.rotation.x -= .051 * recognizes
  cast.fugetsu.head.rotation.x += .16 + .15 * sleeve
  cast.fugetsu.rig.figure.rotation.x += .082
  cast.fugetsu.rig.arms[1].rotation.x -= .26 * sleeve
  touch(cast.fugetsu, 0, {
    point: cast.fugetsu.root.localToWorld(v(.24, .91 + .074 * sleeve, .21)), amount: sleeve * .95,
    fingers: v(-.9, .08, .24), palm: v(-.24, .38, .9),
    pole: cast.fugetsu.root.localToWorld(v(-.42, .85, .06)), pose: 'book',
  })
  face(cast.fugetsu, { t: t + 25, details: { eye: .55, brow: .45, mouthPress: .19 } })
  face(cast.kacho, { t: t + 23, details: { eye: .82, brow: .36, mouthPress: .14 } })
  const fault = ease(5.44, 7.68, t)
  face(cast.melody, { t: t + 5, look: -.78 * notices,
    details: { brow: .25 + .25 * notices + .18 * fault, frown: .16 + .20 * fault,
      mouthPress: .16 + .15 * fault, eye: .87 - .13 * notices + .22 * recognizes, gazeY: -.006 * notices + .010 * recognizes } })
}

function fineDust() {
  const coords = new Float32Array(174)
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(coords, 3)
  geometry.setAttribute('position', position)
  const ink = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { opacity: { value: 0 } },
    vertexShader: 'void main() { gl_PointSize = 4.3; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float opacity; void main() { float a = 1.0 - smoothstep(.04, .49, length(gl_PointCoord-.5)); gl_FragColor = vec4(.92, .78, .53, a * opacity); }',
  })
  const dust = new THREE.Points(geometry, ink)
  dust.frustumCulled = false
  return { dust, morph(t: number) {
    const blown = ease(.52, 2.62, t)
    ink.uniforms.opacity!.value = .66 * arc(t, [.21, .88, 1.58, 3.38])
    for (let i = 0; i < position.count; i++) {
      const phase = i * 2.39996
      const cloud = ((i * 47) % 53) / 53
      position.setXYZ(i, -.79 + .83 * cloud + .76 * blown + .34 * Math.sin(phase + t * .6),
        .93 + cloud * .83 + .09 * Math.sin(phase * 1.5 + t) - .22 * blown, -.51 + .34 * Math.cos(phase) + .27 * blown)
    }
    position.needsUpdate = true
  } }
}

function refract() {
  const shape = new THREE.TorusGeometry(.222, .0038, 5, 44, Math.PI * 1.04)
  const glass = new THREE.MeshBasicMaterial({ color: 0xaad7fa, transparent: true,
    opacity: 0, depthWrite: false, depthTest: false })
  const loop = new THREE.Mesh(shape, glass)
  return { loop, glass }
}

function haunt(t: number, actor: ReturnType<typeof stage>['fugetsu'], camera: THREE.PerspectiveCamera,
  spirits: ReturnType<typeof shadowSpirits>) {
  const notices = arc(t, [5.51, 6.22, 7.15, 7.82])
  spirits.group.visible = notices > .001
  spirits.group.position.copy(actor.root.position)
  spirits.haze.opacity = .79 * notices
  spirits.eyes.opacity = .71 * notices
  for (const [i, spirit] of spirits.shapes.entries()) {
    const lane = i % 2 === 0 ? 1 : -1
    const distance = .30 + .046 * (i % 3)
    spirit.position.set(.18 * Math.sin(t * 1.9 + i * 1.38) + lane * distance,
      .62 + .13 * i + .048 * Math.sin(t * 2.3 + i),
      .24 + .06 * (i % 4) + .035 * Math.cos(t * 1.7 + i))
    spirit.scale.setScalar(.80 + .085 * (i % 4))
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
      frame(camera, { at: corridor.melody.root.position.clone().add(v(-1.59, 1.52, -.38)),
        aim: fugetsu.clone().lerp(melody, .27).add(v(0, -.20, 0)), fov: 47 })
    } else if (t < 5.18) {
      frame(camera, { at: melody.clone().add(v(.79, .002, .50)), aim: melody.clone().add(v(0, -.04, 0)), fov: 39 })
    } else if (t < 7.27) {
      const coast = ease(5.18, 7.27, t)
      frame(camera, { at: fugetsu.clone().add(v(-1.08 + .15 * coast, .16, -.71)),
        aim: fugetsu.clone().add(v(.045, -.245, 0)), fov: 49 })
    } else {
      const holds = ease(7.27, 8.22, t)
      frame(camera, { at: melody.clone().add(v(.91, .020 - .06 * holds, .66 - .08 * holds)),
        aim: melody.clone().add(v(0, -.058, 0)), fov: 39 - 2.5 * holds })
    }
    aura.loop.position.copy(corridor.fugetsu.root.localToWorld(v(.025, 1.34, .013)))
      .addScaledVector(camera.getWorldDirection(v()), -.30)
    aura.loop.quaternion.copy(camera.quaternion)
    aura.loop.rotateZ(1.27)
    aura.loop.scale.set(1.34, .63, 1)
    aura.glass.opacity = .66 * arc(t, [5.17, 5.53, 5.91, 6.64])
    haunt(t, corridor.fugetsu, camera, spirits)
    renderer.render(corridor.scene, camera)
  }
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const draw = buildExtended(renderer, source)
  return (t: number) => draw(t + extendedDuration - duration)
}
