import type { loadFightStage } from './loadFightStage'
import type { FightState } from '@black-whale/clash/types'
import { fighterAuraColour } from '@black-whale/clash/auraColours'
type Stage = NonNullable<Awaited<ReturnType<typeof loadFightStage>>>

function noise() {
  let seed = 127
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}
// Taper each stroke independently so the hatch breaks up towards the vanishing point.
function strokes(ctx: CanvasRenderingContext2D, color: string, seed: number) {
  const next = noise()
  for (let i = 0; i < seed; i++) next()
  for (let i = 0; i < 310; i++) {
    ctx.save()
    ctx.rotate((next() - 0.5) * Math.PI * 1.17)
    const start = 110 + next() * 365,
      thick = 1 + next() ** 4 * 31
    ctx.beginPath()
    ctx.moveTo(start, 0)
    ctx.lineTo(1060, thick)
    ctx.lineTo(1120, -thick * 0.52)
    ctx.fillStyle = i % 4 === 0 ? '#040a18' : i % 9 === 0 ? '#ffffdd' : color
    ctx.globalAlpha = 0.05 + next() ** 2 * 0.67
    ctx.fill()
    ctx.restore()
  }
}
function flare(ctx: CanvasRenderingContext2D, color: string, flip: boolean) {
  ctx.save()
  ctx.translate(840, 490)
  if (flip) ctx.scale(-1, 1)
  ctx.beginPath()
  ctx.moveTo(-145, 550)
  ctx.lineTo(108, -526)
  ctx.lineTo(960, -526)
  ctx.lineTo(960, 550)
  ctx.closePath()
  ctx.clip()
  const wash = ctx.createRadialGradient(350, -76, 12, 320, -64, 575)
  wash.addColorStop(0, '#fffae8')
  wash.addColorStop(0.24, color)
  wash.addColorStop(0.62, color + 'ae')
  wash.addColorStop(1, '#0512280a')
  ctx.fillStyle = wash
  ctx.fillRect(-180, -530, 1120, 1100)
  strokes(ctx, color, flip ? 17 : 33)
  ctx.restore()
}
function sheet(state: FightState) {
  const panel = document.createElement('canvas')
  panel.width = 1680
  panel.height = 980
  const ctx = panel.getContext('2d')!
  flare(ctx, fighterAuraColour(state.player.id), true)
  flare(ctx, fighterAuraColour(state.opponent.id), false)
  const rand = noise()
  for (let i = 0; i < 2000; i++) {
    const x = rand() * 1680,
      y = rand() * 980
    ctx.fillStyle = i % 4 === 0 ? '#fffbd197' : '#010513aa'
    ctx.beginPath()
    ctx.ellipse(x, y, rand() ** 3 * 6, 0.4 + rand() * 1.7, -0.32, 0, Math.PI * 2)
    ctx.fill()
  }
  return panel
}
export function backlight(stage: Stage, state: FightState) {
  const { THREE, scene, geometry } = stage
  const texture = new THREE.CanvasTexture(sheet(state))
  texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.83,
    depthWrite: false,
    fog: false,
  })
  const plane = new THREE.Mesh(geometry(new THREE.PlaneGeometry(5.2, 3.04)), material)
  plane.position.set(0, 1.55, -0.84)
  plane.renderOrder = -2
  scene.add(plane)
  return {
    animate(t: number) {
      material.opacity = 0.78 + Math.sin(t * 2.2) * 0.07
      plane.scale.setScalar(1 + Math.sin(t * 1.65) * 0.025)
    },
    dispose() {
      texture.dispose()
      material.dispose()
      plane.removeFromParent()
    },
  }
}
