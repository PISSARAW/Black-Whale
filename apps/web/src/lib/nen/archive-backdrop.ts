import type { SkyOptions } from './archive-sky'

export function backdrop(canvas: HTMLCanvasElement, settings: Pick<SkyOptions, 'preset' | 'full'>) {
  let width = 0,
    height = 0,
    timer = 0
  let worker: Worker | undefined
  let last = '',
    busy = '',
    disposed = false
  const cache = new Map<string, ImageBitmap>()
  const display = (image: ImageBitmap) => {
    canvas.width = image.width
    canvas.height = image.height
    canvas.getContext('2d')?.drawImage(image, 0, 0)
  }
  function fallback() {
    worker?.terminate()
    worker = undefined
    busy = ''
    last = ''
    schedule()
  }
  if (typeof OffscreenCanvas !== 'undefined' && typeof Worker !== 'undefined') {
    try {
      worker = new Worker(new URL('./archive-sky.worker.ts', import.meta.url), { type: 'module' })
      worker.onerror = fallback
      worker.onmessage = ({ data }: MessageEvent<ImageBitmap>) => {
        if (disposed) {
          data.close()
          return
        }
        if (cache.size >= 4) {
          const key = cache.keys().next().value
          if (key) {
            cache.get(key)?.close()
            cache.delete(key)
          }
        }
        cache.set(busy, data)
        if (busy === last) display(data)
        busy = ''
        if (!cache.has(last)) schedule()
      }
    } catch {
      fallback()
    }
  }
  function schedule() {
    clearTimeout(timer)
    timer = window.setTimeout(draw, 24)
  }
  function current(key: string) {
    return key === last && (cache.has(key) || busy === key)
  }
  async function draw() {
    if (disposed) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!(width * height)) return
    const options = { ...settings, width, height, pixelRatio: window.devicePixelRatio || 1 }
    const key = JSON.stringify(options)
    if (current(key)) return
    last = key
    const image = cache.get(key)
    if (image) {
      display(image)
      return
    }
    if (busy) return
    if (worker) {
      busy = key
      worker.postMessage(options)
      return
    }
    const { paint } = await import('./archive-sky')
    if (!disposed && last === key) paint(canvas, options)
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(canvas)
  return {
    update(value: typeof settings) {
      settings = value
      schedule()
    },
    destroy() {
      disposed = true
      clearTimeout(timer)
      observer.disconnect()
      worker?.terminate()
      cache.forEach((image) => image.close())
    },
  }
}
