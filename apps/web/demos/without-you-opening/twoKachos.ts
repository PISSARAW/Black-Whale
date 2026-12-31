import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, type Performer } from './cast'
import { cabinAdrift, cabinAfterEscape } from './driftingPod'
import { bedsideEpilogue, epilogueRoom, sheetMotion } from './epilogueRoom'
import { v } from './escapeCamera'
import { touch } from './wormMotion'
import { cloth, fade, join } from './twoKachosScore.json'

const blend = THREE.MathUtils.lerp
const roomJoint = v(-6.77, 0.837, 8.76)
const steelJoint = v(-0.3, 0.052, -1.43)
const steelWrist = v(-0.182, 0.11, -1.31)
const roomRake = v(0, 0.018, 1).normalize()
const steelRake = v(0, 0, -1)
const upright = v(0, 1, 0)
const frost = new THREE.Color(0xb6c8ef)

type Room = ReturnType<typeof epilogueRoom>
type Capsule = ReturnType<typeof cabinAdrift>
type CanvasSize = { width: number; height: number }

function hem(room: Room) {
  const fabric = new THREE.PlaneGeometry(0.012, 1.52, 1, 45).rotateX(-Math.PI / 2)
  const thread = new THREE.Mesh(
    fabric,
    new THREE.MeshLambertMaterial({
      color: 0x9d795e,
      side: THREE.DoubleSide,
    }),
  )
  thread.position.set(roomJoint.x, 0.815, 8.26)
  room.scene.add(thread)
  return thread
}

function updateHem(thread: ReturnType<typeof hem>, bedsideTime: number) {
  const points = thread.geometry.attributes.position!
  const motion = sheetMotion(bedsideTime)
  for (let i = 0; i < points.count; i++) {
    const along = points.getZ(i)
    points.setY(i, 0.004 + 0.003 * Math.sin(9 * along) + 0.12 * motion)
  }
  points.needsUpdate = true
  thread.geometry.computeVertexNormals()
}

function weave(room: Room) {
  const size = 64
  const pixels = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const x = i % size
    const y = Math.floor(i / size)
    const thread = x % 4 === 0 ? 9 : 0
    const fibre = y % 5 === 0 ? 8 : 0
    const grey = 239 - thread - fibre + ((i * 29 + y * 11) % 9)
    pixels.set([grey, grey, grey, 255], i * 4)
  }
  const map = new THREE.DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(10, 8)
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  room.cover.material.map = map
}

function weld(capsule: Capsule) {
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.014, 1.49),
    new THREE.MeshStandardMaterial({
      color: 0x29343f,
      roughness: 0.65,
      metalness: 0.28,
    }),
  )
  strip.rotation.x = -Math.PI / 2
  strip.position.copy(steelJoint)
  capsule.cabin.scene.add(strip)
}

function ripples(capsule: Capsule) {
  const size = 64
  const data = new Uint8Array(size * size * 4)
  const pattern = new THREE.DataTexture(data, size, size)
  pattern.minFilter = pattern.magFilter = THREE.LinearFilter
  capsule.reflected.map = pattern
  return (t: number) => {
    for (let i = 0; i < size * size; i++) {
      const x = (i % size) / size
      const y = Math.floor(i / size) / size
      const wave = Math.sin(x * 15 + y * 3.7 + 1.4 * Math.sin(y * 8 + t * 1.2) + t * 1.6)
      const beam = Math.round(110 + 145 * (0.5 + 0.5 * wave) ** 4)
      data.set([beam, beam, beam, 255], i * 4)
    }
    pattern.needsUpdate = true
  }
}

function smoothSheet(actor: Performer, t: number, thread: ReturnType<typeof hem>) {
  const reaches = ease(cloth[0], cloth[0] + 0.66, t)
  const settles = ease(cloth[0] + 0.54, cloth[1], t)
  const x = blend(-6.57, -6.685, settles)
  const z = blend(8.82, 8.71, settles)
  const y = thread.position.y + 0.005
  const lift = 0.032 * Math.sin(Math.PI * settles)
  touch(actor, 1, {
    point: v(x, y + 0.108 + lift, z),
    amount: 0.99 * reaches,
    fingers: v(-0.55, -0.16, -0.83),
    palm: v(-0.16, -0.98, -0.1),
    pole: v(-6.83, 1.19, 8.91),
  })
  const hand = humanHandRig(humanJointSlots(actor.rig).hands[1]!)
  if (hand) {
    const finger = hand.fingers[1]!
    finger.proximal.rotation.x -= 0.27 * reaches
    finger.middle.rotation.x -= 0.18 * reaches * (1 - 0.5 * settles)
  }
}

function settleFabric(t: number, { cover }: Room, actor: Performer) {
  const weight = ease(cloth[0], cloth[0] + 0.62, t)
  if (weight === 0) return
  const slots = humanJointSlots(actor.rig)
  const elbow = slots.elbows[1]!.getWorldPosition(v()).sub(cover.position)
  const wrist = slots.hands[1]!.getWorldPosition(v()).sub(cover.position)
  const arm = wrist.clone().sub(elbow)
  const run = Math.max(0.001, arm.x ** 2 + arm.z ** 2)
  const points = cover.geometry.attributes.position!
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) - elbow.x
    const z = points.getZ(i) - elbow.z
    const progress = THREE.MathUtils.clamp((x * arm.x + z * arm.z) / run, 0, 1)
    const distance = Math.hypot(x - progress * arm.x, z - progress * arm.z)
    const close = 1 - ease(0.068, 0.196, distance)
    const top = elbow.y + progress * arm.y - 0.058
    const height = points.getY(i)
    points.setY(i, blend(height, Math.min(height, top), weight * close))
  }
  points.needsUpdate = true
  cover.geometry.computeVertexNormals()
}

function gate(
  camera: THREE.PerspectiveCamera,
  { width, height }: CanvasSize,
  framing: {
    x: number
    wrist: THREE.Vector3
    hold: number
  },
) {
  const horizontal = width * (0.5 - framing.x)
  camera.setViewOffset(width, height, horizontal, 0, width, height)
  camera.updateMatrixWorld()
  const wristY = 0.5 - framing.wrist.clone().project(camera).y * 0.5
  camera.setViewOffset(
    width,
    height,
    horizontal,
    height * (wristY - 0.57) * framing.hold,
    width,
    height,
  )
}

function bedroomFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  shot: { size: CanvasSize; wrist: THREE.Vector3 },
) {
  const down = ease(1.16, join[0], t)
  const retreats = ease(join[0] - 0.38, join[1], t)
  camera.position.copy(v(-5.76, 1.96, 8.18).lerp(v(-6.66, 1.46, 8.29), down))
  camera.position.addScaledVector(v(0.015, 0.29, -0.19), retreats)
  camera.up.copy(upright).lerp(roomRake, down)
  camera.lookAt(v(-5.82, 1.05, 9.24).lerp(roomJoint, down))
  camera.fov = blend(48, 36, down) - 6 * retreats
  gate(camera, shot.size, {
    x: blend(0.5, splitAt(t), down),
    wrist: shot.wrist,
    hold: ease(2.65, join[0], t),
  })
}

function capsuleFrame(t: number, camera: THREE.PerspectiveCamera, size: CanvasSize) {
  const closes = ease(join[0] - 0.15, join[1] + 0.55, t)
  const face = ease(8.12, 11.8, t)
  const roll = 0.016 * Math.sin(t * 1.91) + 0.007 * Math.sin(t * 2.74 + 0.16)
  camera.position.copy(v(-0.14, 0.86, -0.63).lerp(v(-0.2, 0.58, -0.99), closes))
  camera.position.lerp(v(0.7, 1.08 + roll, -0.81), face)
  camera.up.copy(steelRake).lerp(v(roll, 1, 0), face)
  camera.lookAt(steelJoint.clone().lerp(v(-0.37, 0.28, -1.91), face))
  camera.fov = blend(33 - 4 * closes, 47, face)
  gate(camera, size, { x: blend(splitAt(t), 0.5, face), wrist: steelWrist, hold: 1 - face })
}

function capsuleLight(t: number, camera: THREE.PerspectiveCamera, capsule: Capsule) {
  const reveals = ease(5.45, 10.13, t)
  cabinAfterEscape(0.76 + 1.4 * reveals, camera, capsule)
  const swell = Math.sin(t * 1.83 - 0.9)
  const cross = Math.sin(t * 2.31 + 0.4)
  capsule.reflected.target.position.set(
    -0.32 + 0.6 * reveals + 0.22 * swell,
    0.071,
    -1.29 - 0.7 * reveals + 0.13 * cross,
  )
  capsule.reflected.intensity *= 1.42 + 0.36 * swell + 0.2 * cross
  capsule.reflected.angle = 0.38 + 0.25 * reveals
  capsule.cabin.lights.dock.color.set(0x809fc4)
  capsule.cabin.lights.dock.intensity = 0.32 + 0.28 * (1 + swell)
  capsule.cabin.hatch.pose(0.11 + 0.009 * cross)
  const fill = 0.88 + 0.08 * swell - 0.18 * ease(12.5, 14, t)
  for (const { material } of capsule.colours) material.color.multiply(frost).multiplyScalar(fill)
}

function splitAt(t: number) {
  return blend(1.015, -0.015, ease(join[0], join[1], t))
}

function composite(size: CanvasSize) {
  const target = () =>
    new THREE.WebGLRenderTarget(size.width, size.height, {
      type: THREE.HalfFloatType,
    })
  const bedroom = target()
  const capsule = target()
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const material = new THREE.ShaderMaterial({
    uniforms: {
      bedroom: { value: bedroom.texture },
      capsule: { value: capsule.texture },
      split: { value: 1.015 },
      light: { value: 1 },
      feather: { value: 3.4 / size.width },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 uvFrame;
      void main() {
        uvFrame = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D bedroom;
      uniform sampler2D capsule;
      uniform float split;
      uniform float light;
      uniform float feather;
      varying vec2 uvFrame;
      void main() {
        vec2 uv = uvFrame;
        float y = uv.y - .5;
        float edge = split + .04 * y * y - .013 * y;
        float cold = smoothstep(edge - feather, edge + feather, uv.x);
        vec3 warm = texture2D(bedroom, uv).rgb * vec3(.83, .66, .50);
        vec3 blue = texture2D(capsule, uv).rgb * vec3(.88, .97, 1.06);
        vec2 vignette = (uv - .5) * vec2(1.0, .74);
        float falloff = 1.0 - .42 * smoothstep(.16, .59, length(vignette));
        gl_FragColor = vec4(mix(warm, blue, cold) * falloff * light, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))
  return { bedroom, capsule, scene, camera, material }
}

export function twoKachos(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const room = epilogueRoom()
  const capsule = cabinAdrift()
  const thread = hem(room)
  weave(room)
  weld(capsule)
  const moveRipples = ripples(capsule)
  room.warm.intensity *= 0.77
  room.cool.intensity *= 0.51
  const size = { width: renderer.domElement.width, height: renderer.domElement.height }
  const bedroomCamera = source.clone()
  const steelCamera = source.clone()
  const pass = composite(size)

  return (t: number) => {
    const split = splitAt(t)
    if (split > -0.01) {
      const bedsideTime = 15.52 + t * 1.24
      bedsideEpilogue(bedsideTime, bedroomCamera, room)
      smoothSheet(room.twins.kacho, t, thread)
      settleFabric(t, room, room.twins.kacho)
      updateHem(thread, bedsideTime)
      const hand = humanJointSlots(room.twins.kacho.rig).hands[1]!
      bedroomFrame(t, bedroomCamera, { size, wrist: hand.getWorldPosition(v()) })
      renderer.setRenderTarget(pass.bedroom)
      renderer.render(room.scene, bedroomCamera)
    }
    if (split < 1.006) {
      capsuleLight(t, steelCamera, capsule)
      moveRipples(t)
      capsuleFrame(t, steelCamera, size)
      renderer.setRenderTarget(pass.capsule)
      renderer.render(capsule.cabin.scene, steelCamera)
    }
    renderer.setRenderTarget(null)
    pass.material.uniforms.split!.value = split
    pass.material.uniforms.light!.value = 1 - ease(fade[0], fade[1], t)
    renderer.render(pass.scene, pass.camera)
  }
}
