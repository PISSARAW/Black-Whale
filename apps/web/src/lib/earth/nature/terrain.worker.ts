import { tileCache, type Address } from './tiles'
let cache: ReturnType<typeof tileCache> | undefined
import type { Atlas } from '../types'
import { layers, type Layers } from './landscape'
import { render, type RequestFrame } from './render'
let world: Layers | undefined
self.onmessage = ({
  data,
}: MessageEvent<{ atlas: Atlas; resolution: number } | RequestFrame | { tiles: Address }>) => {
  if ('atlas' in data) {
    if (data.resolution > 192) self.postMessage({ draft: layers(data.atlas, 160) })
    world = layers(data.atlas, data.resolution)
    cache = tileCache(world)
    self.postMessage({ ready: world })
    return
  }
  if (!world) return
  if ('tiles' in data) {
    const mosaic = cache!.mosaic(data.tiles)
    self.postMessage({ mosaic }, { transfer: [mosaic.pixels.buffer] })
    return
  }
  const pixels = render(world, data)
  self.postMessage(
    { token: data.token, width: data.width, height: data.height, pixels },
    { transfer: [pixels.buffer] },
  )
}
