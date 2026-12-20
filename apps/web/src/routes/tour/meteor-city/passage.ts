import { Color, Fog, type Scene, MathUtils, type Group, type PerspectiveCamera } from 'three'
import type { Point } from './walking'

// Turn through the shorter arc even when the heading crosses north.
export function steer(camera: PerspectiveCamera, next: Point | undefined, dt: number) {
  if (!next) return false
  const dx = next.x - camera.position.x,
    dz = next.z - camera.position.z
  if (Math.hypot(dx, dz) < 0.035) return false
  const angle = Math.atan2(-dx, -dz) - camera.rotation.y
  const delta = Math.atan2(Math.sin(angle), Math.cos(angle))
  const blend = 1 - Math.exp(-dt * 10)
  camera.rotation.y += delta * blend
  camera.rotation.x *= 1 - blend
  return Math.abs(delta) + Math.abs(camera.rotation.x) > 0.003
}

export function approachDoors(group: Group, position: Point) {
  for (const frame of group.children) {
    if (frame.name !== 'passage') continue
    const distance = Math.hypot(position.x - frame.position.x, position.z - frame.position.z)
    const hinge = frame.getObjectByName('hinge')!
    hinge.rotation.y = (1 - MathUtils.smoothstep(distance, 0.65, 2.4)) * -1.42
  }
}

// Cover the local-coordinate change while the adjoining room is being prepared.
export function threshold(canvas: HTMLCanvasElement) {
  let animation: Animation | undefined
  const duration = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 170)
  function reset() {
    animation?.cancel()
    animation = undefined
  }
  async function close() {
    reset()
    animation = canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: duration(),
      fill: 'forwards',
      easing: 'ease-in',
    })
    await animation.finished.catch(() => {})
  }
  function open() {
    reset()
    animation = canvas.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: duration(),
      easing: 'ease-out',
    })
  }
  return { close, open, reset }
}

const cemetery = new Color(0x687570)
const street = new Color(0xb9b7a3)
const woods = new Color(0x929e89)
const valley = new Color(0xa5ad9e)

export function updateMist(scene: Scene, { x, z }: Point) {
  if (!(scene.fog instanceof Fog) || !(scene.background instanceof Color)) return
  const forest = MathUtils.smoothstep(z, 34, 60)
  const mist = MathUtils.smoothstep(z, 84, 112)
  const clearing = MathUtils.smoothstep(z, 132, 155)
  scene.fog.color.copy(street).lerp(woods, forest).lerp(valley, mist).lerp(street, clearing)
  const shade = MathUtils.smoothstep(-x, 9, 20) * (1 - MathUtils.smoothstep(z, -14, -8))
  scene.fog.color.lerp(cemetery, shade)
  scene.background.copy(scene.fog.color)
  scene.fog.near = 12 - shade * 9 - (forest * 3 + mist * 4) * (1 - clearing)
  scene.fog.far = 54 - shade * 32 - (forest * 6 + mist * 13) * (1 - clearing)
}
