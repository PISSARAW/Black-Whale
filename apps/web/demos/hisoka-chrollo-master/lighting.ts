import * as T from 'three'
import { groundAt } from './set'
import type { Shot } from './types'

const details = {
  ring: { gain: 1.02, edge: .14, warmth: .025, mat: 1.02, haze: .005 },
  copy: { gain: .95, edge: .23, warmth: -.045, mat: .94, haze: .007 },
  steps: { gain: .94, edge: .17, warmth: -.07, mat: .92, haze: .006 },
  copper: { gain: .76, edge: .43, warmth: .24, mat: .89, haze: .010 },
  memory: { gain: .96, edge: .31, warmth: .24, mat: 1.02, haze: .009 },
  pincer: { gain: .96, edge: .22, warmth: -.115, mat: 1.00, haze: .008 },
}
type Lighting = typeof details.ring

export function lightingAt(shot: Shot): Lighting {
  const source = shot.sourceFrame / 24
  if (shot.chapter === 351) return details.ring
  if (shot.chapter === 352) return source >= 328 ? details.steps : details.copy
  if (shot.chapter === 353) return source >= 430.25 ? details.copper : details.steps
  if (shot.chapter === 354) return source < 565 ? details.memory : details.steps
  return details.pincer
}

const screen = new T.PlaneGeometry(2, 2)
export function makeFilmGrade(texture: T.Texture) {
  const uniforms = {
    uImage: { value: texture }, uExposure: { value: 1 }, uVignette: { value: .15 },
    uWarmth: { value: 0 }, uFlare: { value: 0 }, uDarken: { value: 0 },
    uFlareAt: { value: new T.Vector2(.5, .5) },
  }
  const plate = new T.Mesh(screen, new T.ShaderMaterial({
    uniforms, depthWrite: false, depthTest: false,
    vertexShader: `varying vec2 vUV;
      void main() { vUV = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `
      uniform sampler2D uImage;
      uniform float uExposure, uVignette, uWarmth, uFlare, uDarken;
      uniform vec2 uFlareAt;
      varying vec2 vUV;
      void main() {
        vec3 picture = texture2D(uImage, vUV).rgb;
        vec2 axis = (vUV - vec2(.51, .53)) * vec2(1.18, 1.);
        float shade = smoothstep(.075, .61, dot(axis, axis));
        float level = dot(picture, vec3(.2126, .7152, .0722));
        float mids = 1. - smoothstep(.12, .94, level);
        vec3 lamp = vec3(1. + uWarmth * .71 * mids, 1. + uWarmth * .14 * mids, 1. - uWarmth * .43 * mids);
        vec3 graded = picture * uExposure * lamp * (1. - uVignette * shade);
        vec2 away = (vUV - uFlareAt) * vec2(1.38, 1.);
        float flare = exp(-13. * dot(away, away));
        graded = mix(graded, vec3(1., .91, .75), clamp(uFlare * (.10 + .76 * flare), 0., 1.));
        gl_FragColor = vec4(graded * (1. - uDarken), 1.);
        #include <colorspace_fragment>
      }`,
  }))
  plate.frustumCulled = false
  const scene = new T.Scene()
  scene.add(plate)
  return { scene, camera: new T.Camera(), uniforms }
}

const projection = new T.Vector3()
export function gradeFrame(grade: ReturnType<typeof makeFilmGrade>, data: {
  shot: Shot; look: Lighting; progress: number; camera: T.Camera
}) {
  const { shot, look, progress, camera } = data
  const { uniforms } = grade
  uniforms.uExposure.value = look.gain
  uniforms.uVignette.value = look.edge
  uniforms.uWarmth.value = look.warmth
  uniforms.uFlare.value = 0
  uniforms.uDarken.value = shot.id === '356.10' ? .58 * T.MathUtils.smoothstep(progress, .78, 1) : 0
  const flash = shot.props?.find((cue) => cue.kind === 'flash')
  if (!flash) return
  const onset = flash.from ?? 0
  if (progress < onset || progress > (flash.until ?? 1)) return
  const span = (flash.until ?? 1) - onset
  const falloff = 1 - T.MathUtils.smoothstep(progress, onset, onset + span * .62)
  uniforms.uFlare.value = falloff * (shot.id === '356.10' ? .91 : .26)
  projection.set(...flash.at).project(camera)
  uniforms.uFlareAt.value.set(.5 + .5 * projection.x, .5 + .5 * projection.y)
}

const contactShape = new T.PlaneGeometry(1, 1)
let contactMap: T.CanvasTexture | undefined
function shadowMap() {
  if (contactMap) return contactMap
  const surface = document.createElement('canvas')
  surface.width = surface.height = 64
  const ctx = surface.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 31)
  gradient.addColorStop(0, 'rgba(8,7,12,.85)')
  gradient.addColorStop(.43, 'rgba(9,8,14,.49)')
  gradient.addColorStop(1, 'rgba(9,8,14,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  contactMap = new T.CanvasTexture(surface)
  contactMap.colorSpace = T.SRGBColorSpace
  return contactMap
}

export function contactShadow() {
  const mesh = new T.Mesh(contactShape, new T.MeshBasicMaterial({ map: shadowMap(),
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }))
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

export function placeShadow(shadow: ReturnType<typeof contactShadow>, actor: T.Object3D, shot: Shot) {
  const { x, y, z } = actor.position
  const floor = groundAt(x, z, shot)
  const rise = Math.max(0, y - floor)
  shadow.visible = y >= floor - .17 && rise < 3
  shadow.position.set(x + .045 + rise * .044, floor + .015, z - .027)
  shadow.scale.set(.73 + .26 * rise, .50 + .19 * rise, 1)
  shadow.material.opacity = .52 / (1 + rise * 1.4)
}
