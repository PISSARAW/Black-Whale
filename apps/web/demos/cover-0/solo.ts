import type { Object3D } from 'three'
import { humanBlink } from '@black-whale/scene-kit/tour/humanFaceMotion'
import { ease } from './coverHands'
import type { PortraitModel } from './portraitModel'
import { coverDisplay, createPortrait, playCover } from './portraitMotion'

function direct({ torso, cam, topY, scale, sun, rim }: PortraitModel, head: Object3D, t: number) {
  head.rotation.y = t < 4 ? -0.47 + 0.46 * ease(t / 2.5) : 0.24 - 0.28 * ease((t - 4) / 3)
  head.rotation.x +=
    t < 4
      ? 0.19 - 0.22 * ease(t / 2.25)
      : 0.21 * ease((t - 4) / 1.9) - 0.23 * ease((t - 6.44) / 0.6)
  torso.rotation.y = head.rotation.y * 0.33
  cam.zoom = t < 4 ? 1.65 + 0.95 * ease(t / 3) : 1.28 + 0.47 * ease((t - 4) / 4)
  cam.position.y = topY - (t < 4 ? 245 : 335) / scale
  cam.updateProjectionMatrix()
  sun.intensity = 1.1
  rim.intensity = 3

  return t > 4
    ? ease((t - 5.3) / 0.45) * (1 - ease((t - 6.7) / 0.24))
    : humanBlink(t, 'black-whale')
}

async function draw() {
  const { c, r } = coverDisplay()
  const portrait = await createPortrait(r, 0, direct)
  function frame(t: number) {
    const g = c.createLinearGradient(0, 0, 1080, 1620)
    g.addColorStop(0, '#1b4754')
    g.addColorStop(0.52, '#061222')
    g.addColorStop(1, '#180e19')
    c.fillStyle = g
    c.fillRect(0, 0, 1080, 1620)
    for (let i = 0; i < 8; i++) {
      c.fillStyle = 'rgba(100,185,225,.09)'
      c.fillRect(i * 210 - 115 - t * 14, 0, 34, 1620)
    }
    const red = t < 4 ? ease((t - 1.6) / 0.48) : ease((t - 6.6) / 0.35)
    portrait.pose(t, red)
    c.drawImage(r.domElement, 0, 0)
  }
  playCover(frame)
}
draw()
