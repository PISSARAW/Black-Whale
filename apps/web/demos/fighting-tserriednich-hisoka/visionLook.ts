import { Color, DirectionalLight, HemisphereLight, Scene } from 'three'
import { ease, eyeTarget, filmActor } from './actors'
import { point } from './stage'

export function makeActivation() {
  const scene = new Scene()
  scene.background = new Color(0x16151e)
  const face = filmActor('prince-tserriednich', scene, {
    room: 'zetsu-portrait',
    unmasked: true,
    training: true,
  })
  const light = new DirectionalLight(0xf6ddc1, 1.1)
  light.position.set(-3, 4, 4)
  scene.add(light, new HemisphereLight(0x8895be, 0x26202f, 0.96))
  return (t: number) => {
    const closes = ease(t, 5.03, 5.52)
    face.play(t, 'idle', (rig) => {
      rig.head.rotation.x += 0.035 * closes
    })
    face.face(t, { eye: 1.0 - 0.98 * closes, brow: 0.29, mouthPress: 0.19 })
    const eyes = eyeTarget(face, 0.003)
    return {
      scene,
      lens: { at: eyes.clone().add(point(0, -0.025, 1.05 - 0.15 * closes)), to: eyes, fov: 29 },
      foreseen: false,
      flash: 0,
    }
  }
}

function inkTexture() {
  const grain = document.createElement('canvas')
  grain.width = 480
  grain.height = 270
  const layer = grain.getContext('2d')!
  const pixels = layer.createImageData(grain.width, grain.height)
  let seed = 387
  for (let y = 0; y < grain.height; y++) {
    const vertical = Math.abs((y / (grain.height - 1)) * 2 - 1)
    for (let x = 0; x < grain.width; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const value = seed / 4294967296
      const horizontal = Math.abs((x / (grain.width - 1)) * 2 - 1)
      const edge = Math.max(horizontal, vertical * 0.91)
      const density = Math.max(0, (edge - 0.63) / 0.37)
      const index = 4 * (y * grain.width + x)
      const color = value > 0.82 ? 96 : 7
      pixels.data.set([color, color, color + 5, density * (88 + 167 * value)], index)
    }
  }
  layer.putImageData(pixels, 0, 0)
  return grain
}

export function makeVisionOverlay() {
  const texture = inkTexture()
  return (view: CanvasRenderingContext2D, options: { time: number; staticBurst: number }) => {
    const { width, height } = view.canvas
    const { time, staticBurst } = options
    view.imageSmoothingEnabled = false
    view.drawImage(texture, 0, 0, width, height)
    view.imageSmoothingEnabled = true
    if (staticBurst <= 0) return
    const band = Math.ceil(height / 96)
    for (let y = 0; y < height; y += band) {
      const hash = Math.sin(y * 92.19 + Math.floor(time * 24) * 4.13)
      const grey = hash > 0 ? '236,231,225' : '6,5,13'
      view.fillStyle = `rgba(${grey},${staticBurst * (0.16 + 0.46 * Math.abs(hash))})`
      view.fillRect(0, y, width, band - 1)
    }
  }
}
