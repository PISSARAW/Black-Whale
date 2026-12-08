import * as T from 'three'
import { type Cue } from './edit'
import { orbitExtension, type PrologueCue } from './prologue-edit'
import { groupStartTime } from './tour-group-camera'
import {
  camera,
  clamp,
  ctx,
  height,
  lerp,
  particles,
  renderer,
  shade,
  tourOpening,
  width,
} from './cinema'

export function editorial(cue: Cue, t: number) {
  const since = t - cue.start
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, width, height)
  ctx.globalAlpha = 0.22
  ctx.drawImage(particles, 0, 0, width, height)
  ctx.globalAlpha = 1
  if (cue.color && since < 0.17) {
    ctx.globalAlpha = 0.27 * (1 - since / 0.17) ** 1.6
    ctx.fillStyle = '#' + cue.color
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = 1
  }
  if (cue.name) {
    const opening = Math.min(1, since / 0.21)
    const closing = tourOpening ? 1 : Math.min(1, (cue.stop - t) / 0.1)
    const scale = width / 1280
    const x = (tourOpening ? 76 - 260 * (1 - opening) ** 2 : 52 - 211 * (1 - opening) ** 2) * scale
    const y = height * 0.784
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    ctx.globalAlpha = closing
    ctx.font = '76px Impact, Arial Black, sans-serif'
    const barWidth = Math.max(374, ctx.measureText(cue.name).width + 154)
    ctx.fillStyle = '#171d2d'
    ctx.beginPath()
    ctx.moveTo(-26, 5)
    ctx.lineTo(barWidth + 26, -14)
    ctx.lineTo(barWidth - 10, 89)
    ctx.lineTo(-53, 100)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#' + cue.color
    ctx.fillRect(-28, 3, 7, 92)
    ctx.fillStyle = '#fff0cc'
    ctx.font = 'italic 900 29px Arial, sans-serif'
    ctx.fillText('CLEAN', 8, 44)
    ctx.font = '76px Impact, Arial Black, sans-serif'
    ctx.fillText(cue.name, 123, 62)
    ctx.restore()
  }
  if (cue.title) {
    const entrance = Math.min(1, since / 0.35)
    ctx.save()
    ctx.globalAlpha = entrance
    ctx.translate(width * 0.5, height * 0.51)
    const scale = width / 1280
    ctx.scale(scale * (0.86 + 0.14 * entrance), scale * (0.86 + 0.14 * entrance))
    const stroke = '#101b30'
    ctx.lineJoin = 'round'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 15
    ctx.strokeStyle = stroke
    ctx.font = '101px Impact, Arial Black, sans-serif'
    ctx.strokeText('POWER', 0, -60)
    ctx.fillStyle = '#fff1cc'
    ctx.fillText('POWER', 0, -60)
    ctx.font = '118px Impact, Arial Black, sans-serif'
    ctx.strokeText('CLEANERS', 0, 49)
    ctx.fillStyle = '#ffbf5d'
    ctx.fillText('CLEANERS', 0, 49)
    ctx.restore()
  }
}

export function frameReferenceCard(cue: PrologueCue, t: number, panel: boolean) {
  if (!tourOpening || t >= groupStartTime || t < 4.55 + orbitExtension || cue.id === 'P3-02') return
  if (!panel && cue.id === 'P1-04') return
  let zoom: number, shift: number
  if (cue.panel) {
    const progress = 0.33 + ((t - cue.start) / (cue.stop - cue.start)) * 0.67
    zoom = panel ? 1.08 + (progress - 0.33) * 0.12 : 1.05 + (progress - 0.33) * 0.09
    shift = panel ? -0.26 + progress * 0.33 : 0.12
  } else {
    const progress = clamp((t - cue.start) / (0.33 * ((22.46 - 4.55) / 7)), 0, 1)
    zoom = lerp(1.19, 1.035, progress * progress * (3 - 2 * progress))
    shift = cue.id === 'P1-05' ? 0.26 : -0.26
  }
  const model = panel ? cue.panel : cue.id
  if (model === 'P1-05') {
    zoom *= 1.24
  } else if (model === 'P3-04') {
    zoom *= 1.25
    shift -= 0.13
  }
  camera.setViewOffset(
    width,
    height,
    (width - width / zoom) * (1 + shift) * 0.5,
    (height - height / zoom) * 0.5,
    width / zoom,
    height / zoom,
  )
}

export function cropPanel(cue: PrologueCue, t: number) {
  const ratio = width / 1280
  const p = clamp((t - cue.splitStart!) / cue.splitSpan!, 0, 1)
  const eased = p * p * (3 - 2 * p)
  const x = T.MathUtils.lerp(1490, cue.diagonal!, eased) * ratio
  if (x > width + 160 * ratio) return
  const right = 658 * ratio
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x + 116 * ratio, 0)
  ctx.lineTo(width, 0)
  ctx.lineTo(width, height)
  ctx.lineTo(x - 153 * ratio, height)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(
    renderer.domElement,
    (width - right) / 2,
    0,
    right,
    height,
    width - right,
    0,
    right,
    height,
  )
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(x + 116 * ratio, 0)
  ctx.lineTo(x - 153 * ratio, height)
  ctx.lineWidth = 5 * ratio
  ctx.strokeStyle = '#' + cue.color
  ctx.stroke()
}
