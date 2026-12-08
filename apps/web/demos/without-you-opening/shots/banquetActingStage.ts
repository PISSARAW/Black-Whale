import * as THREE from 'three'
import { ease, face, performer, type Performer } from '../cast'
import { concertIntroStage, earpieces, poseIntro } from '../concertIntro'
import { playFlute } from '../concertOpening'
import { arc, progress, walk } from '../passage'
import { touch } from '../wormMotion'

export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const mix = THREE.MathUtils.lerp
const mute = () => undefined
export const eyes = (who: Performer) => who.head.localToWorld(v(0, -0.04, 0.06))
export type Hall = ReturnType<typeof hallStage>

export function hallStage() {
  const intro = concertIntroStage()
  const { scene, nasubi, guests, twins } = intro.banquet
  const keeney = performer({ id: 'keeney', position: [8.6, 0, -14.86], heading: -0.8 })
  earpieces(keeney).forEach((piece) => {
    piece.visible = true
  })
  const aisle = new THREE.PointLight(0x97b5d5, 6.2, 9.5, 1.42)
  aisle.position.set(9.69, 2.22, -15.54)
  const spot = new THREE.SpotLight(0xffd3a3, 23, 11, 0.36, 0.91, 1.28)
  spot.position.set(6.94, 4.9, -14.31)
  spot.target.position.set(7.85, 0.98, -16.05)
  scene.add(keeney.root, aisle, spot, spot.target)
  return { intro, scene, nasubi, guests, twins, keeney, aisle, spot }
}

export function playHall(t: number, stage: Hall) {
  poseIntro(20 + t, stage.intro, mute)
  playFlute(t, stage.intro)
  stage.keeney.update(t + 41.23)
  const stageGlance = arc(t, [0.39, 0.8, 1.72, 2.37])
  stage.intro.melody.head.rotation.y += 0.12 * stageGlance
  face(stage.intro.melody, {
    t: t + 0.75,
    look: 0.72 * stageGlance - 0.29,
    details: { gazeY: -0.005, eye: 0.91 - 0.19 * stageGlance, mouthPress: 0.26, brow: 0.14 },
  })
}

export function frame(
  camera: THREE.PerspectiveCamera,
  geometry: {
    at: THREE.Vector3
    aim: THREE.Vector3
    fov: number
  },
) {
  camera.up.set(0, 1, 0)
  camera.position.copy(geometry.at)
  camera.lookAt(geometry.aim)
  camera.fov = geometry.fov
  camera.updateProjectionMatrix()
}

export function stepTo(
  who: Performer,
  t: number,
  motion: {
    from: THREE.Vector3
    to: THREE.Vector3
    start: number
    end: number
    facing: number
    shift?: number
  },
) {
  const { from, to, start, end, facing, shift = 0 } = motion
  const travel = progress(t, [start, end, 0.37])
  const turns = ease(start - 0.13, start + 0.62, t)
  who.root.position.copy(from).lerp(to, travel)
  const heading = Math.atan2(to.x - from.x, to.z - from.z)
  who.root.rotation.y = mix(facing, heading, turns)
  walk(who, from.distanceTo(to) * travel + shift, arc(t, [start, start + 0.52, end - 0.39, end]))
  who.rig.figure.rotation.x += 0.064 * arc(t, [start, start + 0.53, end - 0.22, end + 0.26])
}

export function bookHand(
  who: Performer,
  side: number,
  cue: {
    at: THREE.Vector3
    amount: number
    yaw?: number
    point?: boolean
  },
) {
  const { at, amount, yaw = who.root.rotation.y, point = false } = cue
  const sign = side ? 1 : -1
  const turn = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), yaw)
  touch(who, side, {
    amount,
    point: at,
    fingers: (point ? v(0, -0.12, 1) : v(sign * 0.19, -0.76, 0.53)).applyQuaternion(turn),
    palm: v(sign * 0.41, 0.32, 0.85).applyQuaternion(turn),
    pole: who.root.localToWorld(v(sign * 0.48, 0.91, -0.06)),
    pose: point ? 'point' : 'book',
  })
}

export function wineGlass() {
  const crystal = new THREE.MeshPhysicalMaterial({
    color: 0xe6c7a6,
    metalness: 0.15,
    roughness: 0.11,
    opacity: 0.47,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    clearcoat: 1,
  })
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9ae72, metalness: 0.7, roughness: 0.24 })
  const root = new THREE.Group()
  const bowl = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.014, 0.091),
        new THREE.Vector2(0.044, 0.117),
        new THREE.Vector2(0.059, 0.154),
        new THREE.Vector2(0.064, 0.183),
        new THREE.Vector2(0.061, 0.215),
      ],
      36,
    ),
    crystal,
  )
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.104, 24), crystal)
  stem.position.y = 0.061
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.051, 0.009, 32), gold)
  foot.position.y = 0.006
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.061, 0.0015, 8, 36), gold)
  rim.rotation.x = Math.PI / 2
  rim.position.y = 0.215
  const fill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.057, 0.043, 0.039, 32),
    new THREE.MeshStandardMaterial({
      color: 0x5b0c24,
      metalness: 0.18,
      roughness: 0.19,
      emissive: 0x21070d,
    }),
  )
  fill.position.y = 0.149
  root.add(bowl, stem, foot, rim, fill)
  return { root, fill, rim }
}

export function shoulderWipe(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const cloth = new THREE.ShaderMaterial({
    uniforms: { pass: { value: 0 }, reverse: { value: 0 } },
    depthTest: false,
    depthWrite: false,
    transparent: true,
    vertexShader: `
      varying vec2 gate;
      void main() {
        gate = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 gate;
      uniform float pass;
      uniform float reverse;
      void main() {
        vec2 uv = gate;
        uv.x = mix(uv.x, 1.0 - uv.x, reverse);
        float seam = uv.x - (-1.24 + 3.45 * pass) + .23 * pow(uv.y - .28, 2.0) - .13 * uv.y;
        float coverage = 1.0 - smoothstep(.66, .77, abs(seam));
        float edge = smoothstep(.40, .68, abs(seam)) * (1.0 - smoothstep(.66, .82, abs(seam)));
        float weave = sin(240.0 * uv.y + 71.0 * seam) * sin(271.0 * uv.x) * .0018;
        vec3 shadow = vec3(.006, .004, .007) + edge * vec3(.026, .019, .025) + weave;
        gl_FragColor = vec4(shadow, coverage);
        #include <colorspace_fragment>
      }
    `,
  })
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), cloth))
  return (part: number, reverse: boolean) => {
    if (part <= 0 || part >= 1) return
    cloth.uniforms.pass!.value = part
    cloth.uniforms.reverse!.value = reverse ? 1 : 0
    const saved = renderer.autoClear
    renderer.autoClear = false
    renderer.render(scene, camera)
    renderer.autoClear = saved
  }
}
