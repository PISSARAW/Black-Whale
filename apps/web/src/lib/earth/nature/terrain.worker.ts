import type { Atlas } from '../types'
import { layers, type Layers } from './landscape'
import { render, type RequestFrame } from './render'
let world: Layers | undefined
self.onmessage = ({ data }: MessageEvent<{ atlas: Atlas; resolution: number } | RequestFrame>) => {
  if ('atlas' in data) {
    world = layers(data.atlas, data.resolution)
    self.postMessage({ ready: world })
    return
  }
  if (!world) return
  const pixels = render(world, data)
  self.postMessage(
    { token: data.token, width: data.width, height: data.height, pixels },
    { transfer: [pixels.buffer] },
  )
}
