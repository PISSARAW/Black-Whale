import * as THREE from 'three'
import { buildDump } from '../../../src/lib/scenery/meteor-city/dump'

type Point = readonly [number, number, number]

export function box(size: Point, at: Point, colour: number) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color: colour, roughness: 0.88 }),
  )
  mesh.position.set(...at)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export function monitor(at: Point, yaw: number, colour: number) {
  const monitor = new THREE.Group()
  monitor.position.set(...at)
  monitor.rotation.set(0.1, yaw, -0.07)
  monitor.add(
    box([0.6, 0.43, 0.49], [0, 0, -0.04], colour),
    box([0.53, 0.356, 0.035], [0, 0.021, 0.215], 0x393e3b),
    box([0.405, 0.275, 0.023], [-0.037, 0.035, 0.239], 0x222b29),
    box([0.383, 0.25, 0.007], [-0.044, 0.038, 0.253], 0x445652),
    box([0.016, 0.18, 0.012], [0.191, 0.055, 0.241], 0x7d8074),
  )
  return monitor
}

function tray() {
  const rack = new THREE.Group()
  rack.position.set(-0.88, 0.06, 0.14)
  rack.rotation.y = -0.21
  rack.add(box([0.56, 0.07, 0.32], [0, 0.02, 0], 0x4d4d40))
  for (const x of [-0.275, 0.275]) rack.add(box([0.041, 0.24, 0.32], [x, 0.16, 0], 0x6a5949))
  rack.add(box([0.52, 0.21, 0.044], [0, 0.14, -0.154], 0x605245))
  return rack
}

export function tape() {
  const group = new THREE.Group()
  group.name = 'cassette-trouvee'
  group.add(
    box([0.188, 0.105, 0.026], [0, 0, 0], 0x292d2b),
    box([0.122, 0.027, 0.002], [0, -0.028, 0.014], 0xb9a687),
    box([0.105, 0.024, 0.002], [0, 0.019, 0.014], 0x42504a),
  )
  for (const x of [-0.038, 0.038]) {
    const reel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.002, 18),
      new THREE.MeshLambertMaterial({ color: 0xa0a797 }),
    )
    reel.rotation.x = Math.PI / 2
    reel.position.set(x, 0.02, 0.016)
    group.add(reel)
  }
  return group
}

export function overcast() {
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(130, 32, 18),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        horizon: { value: new THREE.Color(0xd7d1b9) },
        zenith: { value: new THREE.Color(0x99a6a6) },
      },
      vertexShader: `
        varying vec3 skyDirection;
        void main() {
          skyDirection = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 horizon;
        uniform vec3 zenith;
        varying vec3 skyDirection;
        void main() {
          float layer = smoothstep(0.0, 0.65, skyDirection.y);
          float drift = sin(skyDirection.x * 17.0 + skyDirection.z * 11.0) * 0.027;
          gl_FragColor = vec4(mix(horizon, zenith, clamp(layer + drift, 0.0, 1.0)), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -1
  return sky
}

export function makeDumpSet(ridgePath = false) {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0xc9c5b0, 0.028)
  scene.add(overcast())
  const dump = buildDump(ridgePath)
  dump.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    part.receiveShadow = true
    part.castShadow = true
  })
  scene.add(
    dump,
    tray(),
    monitor([-1.61, 0.34, 1.13], 0.41, 0x625f52),
    monitor([-2.03, 0.2, 0.67], -0.59, 0x52615b),
    monitor([1.51, 0.22, -0.34], 0.27, 0x756454),
    box([1.17, 0.044, 0.22], [-1.6, 0.26, 0.55], 0x69634d),
    new THREE.HemisphereLight(0xe5e7db, 0x65594b, 1.72),
  )
  const foil = box([0.45, 0.019, 0.31], [-1.28, 0.48, 0.7], 0x82897f)
  foil.rotation.set(-0.14, -0.46, 0.12)
  const key = new THREE.DirectionalLight(0xffe6bc, 1.42)
  key.position.set(-7, 11, 6)
  key.target.position.set(0, 0, 0)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 31 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.035
  const rim = new THREE.DirectionalLight(0xd9e4ed, 0.48)
  rim.position.set(2, 3, -6)
  scene.add(key, key.target, rim, foil)
  return { scene, foil }
}
