import * as THREE from 'three'
import {
  cometExteriorCamera,
  playCometExterior,
  prepareCometExterior,
} from './openingCometExterior'

const { smoothstep, lerp } = THREE.MathUtils
export const recordingCut = 6
const lastTime = 20
const lastDistance = 0.29 * (lastTime - 17.45) ** 2
const lastZ = -10.64 - lastDistance
const lastX = -0.72 - 0.13 * lastDistance

function centre(z: number) {
  return 0.84 * Math.sin(0.12 * z) - 0.32 * Math.sin(0.25 * z)
}

function path(t: number) {
  const d = 1.479 * t + 0.257 * t * t
  const z = lastZ - d
  const x = centre(z) + (lastX - centre(lastZ)) * Math.exp(-t / 1.2)
  return { x, z, d }
}

function dustCloud(scene: THREE.Scene) {
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(26 * 3)
  const opacity = new Float32Array(26)
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('density', new THREE.BufferAttribute(opacity, 1))
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float density;
      varying float mist;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((120. + 250. * density) / -mv.z, 7., 45.);
        mist = density;
      }
    `,
    fragmentShader: `
      varying float mist;
      void main() {
        float edge = 1. - smoothstep(.02, .50, length(gl_PointCoord - .5));
        gl_FragColor = vec4(.58, .54, .45, edge * edge * mist * .22);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  const cloud = new THREE.Points(geometry, material)
  cloud.frustumCulled = false
  scene.add(cloud)
  return cloud
}

export function prepareRecordingDeparture() {
  const exterior = prepareCometExterior()
  return { exterior, dust: dustCloud(exterior.scene) }
}
type Departure = ReturnType<typeof prepareRecordingDeparture>

function rollDust(dust: Departure['dust'], t: number) {
  const position = dust.geometry.getAttribute('position') as THREE.BufferAttribute
  const density = dust.geometry.getAttribute('density') as THREE.BufferAttribute
  for (let i = 0; i < position.count; i++) {
    const age = (i / (position.count - 1)) * 1.24
    const birth = Math.max(0, t - age)
    const stamp = path(birth)
    const side = i % 2 ? 1 : -1
    position.setXYZ(
      i,
      stamp.x + side * (0.81 + 0.31 * age) + 0.21 * Math.sin(i * 6.1) * age,
      0.075 + 0.24 * age + 0.048 * Math.sin(i * 2.65),
      stamp.z + 1.44 + 0.9 * age,
    )
    density.setX(i, (1 - smoothstep(age, 0.21, 1.24)) * smoothstep(t - age, 0.08, 0.73))
  }
  position.needsUpdate = true
  density.needsUpdate = true
}

export function playRecordingDeparture(stage: Departure, t: number) {
  const { exterior } = stage
  playCometExterior(exterior, lastTime + t)
  const at = path(t)
  const next = path(t + 0.04)
  exterior.van.root.position.set(at.x, 0.005, at.z)
  const yaw = Math.atan2(at.x - next.x, at.z - next.z)
  exterior.van.root.rotation.y = lerp(0.147, yaw, smoothstep(t, 0.08, 0.64))
  exterior.van.wheels.forEach((wheel) => {
    wheel.rotation.x = -(lastDistance + at.d) / 0.347
  })
  const drift = smoothstep(t, 0.21, recordingCut)
  exterior.paper.position.set(
    1.51 + 1.73 * drift,
    0.23 + 0.2 * Math.sin(t * 3.9) * (1 - 0.22 * drift),
    -11.3 - 2.11 * drift,
  )
  rollDust(stage.dust, t)
}

export function recordingDepartureCamera(
  camera: THREE.PerspectiveCamera,
  stage: Departure,
  t: number,
) {
  if (t <= 0.24) return cometExteriorCamera(camera, 20)
  const hold = smoothstep(t, 0.24, recordingCut)
  const at = stage.exterior.van.root.position
  camera.position.set(1.54 + 0.46 * hold, 2.81 + 0.99 * hold, -2.69 - 0.47 * hold)
  camera.lookAt(
    lerp(at.x - 0.44, -0.76, hold),
    lerp(0.93, 1.91, hold),
    lerp(at.z - 0.53, -32.4, hold),
  )
  return lerp(34, 32, hold)
}
