import * as T from 'three'
import { vec } from '../succession-opening/stage'
import { bay, infirmary, instrument } from './interludes'
import { passageShots } from './suite'

const width = 1280
const height = 720
const frames = [0, 8, 16, 23, 30, 37, 44, 53, 61, 68, 73, 76, 82].map((t) => t * 24)
const s = passageShots()
const shots = [
  bay(),
  s.tuck,
  s.bedside,
  infirmary(),
  instrument(),
  s.notice,
  s.inside,
  s.outside,
  s.patrol,
  s.finishTuck,
  s.shoes,
  s.threshold,
]
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.12
renderer.localClippingEnabled = true
const view = new T.PerspectiveCamera(36, width / height, 0.023, 360)
const output = document.createElement('canvas')
output.width = width
output.height = height
output.style.cssText = 'width:100%;height:auto;max-height:100vh;object-fit:contain'
document.body.append(output)
const context = output.getContext('2d', { alpha: false })!
const shade = context.createRadialGradient(
  width * 0.5,
  height * 0.48,
  112,
  width * 0.5,
  height * 0.48,
  745,
)
shade.addColorStop(0, 'transparent')
shade.addColorStop(1, 'rgba(7,8,17,.42)')

function picture(index: number, time: number, progress: number) {
  const shot = shots[index]
  shot.update(time)
  const initialAim = shot.track?.(index === 7 ? T.MathUtils.smoothstep(time, 1.1, 5.5) : progress)
  view.up.copy(initialAim?.up ?? vec(shot.up ?? [0, 1, 0]))
  view.position.copy(initialAim?.at ?? vec(shot.camera))
  view.lookAt(initialAim?.aim ?? vec(shot.target))
  view.fov = shot.lens
  view.updateProjectionMatrix()
  renderer.render(shot.scene, view)
  context.drawImage(renderer.domElement, 0, 0)
  context.fillStyle = shade
  context.fillRect(0, 0, width, height)
  if (index === 11) {
    context.fillStyle = `rgba(0,0,0,${T.MathUtils.smoothstep(time, 3.22, 5.95)})`
    context.fillRect(0, 0, width, height)
  }
}

Object.assign(window, {
  successionOpening: {
    frames,
    jpeg(index: number, time: number, progress: number) {
      picture(index, time, progress)
      return output.toDataURL('image/jpeg', 0.93).split(',')[1]
    },
  },
})
