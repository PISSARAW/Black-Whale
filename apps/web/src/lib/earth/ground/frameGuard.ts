import type { Region } from '../nature/region'

// A low-altitude preview can be resting when the globe worker finally
// delivers its elevation tiles. Redraw it once without restarting the camera.
export function frameGuard(canvas: HTMLCanvasElement, interval: number, region?: Region) {
  const climate = () =>
    region
      ? [
          region.night,
          region.rain,
          region.auto,
          region.auto ? Math.floor(region.elapsed * 2) : 0,
        ].join('/')
      : ''
  let weather = climate()
  let previous = -1,
    layers = region?.layers,
    clouds = region?.clouds,
    width = 0,
    height = 0
  function hasChanged(zoom: number) {
    return (
      previous !== zoom ||
      weather !== climate() ||
      layers !== region?.layers ||
      clouds !== region?.clouds ||
      width !== canvas.clientWidth ||
      height !== canvas.clientHeight
    )
  }
  return (
    time: { now: number; last: number; paused: boolean },
    view: { integrated: boolean; zoom: number; approachZoom: number },
  ) => {
    if (document.hidden || time.paused) return true
    const changed = hasChanged(view.zoom)
    weather = climate()
    previous = view.zoom
    layers = region?.layers
    clouds = region?.clouds
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (changed || view.zoom !== view.approachZoom) return false
    if (view.integrated && view.zoom < 40) return true
    return time.now - time.last < interval - 1
  }
}
