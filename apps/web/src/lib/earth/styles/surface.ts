import type { LayerMode } from './modes'
import type { Size } from '../types'
export function tint(ctx: CanvasRenderingContext2D, size: Size, mode: LayerMode) {
  if (mode !== 'terrain' && mode !== 'expedition') return
  ctx.save()
  if (mode === 'terrain') {
    ctx.globalCompositeOperation = 'soft-light'
    const light = ctx.createLinearGradient(0, 0, size.width, size.height)
    light.addColorStop(0, '#ffe7b44a')
    light.addColorStop(1, '#15305163')
    ctx.fillStyle = light
  } else ctx.fillStyle = '#061d39a1'
  ctx.fillRect(0, 0, size.width, size.height)
  ctx.restore()
}
