import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { ease, face, performer, type Performer } from './cast'
import { concertOpeningStage, poseConcertOpening } from './concertOpening'
import { frame, v } from './escapeCamera'
import {
  closes,
  concertRate,
  concertStart,
  crossing,
  lead,
  opens,
  slam,
} from './futureReflectionScore.json'
import { arc, progress, walk, type MouthAt } from './passage'
import { theShip } from '../../src/lib/tour/blueprint'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'

const pane = v(7.18, 1.33, -17.13)
const paneAngle = -0.058
const mute: MouthAt = () => undefined
const width = 2.28
const height = 2.53
const glassShader = {
  name: 'BanquetSilveredGlass',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    presentTexture: { value: null },
    shutterEdge: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec2 surface;
    #include <common>
    #include <logdepthbuf_pars_vertex>

    void main() {
      surface = uv;
      vUv = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      #include <logdepthbuf_vertex>
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D presentTexture;
    uniform float shutterEdge;
    varying vec4 vUv;
    varying vec2 surface;
    #include <common>
    #include <logdepthbuf_pars_fragment>

    void main() {
      #include <logdepthbuf_fragment>
      vec3 reflection = texture2DProj(tDiffuse, vUv).rgb;
      if (gl_FragCoord.x < shutterEdge) reflection = texture2DProj(presentTexture, vUv).rgb;
      vec3 silver = reflection * vec3(.66, .83, .95);
      float edge = min(min(surface.x, 1.0 - surface.x), min(surface.y, 1.0 - surface.y));
      float highlight = exp(-18.0 * abs(surface.x - .32 + .24 * surface.y));
      gl_FragColor = vec4(silver * mix(.8, 1.0, smoothstep(0.0, .07, edge))
        + vec3(.022, .031, .038) * (.55 + .45 * highlight), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

function trim(root: THREE.Group, y: number, metal: THREE.Material) {
  const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.104, 0.067, 0.094), metal)
  rail.position.set(0, y, 0.014)
  root.add(rail)
}

function reflectionPass(mirror: Reflector, renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  // Reflector's pre-render callback uses only the renderer, scene, and camera.
  const capture = mirror.onBeforeRender.bind(mirror) as (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
  ) => void
  mirror.onBeforeRender = () => {}
  return (camera: THREE.PerspectiveCamera) => capture(renderer, scene, camera)
}

function silveredGlass(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const geometry = new THREE.PlaneGeometry(width, height)
  const options = {
    shader: glassShader,
    textureWidth: Math.round(size.x * 0.76),
    textureHeight: Math.round(size.y * 0.76),
    clipBias: 0.002,
    multisample: 0,
  }
  const mirror = new Reflector(geometry, options)
  const reset = new Reflector(geometry, options)
  const root = new THREE.Group()
  root.position.copy(pane)
  root.rotation.y = paneAngle
  const metal = new THREE.MeshStandardMaterial({
    color: 0xa47347,
    roughness: 0.44,
    metalness: 0.53,
  })
  const wood = new THREE.MeshStandardMaterial({ color: 0x312128, roughness: 0.78 })
  const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.09, height + 0.09, 0.065), wood)
  back.position.z = -0.047
  root.add(back, mirror, reset)
  reset.visible = false
  for (const side of [-1, 1]) {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.063, height + 0.095, 0.096), metal)
    stile.position.set(side * (width / 2 + 0.027), 0, 0.014)
    root.add(stile)
    trim(root, side * (height / 2 + 0.019), metal)
  }
  scene.add(root)
  root.updateMatrixWorld(true)
  const primary = reflectionPass(mirror, renderer, scene)
  const present = reflectionPass(reset, renderer, scene)
  const { uniforms } = mirror.material as THREE.ShaderMaterial
  uniforms.presentTexture!.value = reset.getRenderTarget().texture
  return (camera: THREE.PerspectiveCamera, options: { shutter: number; advance: () => void }) => {
    camera.updateMatrixWorld(true)
    uniforms.shutterEdge!.value = size.x * options.shutter
    root.visible = false
    if (options.shutter > 0) {
      present(camera)
      reset.visible = false
    }
    options.advance()
    primary(camera)
    root.visible = true
  }
}

function exitDoor(scene: THREE.Scene) {
  const group = scene.getObjectByName('doors-tier-1-banquet-hall') as DoorGroupWithAnimators
  const door = group.animatedDoors!.find(({ center }) => Math.abs(center[0] - 8.429) < 0.001)!
  const doorway = theShip()
    .plans.get('tier-1')!
    .doorways.find(
      ({ start, end }) =>
        Math.abs((start[0] + end[0]) / 2 - door.center[0]) < 0.001 &&
        Math.abs((start[1] + end[1]) / 2 - door.center[1]) < 0.001,
    )!
  const span = Math.hypot(doorway.end[0] - doorway.start[0], doorway.end[1] - doorway.start[1])
  // Fit the original capped single leaf to the full width of the banquet portal.
  for (const leaf of door.leaves) leaf.hingeGroup.children[0]!.scale.x = (span - 0.075) / 1.1
  const amber = new THREE.PointLight(0xffb983, 5, 5.6, 1.41)
  amber.position.set(9.76, 2.0, door.center[1])
  const spill = new THREE.PointLight(0xffc899, 0, 3.42, 1.3)
  spill.position.set(8.21, 0.57, door.center[1])
  const fill = new THREE.PointLight(0xfad6bd, 3.4, 4.8, 1.5)
  fill.position.set(5.93, 2.46, -15.18)
  scene.add(amber, spill, fill)
  return (t: number) => {
    const swing = ease(opens, opens + 0.86, t) * (1 - ease(closes, slam, t) ** 1.53)
    const recoil =
      0.023 * Math.sin((t - slam) * 78) * arc(t, [slam, slam + 0.025, slam + 0.045, slam + 0.19])
    for (const leaf of door.leaves)
      leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * (swing + recoil)
    spill.intensity = 4.6 * swing
  }
}

function crossAisle(t: number, guest: Performer) {
  const glide = progress(t, [crossing - 1.45, crossing + 1.32, 0.24])
  guest.root.visible = t > crossing - 1.55 && t < crossing + 1.43
  guest.update(t + 38.34)
  guest.root.position.set(5.63 + 0.46 * glide, 0, -17.17 + 3.2 * glide)
  guest.root.rotation.y = 0.11 + 0.12 * Math.sin(glide * Math.PI)
  guest.head.rotation.y +=
    0.36 * arc(t, [crossing - 0.73, crossing - 0.15, crossing + 0.15, crossing + 0.78])
  walk(
    guest,
    3.23 * glide,
    arc(t, [crossing - 1.45, crossing - 1.19, crossing + 1.06, crossing + 1.32]),
  )
}

function cameraTrack(t: number, camera: THREE.PerspectiveCamera) {
  const slide = ease(0, 10.56, t)
  const release = ease(slam, slam + 1.9, t)
  frame(camera, {
    at: v(4.91 + 0.39 * slide - 0.045 * release, 1.23 - 0.095 * slide, -15.28 - 0.13 * slide),
    look: v(7.98 + 0.11 * slide, 1.12 + 0.018 * release, -16.27 + 0.09 * slide),
    fov: 55 - 3 * slide,
  })
}

function stageInTime(t: number, stage: ReturnType<typeof concertOpeningStage>) {
  poseConcertOpening(concertStart + concertRate * t, stage, mute)
  const {
    guard,
    banquet: {
      twins: { fugetsu },
    },
  } = stage.intro
  const summons = arc(t, [opens + 0.12, opens + 0.67, 7.62, 8.76])
  const notices = arc(t, [1.72, 2.48, 4.18, 5.36])
  const strike = arc(t, [slam - 0.015, slam + 0.1, slam + 0.24, slam + 0.88])
  stage.keeney.root.position.x -= 0.35 * summons
  stage.keeney.root.position.z += 0.46 * summons
  stage.keeney.rig.figure.rotation.z -= 0.059 * summons
  stage.keeney.head.rotation.y -= 0.31 * summons
  guard.head.rotation.y += 0.47 * strike
  guard.head.rotation.x -= 0.094 * strike
  face(guard, { t: 4.6 + t, details: { brow: 0.1 + 0.27 * strike, eye: 0.65 + 0.23 * strike } })
  fugetsu.head.rotation.y -= 0.64 * notices
  fugetsu.head.rotation.z += 0.1 * notices
}

function shutterEdge(t: number, guest: Performer, camera: THREE.PerspectiveCamera) {
  if (t < crossing - 0.77) return 0
  if (t > crossing + 0.12) return 1
  camera.updateMatrixWorld(true)
  const shoulder = guest.root.position.clone().setY(1.18).project(camera)
  return THREE.MathUtils.clamp(0.5 + 0.5 * shoulder.x, 0, 1)
}

export function futureReflection(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = concertOpeningStage()
  const { scene } = stage.intro.banquet
  const guest = performer({ id: 'court-guest-74', position: [5.63, 0, -17.17] })
  scene.add(guest.root)
  const moveDoor = exitDoor(scene)
  const capture = silveredGlass(scene, renderer)
  const pose = (t: number) => {
    stageInTime(t, stage)
    moveDoor(t)
    crossAisle(t, guest)
  }
  return (t: number) => {
    cameraTrack(t, camera)
    pose(t)
    const shutter = shutterEdge(t, guest, camera)
    if (shutter < 0.43) {
      capture(camera, { shutter, advance: () => pose(t + lead) })
      pose(t)
    } else {
      capture(camera, { shutter: 0, advance: () => {} })
    }
    renderer.render(scene, camera)
  }
}
