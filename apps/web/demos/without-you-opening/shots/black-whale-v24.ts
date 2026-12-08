import * as THREE from 'three'
import { openSea, seaHeight } from '../../black-whale-voyage/water'
import { overcastNight } from '../adriftSky'
import { pilotSpray } from '../../black-whale-voyage/pilotSpray'
import { blackWhaleHull } from '../blackWhaleHull'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { escapePodAtSea } from '../launchBaySet'

type Kind = 'night-watch' | 'splash' | 'departure' | 'adrift' | 'aftermath'

function light(scene: THREE.Scene) {
  const rim = new THREE.DirectionalLight(0xbcd9ff, 2.45)
  rim.position.set(-48, 34, 39)
  const rimBehind = new THREE.DirectionalLight(0x8faeec, 1.65)
  rimBehind.position.set(31, 44, -30)
  scene.add(rim, rimBehind, new THREE.HemisphereLight(0xa6c3e3, 0x384759, 1.04))
}

function ocean() {
  const clock = { value: 0 }
  const sea = openSea(clock, {
    span: 790,
    waveScale: { value: 0.65 },
    wakeScale: { value: 0.62 },
    daylight: { value: 0 },
    palette: {
      horizon: { value: new THREE.Color(0x293d53) },
      air: { value: new THREE.Color(0x192a42) },
      water: { value: new THREE.Color(0x0b2437) },
      foam: { value: new THREE.Color(0x7394af) },
      tint: { value: 0.78 },
    },
  })
  return { sea, clock }
}

function launchHatch() {
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(2.42, 0.12, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0x687988, roughness: 0.46 }),
  )
  const well = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 44),
    new THREE.MeshBasicMaterial({ color: 0x101821, side: THREE.DoubleSide }),
  )
  const door = new THREE.Mesh(
    new THREE.CircleGeometry(2.34, 44),
    new THREE.MeshStandardMaterial({
      color: 0x253346,
      metalness: 0.24,
      roughness: 0.38,
      side: THREE.DoubleSide,
    }),
  )
  door.position.z = 0.045
  const root = new THREE.Group()
  root.add(well, rim, door)
  root.position.set(17, 7.3, 29.08)
  root.rotation.y = 0.23
  return { root, door }
}

function stage() {
  const scene = new THREE.Scene()
  const sky = new THREE.Mesh(new THREE.SphereGeometry(640, 42, 24), overcastNight())
  const { sea, clock } = ocean()
  const ship = blackWhaleHull()
  const pod = escapePodAtSea()
  const hatch = launchHatch()
  const spray = pilotSpray()
  const amber = new THREE.PointLight(0xffcb91, 23, 12, 1.5)
  amber.position.set(17, 7, 31)
  ship.add(hatch.root, amber)
  pod.scale.setScalar(0.88)
  pod.traverse((part) => {
    if (!(part instanceof THREE.Mesh) || !(part.material instanceof THREE.MeshStandardMaterial))
      return
    part.material = part.material.clone()
    part.material.color.multiply(new THREE.Color(0x9caec6))
  })
  scene.add(sea, sky, ship, pod, spray.mesh)
  light(scene)
  return { scene, sea, clock, ship, hatch, pod, sky, spray, amber }
}

type Stage = ReturnType<typeof stage>

function settlePod(t: number, s: Stage, { x, z }: { x: number; z: number }) {
  const swell = seaHeight(x, z, { phase: s.clock.value, wave: 0.65, wake: 0.62 })
  s.pod.position.set(x, -0.21 + swell, z)
  s.pod.rotation.set(0.095 * Math.sin(t * 2.3), -0.98, 0.11 * Math.sin(t * 2.9 + 0.5))
}

function watch(t: number, camera: THREE.PerspectiveCamera, s: Stage) {
  const drift = ease(0, 5.84, t)
  s.pod.visible = false
  frame(camera, {
    at: v(-79 + 10 * drift, 3.85 + 0.64 * drift, 43 + 4 * drift),
    look: v(-18 + 5.5 * drift, 11.4, 0),
    fov: 47,
  })
}

function launch(t: number, camera: THREE.PerspectiveCamera, s: Stage) {
  const travel = ease(0.2, 4.93, t)
  const fall = ease(0.61, 2.03, t)
  settlePod(t, s, { x: 17 + 3.3 * travel, z: 28.08 + 15.6 * travel })
  s.pod.position.y += (1 - fall) * 7.77
  s.pod.rotation.x += -0.23 * Math.sin(Math.PI * fall)
  s.hatch.door.position.x = -4.85 * ease(-0.45, 0.29, t)
  s.hatch.door.visible = t < 0.31
  s.amber.intensity = 36 * (1 - 0.5 * travel)
  s.spray.mesh.visible = true
  s.spray.splash(s.pod.position, t - 1.99)
  frame(camera, {
    at: v(7 - 5.7 * travel, 1.5 + 0.18 * Math.sin(2.2 * t), 43 + 6.8 * travel),
    look: v(15 + 3.4 * travel, 4.8 - 3.15 * fall, 30 + 11 * travel),
    fov: 57 - 5 * travel,
  })
}

function recede(t: number, camera: THREE.PerspectiveCamera, { s, kind }: { s: Stage; kind: Kind }) {
  const far = kind === 'aftermath'
  const alone = kind === 'adrift'
  const drift = ease(0, far ? 3.4 : 4.8, t)
  const start = far ? 77 : alone ? 66 : 53
  settlePod(t, s, { x: 20 + 0.36 * t, z: start + t * (alone ? 0.37 : 1.28) })
  s.ship.position.set(far ? -114 : -38, 0, far ? -243 : -91)
  s.sea.material.uniforms.wakeScale!.value = 0.0
  s.sea.material.uniforms.shipOffset!.value = s.ship.position.x
  s.ship.visible = !alone
  frame(camera, {
    at: v(
      far ? 8 - 7 * drift : 6 - 3.4 * drift,
      far ? 2.35 + 0.62 * drift : 2.1 + 0.48 * drift,
      start + (far ? 35 + 17 * drift : 25 + 6.5 * drift),
    ),
    look: v(far ? 12.6 : alone ? 17.5 : 12.3, far ? 3.15 : 2.24, start - 6 - 6 * drift),
    fov: far ? 45 + 4 * drift : 47 + 2.5 * drift,
  })
}

export function blackWhaleAtNight(kind: Kind, duration: number) {
  return {
    duration,
    build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
      const s = stage()
      camera.far = 850
      s.hatch.root.visible = s.amber.visible = kind === 'splash'
      return (t: number) => {
        s.clock.value = 6.4 + (kind === 'aftermath' ? 39 : 0) + 0.61 * t
        s.sky.material.uniforms.uTime!.value = t
        s.spray.mesh.visible = false
        if (kind === 'night-watch') watch(t, camera, s)
        else if (kind === 'splash') launch(t, camera, s)
        else recede(t, camera, { s, kind })
        s.sky.position.copy(camera.position)
        renderer.render(s.scene, camera)
      }
    },
  }
}
