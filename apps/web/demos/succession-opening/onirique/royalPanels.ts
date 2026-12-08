import * as T from 'three'
import { cast, dream, ease } from './sets'

const roster = [
  'benjamin',
  'camilla',
  'zhanglei',
  'tserriednich',
  'tubeppa',
  'tyson',
  'luzurus',
  'salesale',
  'halkenburg',
  'kacho',
  'fugetsu',
  'momoze',
  'marayam',
  'woble',
]
const portraitCamera = new T.PerspectiveCamera(29, 1, 0.024, 18)
let royals: ReturnType<typeof setup> | undefined

function setup() {
  const tones = [0x302234, 0x24303a, 0x38252c, 0x202431, 0x31303c]
  return roster.map((name, i) => {
    const { scene, key } = dream(i % 2 ? 0xd4bea7 : 0xd9c4a4, tones[i % tones.length])
    scene.fog = null
    key.intensity = 1.44
    const fill = new T.DirectionalLight(0xffe6ce, 0.73)
    fill.position.set(0.66, 0.27, 2.0)
    scene.add(fill)
    const model = cast(scene, 'prince-' + name, { at: [0, 0, 0], yaw: i % 2 ? -0.31 : 0.31 })
    return { scene, model, key, name }
  })
}

function framePrince(royal: ReturnType<typeof setup>[number], t: number, arrival: number) {
  const stun = ease(t, arrival + 0.15, arrival + 0.55)
  royal.model.play(Math.min(t, arrival + 0.55))
  royal.model.rig.head.rotation.x += 0.035 + 0.16 * stun
  royal.model.rig.head.rotation.z += 0.14 * stun
  royal.model.face(t, { eye: 0.77 - 0.76 * stun, brow: 0.11 - 0.19 * stun, mouthPress: 0.16 })
  const head = royal.model.rig.head.getWorldPosition(new T.Vector3())
  const near = royal.name === 'woble' ? 0.74 : royal.name === 'marayam' ? 0.97 : 1.15
  portraitCamera.position.copy(head).add(new T.Vector3(0.11, 0.047, near))
  portraitCamera.lookAt(head.clone().add(new T.Vector3(0, 0.026, 0)))
  royal.key.intensity = 1.41 + 0.91 * stun
}

export function drawRoyalPanels(
  renderer: T.WebGLRenderer,
  context: CanvasRenderingContext2D,
  time: number,
) {
  if (time < 0.63) return
  const { width, height } = context.canvas
  const diameter = 65
  const exit = 1 - ease(time, 3.43, 3.94)
  const orbit = ease(time, 0.55, 3.45)
  royals ??= setup()
  portraitCamera.aspect = 1
  portraitCamera.updateProjectionMatrix()
  renderer.setScissorTest(true)
  context.save()
  royals.forEach((royal, i) => {
    const arrival = 0.63 + i * 0.071
    if (time < arrival) return
    const theta = -Math.PI * 0.93 + i * ((2 * Math.PI) / royals!.length)
    const x = Math.round(width * 0.5 + Math.cos(theta) * (310 + 201 * orbit) - diameter / 2)
    const y = Math.round(height * 0.5 + Math.sin(theta) * (119 + 35 * orbit) - diameter / 2)
    const rectY = height - y - diameter
    const enter = ease(time, arrival, arrival + 0.23)
    const wave =
      ease(time, arrival + 0.06, arrival + 0.24) * (1 - ease(time, arrival + 0.29, arrival + 0.64))
    framePrince(royal, time, arrival)
    renderer.setViewport(x, rectY, diameter, diameter)
    renderer.setScissor(x, rectY, diameter, diameter)
    renderer.render(royal.scene, portraitCamera)
    context.save()
    context.globalAlpha = 0.91 * enter * exit
    context.beginPath()
    context.arc(x + diameter / 2, y + diameter / 2, diameter / 2 - 1.5, 0, Math.PI * 2)
    context.clip()
    context.drawImage(renderer.domElement, x, y, diameter, diameter, x, y, diameter, diameter)
    context.lineWidth = 3 + 3 * wave
    context.strokeStyle = wave > 0.08 ? '#ffd69c' : '#9d7958'
    context.stroke()
    context.restore()
  })
  context.restore()
  renderer.setScissorTest(false)
  renderer.setViewport(0, 0, width, height)
}
