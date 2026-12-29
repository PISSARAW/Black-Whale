import { paint, type SkyOptions } from './archive-sky'

self.onmessage = ({ data }: MessageEvent<SkyOptions>) => {
  const sky = new OffscreenCanvas(1, 1)
  paint(sky, data)
  const image = sky.transferToImageBitmap()
  self.postMessage(image, { transfer: [image] })
}
