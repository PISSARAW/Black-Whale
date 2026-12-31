import type { Pose, Size } from '../types'
import { inverse } from '../nature/render'
import { climate } from '../ground/daylight'
import type { Region } from '../nature/region'
function hasWeather(region: Region) {
  return region.auto || region.night || region.rain || region.voyage != null
}
export function sky(region: Region) {
  const buffer = document.createElement('canvas')
  const c = buffer.getContext('2d')
  return (ctx: CanvasRenderingContext2D, view: { pose: Pose; size: Size }, time: number) => {
    if (!c || !hasWeather(region)) return
    const { size, pose } = view
    const scale = 64 / Math.max(1, size.width, size.height)
    const width = Math.max(1, Math.round(size.width * scale)),
      height = Math.max(1, Math.round(size.height * scale))
    if (buffer.width !== width) buffer.width = width
    if (buffer.height !== height) buffer.height = height
    const point = inverse({ width, height }, pose)
    const img = c.createImageData(width, height)
    for (let i = 0; i < width * height; i++) {
      const at = point((i % width) + 0.5, Math.floor(i / width) + 0.5)
      if (!at) continue
      const { darkness, mist } = climate(time, at, region)
      const fog = mist * 0.37,
        night = darkness * 0.65 * (1 - fog),
        alpha = night + fog
      if (alpha > 0) {
        img.data[4 * i] = (8 * night + 185 * fog) / alpha
        img.data[4 * i + 1] = (17 * night + 207 * fog) / alpha
        img.data[4 * i + 2] = (46 * night + 215 * fog) / alpha
        img.data[4 * i + 3] = 255 * alpha
      }
    }
    c.putImageData(img, 0, 0)
    ctx.drawImage(buffer, 0, 0, size.width, size.height)
  }
}
