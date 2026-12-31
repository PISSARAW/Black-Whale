import type { Vector3 } from 'three'
import forest from './forest.png'
import { ease } from './coverHands'
import { coverDisplay, createPortrait, playCover } from './portraitMotion'

function eyeGlow(
  c: CanvasRenderingContext2D,
  eyes: Vector3[],
  light: { strength: number; flash: number },
) {
  const glowStrength = light.strength
  const flareAlpha = light.flash * glowStrength
  for (const eye of eyes) {
    const x = Math.round(eye.x),
      v = Math.round(eye.y)

    c.globalCompositeOperation = 'lighter'
    const glow = c.createRadialGradient(x, v, 1, x, v, 48)
    glow.addColorStop(0, '#ff11114a')
    glow.addColorStop(0.4, '#ff00142e')
    glow.addColorStop(1, '#ff001400')
    c.fillStyle = glow
    c.fillRect(x - 48, v - 48, 96, 96)
    c.globalAlpha = flareAlpha
    const flare = c.createLinearGradient(x - 95, 0, x + 95, 0)
    flare.addColorStop(0, '#ff001100')
    flare.addColorStop(0.5, '#ffbbae')
    flare.addColorStop(1, '#ff001100')
    c.fillStyle = flare
    c.fillRect(x - 95, v - 1, 190, 2)
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = glowStrength
  }
}

function particles(c: CanvasRenderingContext2D, t: number, frame: { move: number; color: string }) {
  const { move, color } = frame
  for (let j = 0; j < 68; j++) {
    const a = j * 47.39 + (t * Math.PI) / 5
    const x = ((j * 397) % 1080) + 22 * Math.sin(a),
      v = 1620 - ((j * 193 + t * 54) % 1620)
    c.globalAlpha = (0.35 + 0.3 * Math.cos(a)) * move
    c.fillStyle = color
    c.beginPath()
    c.arc(x, v, 1 + (j % 4), 0, 7)
    c.fill()
  }
  c.globalAlpha = 1
}

type Overlay = (context: CanvasRenderingContext2D, move: number) => void

export async function drawPortraitCover(overlay?: Overlay) {
  const { c, r } = coverDisplay()
  const bg = new Image()
  bg.src = forest
  await bg.decode()
  const cast: Awaited<ReturnType<typeof createPortrait>>[] = []
  for (const index of [0, 1, 2] as const) cast.push(await createPortrait(r, index))
  const shade = document.createElement('canvas')
  shade.width = 1080
  shade.height = 1620
  const sc = shade.getContext('2d')!

  function drawLayer(
    i: number,
    t: number,
    shot: { focus: number; move: number; red: number; flash: number },
  ) {
    const { focus, move, flash } = shot
    const { pose, eyes } = cast[i]
    c.save()
    c.translate(0, i > focus ? move * 186 : 0)
    c.globalAlpha = 1
    const red = shot.red
    const blink = pose(t, red)
    c.save()
    c.shadowBlur = 22
    c.shadowColor = '#080c22'
    c.drawImage(r.domElement, 0, 0)
    c.restore()
    if (i !== focus && move > 0) {
      sc.globalCompositeOperation = 'copy'
      sc.drawImage(r.domElement, 0, 0)
      sc.globalCompositeOperation = 'source-atop'
      sc.fillStyle = '#030819'
      sc.fillRect(0, 0, 1080, 1620)
      c.globalAlpha = move * 0.6
      c.drawImage(shade, 0, 0)
    }
    const glowStrength = red * (1 - blink)
    if (glowStrength > 0) {
      c.globalAlpha = glowStrength
      eyeGlow(c, eyes, { strength: glowStrength, flash: i === focus ? flash : 0 })
    }
    c.restore()
  }

  function frame(t: number) {
    const beat = Math.min(2, Math.floor(t / 8.5))
    const phase = t - beat * 8.5
    const focus = 2 - beat
    const move = ease((phase - 0.4) / 2.45) * ease((8.25 - phase) / 2.45)
    const activation = (i: number) => ease((t - (2 - i) * 8.5 - 2.45) / 0.65)
    const flash = Math.exp(-(((phase - 3.07) / 0.24) ** 2))
    const y = cast[focus].eyes[0].y
    const zoom = 1 + move * (focus === 0 ? 0.97 : 1.24)
    const dy = move * (focus === 0 ? 184 : focus === 1 ? 145 : -90)
    c.save()
    c.translate(540, y + dy)
    c.scale(zoom, zoom)
    c.translate(-540, -y)
    c.drawImage(bg, -18 * move, -12 * move, 1080 + 36 * move, 1620 + 24 * move)
    c.fillStyle = 'rgba(4,8,24,' + move * 0.55 + ')'
    c.fillRect(0, 0, 1080, 1620)
    for (let i = 0; i < cast.length; i++) {
      drawLayer(i, t, { focus, move, red: activation(i), flash })
    }
    c.restore()
    particles(c, t, { move, color: activation(focus) > 0.4 ? '#ff5257' : '#ffeeb4' })
    overlay?.(c, move)
  }
  playCover(frame)
}
