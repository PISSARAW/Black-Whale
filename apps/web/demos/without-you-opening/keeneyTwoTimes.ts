import * as THREE from 'three'
import { face, ease, type Performer } from './cast'
import { keeneyMemoryStage, poseKeeneyMemory } from './keeneyMemory'
import { launchBayStage } from './launchBay'
import { arc, progress } from './passage'
import { touch } from './wormMotion'
import { click, latch, launch, ocean, reflection } from './keeneyTwoTimesScore.json'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const blend = THREE.MathUtils.lerp
const neutral = () => undefined
const [inFrom, inTo, outFrom, outTo] = reflection as [number, number, number, number]
type Memory = ReturnType<typeof keeneyMemoryStage>
type Watch = ReturnType<typeof duplicateWatch>
type Dock = ReturnType<typeof dockStage>

function duplicateWatch(watch: Memory['watch']) {
  const root = watch.root.clone(true)
  const hinge = root.children[1]!
  const lid = hinge.children[0]!
  const photo = lid.children[1] as THREE.Mesh<
    THREE.CircleGeometry,
    THREE.MeshBasicMaterial | THREE.ShaderMaterial
  >
  return { root, hinge, lid, photo }
}

function dockStage(watch: Watch) {
  const { bay, cast } = launchBayStage(false, true)
  bay.gate.pose(20)
  bay.scene.updateMatrixWorld(true)
  bay.scene.attach(bay.hero.cradle)
  cast.kacho.root.visible = false
  cast.fugetsu.root.visible = false
  cast.keeney.root.position.set(-1.24, 0, -0.13)
  const beam = new THREE.SpotLight(0xcbdcfc, 6, 9, 0.53, 0.72, 1.77)
  beam.position.set(3.62, 3.24, -1.62)
  beam.target.position.set(-1.22, 1.21, -0.03)
  const brass = new THREE.PointLight(0xffce9a, 1.42, 2.6, 1.65)
  brass.position.set(-0.66, 1.71, 0.17)
  bay.scene.add(watch.root, beam, beam.target, brass)
  return { bay, keeney: cast.keeney, watch, beam, brass, start: bay.hero.root.position.clone() }
}

function podLeaves(t: number, { bay, start, beam, brass }: Dock) {
  const moving = progress(t, [launch, ocean + 1.63, 0.64])
  const drops = ease(ocean - 0.09, ocean + 1.54, t)
  bay.hero.root.position.copy(start)
  bay.hero.root.position.x += 19.5 * moving
  bay.hero.root.position.y +=
    0.157 * arc(t, [launch, launch + 0.95, ocean, ocean + 0.32]) - 3.31 * drops
  bay.hero.root.rotation.z = -0.24 * drops
  bay.hero.root.visible = t < ocean + 1.65
  beam.intensity = 17 + 14 * arc(t, [launch - 0.1, launch + 0.68, ocean - 0.42, ocean + 1.24])
  brass.intensity = blend(0.9, 1.72, ease(latch - 0.78, latch + 0.9, t))
}

function catchWatch(who: Performer, watch: Watch, t: number) {
  const right = ease(2.76, 4.8, t)
  const thumb =
    arc(t, [latch - 0.74, latch - 0.13, latch + 1.45, latch + 2.13]) +
    arc(t, [13.53, 14.17, click + 0.12, 15.56])
  const orientation = watch.root.quaternion
  touch(who, 1, {
    point: watch.root.localToWorld(v(0.066, -0.16, 0.022)),
    amount: 0.993 * right,
    fingers: v(-0.3, 0.88, 0.21).applyQuaternion(orientation),
    palm: v(0.3, -0.06, 0.93).applyQuaternion(orientation),
    pole: who.root.localToWorld(v(0.37, 0.79, 0.27)),
    pose: 'book',
  })
  touch(who, 0, {
    point: watch.lid.localToWorld(v(0.099, 0.028, 0.016)),
    amount: 0.99 * thumb,
    fingers: v(-0.59, 0.25, 0.49).applyQuaternion(orientation),
    palm: v(-0.23, -0.46, 0.76).applyQuaternion(orientation),
    pole: who.root.localToWorld(v(-0.35, 0.79, 0.22)),
    pose: 'book',
  })
}

function dockAct(t: number, { keeney, watch }: Dock) {
  const swallow = arc(t, [2.14, 2.94, 3.02, 3.55])
  const lowers = ease(2.92, 4.59, t)
  const still = ease(click + 0.14, 17.8, t)
  const opening = ease(latch - 0.02, latch + 1.29, t)
  const closes = ease(13.95, click, t)
  keeney.root.rotation.y = blend(1.78, 1.27, lowers) + 0.06 * still
  keeney.update(53.87 + t * 0.72)
  keeney.rig.figure.rotation.x += 0.036 * lowers - 0.045 * still
  keeney.rig.torso.position.y += 0.009 * swallow - 0.006 * still
  keeney.head.rotation.x += -0.053 + 0.263 * lowers - 0.245 * still
  keeney.head.rotation.y += 0.077 - 0.216 * lowers + 0.16 * still
  keeney.head.rotation.z -= 0.064 * lowers - 0.025 * still
  face(keeney, {
    t: 61.84 + t,
    look: 0.56 - 0.89 * lowers + 0.73 * still,
    details: {
      brow: 0.23 + 0.13 * swallow - 0.098 * still,
      gazeY: 0.008 - 0.021 * lowers + 0.018 * still,
      mouthPress: 0.12 + 0.2 * lowers + 0.12 * swallow - 0.135 * still,
      frown: 0.11 + 0.13 * still,
    },
  })
  const lifts = ease(3.41, latch + 0.06, t)
  watch.root.position.copy(
    keeney.root.localToWorld(
      v(0.072 - 0.068 * lifts, 0.72 + 0.452 * lifts - 0.13 * still, 0.17 + 0.222 * lifts),
    ),
  )
  watch.root.rotation.set(
    -0.43 - 0.27 * lowers + 0.28 * opening - 0.18 * closes,
    1.21 + 0.09 * opening,
    0.14 - 0.09 * opening,
    'YXZ',
  )
  watch.hinge.rotation.y = -2.86 * opening * (1 - closes)
  watch.root.visible = t >= 3.31
  catchWatch(keeney, watch, t)
}

function dockLens(t: number, camera: THREE.PerspectiveCamera, { watch, keeney }: Dock) {
  const deck = ease(0, ocean - 0.82, t)
  const circles = ease(1.98, 5.35, t)
  const follows = ease(2.38, 4.32, t)
  const dips = ease(3.61, 5.87, t)
  const into = ease(5.87, inTo + 0.31, t) * (1 - ease(outFrom - 0.1, 14.19, t))
  const out = ease(13.86, 16.85, t)
  const eye = keeney.head.localToWorld(v(0, -0.041, 0.078))
  const watchFace = watch.root.localToWorld(v(-0.055, 0.01, 0.01))
  const glass = watch.photo.getWorldPosition(v())
  const normal = v(0, 0, 1).applyQuaternion(watch.photo.getWorldQuaternion(new THREE.Quaternion()))
  camera.up.set(0, 1, 0)
  const heading = blend(2.68, 0.65, circles)
  const radius = blend(2.78 - 0.14 * deck, 0.89, circles)
  camera.position
    .copy(keeney.root.position)
    .add(
      v(Math.cos(heading) * radius, blend(1.4, eye.y - 0.085, circles), Math.sin(heading) * radius),
    )
  camera.position.lerp(watchFace.clone().add(v(0.37, 0.29, 0.22)), dips)
  camera.position.lerp(glass.clone().addScaledVector(normal, 0.039), into)
  camera.position.lerp(
    eye.clone().add(v(0.87 - 0.25 * out, -0.04 + 0.041 * out, 0.36 - 0.16 * out)),
    out,
  )
  const podLine = v(3.87 + 4.1 * deck, 1.41 - 0.25 * deck, -1.87)
    .sub(camera.position)
    .normalize()
  const eyeLine = eye
    .clone()
    .add(v(-0.085, -0.11, 0))
    .sub(camera.position)
  const target = camera.position
    .clone()
    .add(
      podLine
        .lerp(eyeLine.clone().normalize(), follows)
        .multiplyScalar(blend(6.7, eyeLine.length(), follows)),
    )
    .lerp(watchFace, dips)
    .lerp(glass, into)
    .lerp(eye.clone().add(v(-0.035, -0.072, -0.015)), out)
  camera.lookAt(target)
  camera.fov = blend(blend(50, 41, circles), 35, dips) - 5 * out
  camera.updateProjectionMatrix()
}

function memoryLens(t: number, camera: THREE.PerspectiveCamera, { watch, keeney, who }: Memory) {
  const seeHim = ease(5.84, 9.14, t)
  const shares = ease(8.92, 11.26, t)
  const circles = ease(10.23, 12.55, t)
  const seeHer = ease(11.3, 13.63, t)
  const face = keeney.head.localToWorld(v(0, -0.066, 0.08))
  const listener = who.head.localToWorld(v(0, -0.065, 0.06))
  const held = watch.root.position.clone()
  const memoryClose = face.clone().add(v(-0.11, -0.11, 0.015))
  camera.up.set(0, 1, 0)
  camera.position
    .copy(memoryClose.clone().add(v(-0.49, 0.034, 0.49)))
    .lerp(v(-4.76, 1.46, 1.07), seeHim)
    .lerp(v(-4.48, 1.55, 1.66), shares)
    .lerp(v(-4.02, 1.47, 1.39), circles)
    .lerp(v(-4.14, 1.46, 0.74), seeHer)
  camera.lookAt(
    memoryClose
      .lerp(face, 0.86 * seeHim)
      .lerp(held, 0.1 * shares)
      .lerp(listener, 0.39 * shares + 0.59 * seeHer),
  )
  camera.fov = 42 - 5 * seeHim + 9 * shares - 11 * seeHer
  camera.updateProjectionMatrix()
}

function glassProjection(renderer: THREE.WebGLRenderer, watch: Watch) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const image = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType,
    samples: 2,
  })
  const original = (watch.photo.material as THREE.MeshBasicMaterial).map
  const shader = new THREE.ShaderMaterial({
    uniforms: {
      snapshot: { value: original },
      remembered: { value: image.texture },
      viewport: { value: size },
      clarity: { value: 0 },
      immersion: { value: 0 },
    },
    vertexShader: `
      varying vec2 foil;
      void main() {
        foil = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 foil;
      uniform sampler2D snapshot;
      uniform sampler2D remembered;
      uniform vec2 viewport;
      uniform float clarity;
      uniform float immersion;
      void main() {
        vec2 clip = gl_FragCoord.xy / viewport;
        vec2 surface = (foil - .5) * vec2(.76, 1.05) + .5;
        float radius = length(foil - .5);
        float glint = pow(max(0.0, 1.0 - abs(foil.x * .75 + foil.y * .52 - .94) * 7.0), 3.0);
        vec3 relic = texture2D(snapshot, foil).rgb * vec3(.83, .67, .55);
        vec3 past = texture2D(remembered, mix(surface, clip, immersion)).rgb;
        past *= vec3(1.12, .92, .74) * (1.0 - .27 * (1.0 - immersion) * smoothstep(.2, .5, radius));
        vec3 gold = vec3(.37, .23, .11) * glint * (1.0 - immersion) * .39;
        gl_FragColor = vec4(mix(relic, past, clarity) + gold, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  watch.photo.material = shader
  return { image, shader }
}

function deckGrade(renderer: THREE.WebGLRenderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const dockImage = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType,
    samples: 2,
  })
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const material = new THREE.ShaderMaterial({
    uniforms: { plate: { value: dockImage.texture }, frame: { value: 0 } },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 gate;
      void main() {
        gate = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 gate;
      uniform sampler2D plate;
      uniform float frame;
      void main() {
        vec3 image = texture2D(plate, gate).rgb;
        float level = dot(image, vec3(.22, .70, .08));
        float tungsten = smoothstep(.032, .22, image.r - image.b);
        vec3 iron = mix(vec3(.67, .87, 1.18), vec3(.98, .99, 1.03), smoothstep(.12, .65, level));
        vec3 amber = vec3(1.06, .92, .79);
        float edge = length((gate - .5) * vec2(1.16, 1.01));
        float shade = 1.0 - .42 * smoothstep(.21, .76, edge);
        float grain = fract(sin(dot(gl_FragCoord.xy + frame, vec2(12.9898, 78.233))) * 43758.5453) - .5;
        vec3 result = max(vec3(0.0), image - .006) * mix(iron, amber, tungsten) * shade;
        gl_FragColor = vec4(max(vec3(0.0), result + .011 * grain * sqrt(level)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))
  return { dockImage, scene, camera, material }
}

export function keeneyTwoTimes(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const memory = keeneyMemoryStage(renderer)
  const dock = dockStage(duplicateWatch(memory.watch))
  const camera = source.clone()
  const echo = source.clone()
  const glass = glassProjection(renderer, dock.watch)
  const grade = deckGrade(renderer)
  return (t: number) => {
    const clarity = arc(t, [inFrom, inFrom + 1.08, outTo - 0.31, outTo])
    glass.shader.uniforms.clarity!.value = clarity
    glass.shader.uniforms.immersion!.value = arc(t, [inFrom + 0.55, inTo, outFrom, outTo - 0.16])
    if (clarity > 0) {
      poseKeeneyMemory(11.84 + (t - inFrom) * 1.16, memory, neutral)
      memory.watch.root.visible = t >= inTo && t < outFrom
      memoryLens(t, echo, memory)
      renderer.setRenderTarget(glass.image)
      renderer.render(memory.scene, echo)
    }
    podLeaves(t, dock)
    dockAct(t, dock)
    dockLens(t, camera, dock)
    renderer.setRenderTarget(grade.dockImage)
    renderer.render(dock.bay.scene, camera)
    renderer.setRenderTarget(null)
    grade.material.uniforms.frame!.value = Math.round(t * 24)
    renderer.render(grade.scene, grade.camera)
  }
}

export function watchDecision(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  closing: boolean,
) {
  const memory = keeneyMemoryStage(renderer)
  const dock = dockStage(duplicateWatch(memory.watch))
  return (t: number) => {
    const time = closing ? 13.76 + 1.31 * t : 5.45 + 0.4 * t
    dockAct(time, dock)
    podLeaves(time, dock)
    dock.bay.hero.root.visible = false
    const after = closing ? ease(0.57, 1.02, t) : 0
    dock.watch.root.position.y -= 0.21 * after
    catchWatch(dock.keeney, dock.watch, time)
    const dial = dock.watch.root.localToWorld(v(0.009, 0.008, 0.015))
    const eyes = dock.keeney.head.localToWorld(v(0, -0.048, 0.095))
    const lens = dock.watch.root
      .localToWorld(v(0.18, 0.24, 0.69))
      .lerp(eyes.clone().add(v(0.64, 0.02, 0.38)), after)
    camera.up.set(0, 1, 0)
    camera.position.copy(lens)
    camera.lookAt(dial.lerp(eyes, 0.88 * after))
    camera.fov = 34 + 3 * after
    camera.updateProjectionMatrix()
    renderer.render(dock.bay.scene, camera)
  }
}
