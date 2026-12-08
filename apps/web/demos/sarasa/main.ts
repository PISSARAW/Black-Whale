import * as THREE from 'three'
import { powerCleanersContext } from '../succession-opening/powerCleanersContext'
import { cameraTrack } from '../succession-opening/stage'

const width = 1280
const height = 720
const fps = 24
const stage = powerCleanersContext()
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
renderer.domElement.style.cssText =
  'display:block;width:100%;height:auto;max-height:100vh;object-fit:contain'
document.body.append(renderer.domElement)

const camera = new THREE.PerspectiveCamera(38, width / height, 0.024, 50)
const shots = [
  {
    until: 96,
    lens: 40,
    track: cameraTrack(
      [
        [0.91, 1.53, 2.98],
        [0.61, 1.45, 2.65],
      ],
      [
        [0, 1.1, -1.86],
        [0.11, 1.06, -1.69],
      ],
    ),
  },
  {
    until: 168,
    lens: 36,
    track: cameraTrack(
      [
        [0.67, 1.47, 0.63],
        [0.6, 1.45, 0.53],
      ],
      [
        [0.03, 1.47, -1.3],
        [0.01, 1.47, -1.3],
      ],
    ),
  },
  {
    until: 240,
    lens: 41,
    track: cameraTrack(
      [
        [0.95, 1.36, 0.11],
        [1.03, 1.34, -0.02],
      ],
      [
        [0.86, 1.42, -1.5],
        [0.89, 1.4, -1.54],
      ],
    ),
  },
]
const frameCount = shots[shots.length - 1].until

function render(frame: number) {
  const index = shots.findIndex(({ until }) => frame < until)
  const shot = shots[index]
  const start = index === 0 ? 0 : shots[index - 1].until
  const mark = shot.track((frame - start) / (shot.until - start - 1))

  // Use the active screening section of the source performance for every camera.
  stage.update(0.78 + frame / fps)
  camera.fov = shot.lens
  camera.updateProjectionMatrix()
  camera.position.copy(mark.at)
  camera.lookAt(mark.aim)
  renderer.render(stage.scene, camera)
}

Object.assign(window, {
  sarasa: {
    frameCount,
    fps,
    jpeg(frame: number) {
      render(frame)
      return renderer.domElement.toDataURL('image/jpeg', 0.93).split(',')[1]
    },
  },
})

if (new URLSearchParams(location.search).has('capture')) {
  render(0)
} else {
  const start = performance.now()
  function play(now: number) {
    render(Math.floor(((now - start) / 1000) * fps) % frameCount)
    requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
