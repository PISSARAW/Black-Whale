import * as THREE from 'three'
import cuts from '../version-longue/plans-25.json'
import type { Line } from './featureActors'
import { prepareFeature, sceneKeys, type SceneKey } from './featureScenes'
import { loadCleanersReel, updateRangerArgument } from './openingRangerBroadcast'

const fps = 24
const params = new URLSearchParams(location.search)
const key = (params.get('scene') ?? 'parvis') as SceneKey
if (!sceneKeys.includes(key)) throw new Error('Unknown Meteor City feature sequence')
const plan = cuts[key]
const width = Number(params.get('width') ?? 1280)
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, (width * 9) / 16)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
document.body.append(renderer.domElement)
const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.036, 190)
const stage = prepareFeature(
  key,
  plan.lines.map(([a, b, c, d]): Line => [String(a), Number(b), Number(c), String(d)]),
)
const here = new THREE.Vector3()
let dialogue: number[][] = []

function render(frame: number) {
  const t = frame / fps
  stage.play(t, dialogue[frame] ?? [])
  const shot = stage.shots.find(([start, stop]) => start <= t && t < stop) ?? stage.shots.at(-1)!
  const [start, stop, from, to, lens, move] = shot
  const u = THREE.MathUtils.smoothstep(t, start, stop)
  camera.position.set(...from)
  if (move) camera.position.addScaledVector(here.set(...move), u)
  camera.lookAt(...to)
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(20.25 / (2 * lens)))
  camera.updateProjectionMatrix()
  if ('broadcast' in stage && stage.broadcast) {
    // The feature edit inserts the recognition scene between breakdown frames 111 and 214.
    // Advance the visible parts of the reel without revealing the later breakdown footage.
    const first = 112 / fps
    const last = 214 / fps
    const hiddenAt = 6.05
    const shownAt = 6.33
    const reelTime =
      t < 10.5
        ? THREE.MathUtils.lerp(first, hiddenAt, t / 10.5)
        : t < 55.65
          ? THREE.MathUtils.lerp(hiddenAt, shownAt, (t - 10.5) / (55.65 - 10.5))
          : THREE.MathUtils.lerp(shownAt, last, (t - 55.65) / (plan.duration - 55.65))
    updateRangerArgument(stage.broadcast, renderer, { seconds: reelTime, reelTime })
  }
  renderer.toneMappingExposure = stage.exposure
  renderer.render(stage.scene, camera)
}

Object.assign(window, {
  tour395: {
    fps,
    duration: plan.duration,
    cleanersAtlas: loadCleanersReel,
    mouth(values: number[][]) {
      dialogue = values
    },
    jpeg(frame: number) {
      render(frame)
      return renderer.domElement.toDataURL('image/jpeg', 0.9).split(',')[1]
    },
  },
})
render(0)
