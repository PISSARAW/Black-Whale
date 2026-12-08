import * as THREE from 'three'
import type { Mouth } from '../cast'
import type { MouthAt } from '../passage'

const fps = 24
type SpeechCue = { speaker: string; firstFrame: number; mouth: Mouth[] }
type Take = {
  duration: number
  build: (
    renderer: THREE.WebGLRenderer,
    camera: THREE.PerspectiveCamera,
  ) => (t: number, speechAt: (time: number) => MouthAt) => void
}

export function startCapture({ build, duration }: Take) {
  const params = new URLSearchParams(location.search)
  const frames = Math.round(duration * fps)
  if (frames <= 0 || !Number.isFinite(frames) || Math.abs(frames - duration * fps) > 0.0001) {
    throw new Error(`Invalid shot duration: ${duration}`)
  }
  const width = Number(params.get('width') ?? 1920)
  const height = Math.round((width * 9) / 32) * 2
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    stencil: true,
  })
  renderer.setSize(width, height)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.022, 230)
  const draw = build(renderer, camera)
  const screen = document.createElement('canvas')
  screen.width = width
  screen.height = height
  document.body.append(screen)
  const image = screen.getContext('2d', { alpha: false })!
  const border = Math.round((height - width / 2.23) / 2)
  let speech: SpeechCue[] = []
  const speechAt = (time: number): MouthAt => {
    const index = Math.round(time * fps)
    return (speaker) => {
      const cue = speech.find(
        (cue) =>
          cue.speaker === speaker &&
          index >= cue.firstFrame &&
          index < cue.firstFrame + cue.mouth.length,
      )
      return cue?.mouth[index - cue.firstFrame]
    }
  }

  function render(frame: number) {
    draw(THREE.MathUtils.clamp(frame, 0, frames - 1) / fps, speechAt)
    image.drawImage(renderer.domElement, 0, 0)
    image.fillStyle = '#09090c'
    image.fillRect(0, 0, width, border)
    image.fillRect(0, height - border, width, border)
  }

  Object.assign(window, {
    film: {
      fps,
      duration,
      setSpeech(cues: SpeechCue[]) {
        speech = cues
      },
      jpeg(frame: number) {
        render(frame)
        return screen.toDataURL('image/jpeg', 0.96).split(',')[1]
      },
    },
  })

  if (params.has('capture')) return
  const start = performance.now()
  const animate = (now: number) => {
    render(Math.floor(((now - start) * fps) / 1000) % frames)
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
}
