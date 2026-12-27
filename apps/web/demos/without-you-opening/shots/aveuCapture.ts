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
  const border = Math.round((height - width / 2.39) / 2)
  const subs = [
    [0.65, 6.4, 'k', 'Si vous êtes d’accord, je me charge de tout préparer.'],
    [10.06, 13.27, 'm', 'Si on échoue, vous aussi, vous risquez de mourir.'],
    [13.78, 15.95, 'm', 'Pourquoi aller si loin pour nous ?'],
    [16.9, 18.3, 'k', 'Tiens…'],
    [19.5, 23.5, 'k', 'C’est étrange. Je pensais vous l’avoir déjà dit.'],
    [25.5, 27.0, 'k', 'Melody.'],
    [29.3, 32.15, 'k', 'Je suis amoureux de vous.'],
    [44.7, 50.7, 'k', 'Ces derniers temps, je peine à m’endormir à l’heure habituelle.'],
    [50.9, 53.62, 'k', 'J’en ai cherché la cause.'],
    [54.0, 55.7, 'k', 'C’était vous.'],
    [55.55, 61.27, 'k', 'Je repense à vous, à la façon dont vous avez joué ce jour-là.'],
    [61.35, 64.7, 'k', 'C’est là que je suis le plus heureux.'],
    [65.0, 68.22, 'k', 'Mon cœur n’a jamais battu aussi fort.'],
    [68.28, 69.95, 'k', 'Ça me déroute un peu.'],
    [
      72.58,
      77.92,
      'i',
      'Comment peut-il dire ça ? Son cœur est aussi précis qu’une horloge atomique.',
    ],
    [78, 80.1, 'k', 'On me croit marié à mon travail.'],
    [80.12, 82.94, 'k', 'En réalité, je suis très romantique.'],
    [82.96, 87.1, 'k', 'Bien sûr que la personne que j’aime passe en premier.'],
    [84.04, 85.01, 'i', 'Un piège ?'],
    [85.03, 87.08, 'i', 'Et s’il se manipulait lui-même ?'],
    [87.12, 88.94, 'm', 'Très bien. Allons-y.'],
    [89.02, 89.95, 'k', 'Entendu.'],
  ]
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
    image.textAlign = 'center'
    image.textBaseline = 'middle'
    for (const [a, b, s, fr] of subs) {
      if (frame / 24 < a || frame / 24 >= b) continue
      const inner = s === 'i'
      image.font = (inner ? 'italic ' : '') + '500 ' + Math.round(width * 0.022) + 'px Arial'
      image.fillStyle = inner ? '#ffd9a8' : '#fffaf3'
      image.fillText(
        fr,
        width / 2,
        inner && a > 83 ? border * 0.5 : height - border * 0.5,
        width * 0.93,
      )
    }
    image.fillStyle = 'rgba(4,5,8,' + Math.max(0, 1 - frame / 14, (frame - 2152) / 8) + ')'
    image.fillRect(0, 0, width, height)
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
