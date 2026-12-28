import { vector, type LayerMode } from '../styles/modes'
import { quality, renderScale } from './quality'
import { address, requests, type Mosaic } from './tiles'
import { region } from './region'
import { gpu } from './gpu'
import { preview } from './preview'
import type { Layers } from './landscape'
import type { Atlas, Pose, Size } from '../types'
export type { LayerMode } from '../styles/modes'
type Frame = {
  ready?: Layers
  token: number
  width: number
  height: number
  pixels: Uint8ClampedArray<ArrayBuffer>
}
export function nature(atlas: Atlas, refresh: () => void, failed: () => void) {
  let worker: Worker | undefined,
    ready = false,
    busy = false,
    closed = false
  let token = 0,
    timer = 0
  let mode: LayerMode = 'clouds'
  region(atlas).clouds = true
  let current: HTMLCanvasElement | undefined
  let live: ReturnType<typeof gpu>
  let quick: ReturnType<typeof preview> | undefined
  const stream = requests((tiles) => worker?.postMessage({ tiles }))
  let level: number | undefined
  function refine() {
    if (!live || !last) return
    if (document.hidden || vector(mode)) {
      stream.view()
      return
    }
    const tile = address(last.pose, last.size, level)
    level = tile?.n
    stream.view(tile)
  }
  let fine = false
  let last: { pose: Pose; size: Size } | undefined
  const buffer = document.createElement('canvas')
  const budget = quality(matchMedia('(max-width: 640px)').matches, navigator.hardwareConcurrency)
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  function stop() {
    window.clearTimeout(timer)
    worker?.terminate()
    worker = undefined
    current = undefined
    live?.destroy()
    live = undefined
    quick = undefined
  }
  function fallback() {
    stop()
    if (!closed) failed()
  }
  function animate(zoom: number) {
    refresh()
    if (!calm.matches && mode === 'clouds' && zoom < 31) schedule(450)
  }
  function resolution(size: Size) {
    return renderScale(size, fine ? budget.pixels : 210000, fine ? devicePixelRatio : 1)
  }
  function send() {
    if (!worker || !ready || busy || !last || document.hidden || vector(mode)) return
    if (live) {
      animate(last.pose.zoom)
      return
    }
    const { size, pose } = last
    const scale = resolution(size)
    const width = Math.max(1, Math.round(size.width * scale)),
      height = Math.max(1, Math.round(size.height * scale))
    busy = true
    worker.postMessage({
      token,
      pose,
      width,
      height,
      clouds: mode === 'clouds',
      time: calm.matches ? 0 : performance.now() / 500,
    })
  }
  function schedule(delay: number) {
    window.clearTimeout(timer)
    timer = window.setTimeout(send, delay)
  }
  function prepare(layers: Layers) {
    region(atlas).layers = layers
    quick = preview(layers)
    try {
      live = gpu(layers)
    } catch {
      live = undefined
    }
    ready = true
    refine()
    refresh()
    schedule(0)
  }
  function receive({ data }: MessageEvent<Frame | { mosaic: Mosaic } | { draft: Layers }>) {
    if (closed) return
    if ('draft' in data) {
      if (!ready) {
        quick = preview(data.draft)
        refresh()
      }
      return
    }
    if ('mosaic' in data) {
      if (live && stream.receive(data.mosaic.at)) {
        live.detail(data.mosaic)
        refresh()
      }
      return
    }
    if (data.ready) {
      prepare(data.ready)
      return
    }
    paintFrame(data)
  }
  function paintFrame(data: Frame) {
    busy = false
    if (document.hidden) return
    if (token !== data.token) {
      schedule(30)
      return
    }
    const context = buffer.getContext('2d')
    if (!context) return fallback()
    if (buffer.width !== data.width) buffer.width = data.width
    if (buffer.height !== data.height) buffer.height = data.height
    context.putImageData(new ImageData(data.pixels, data.width, data.height), 0, 0)
    current = buffer

    refresh()
    if (!fine) {
      fine = true
      schedule(90)
    } else if (!calm.matches && mode === 'clouds') schedule(1800)
  }
  function init() {
    try {
      worker = new Worker(new URL('./terrain.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = receive
      worker.onerror = fallback
      worker.onmessageerror = fallback
      worker.postMessage({
        atlas: { ...atlas, directory: undefined, pins: [] },
        resolution: budget.width,
      })
    } catch {
      queueMicrotask(fallback)
    }
  }
  function invalidate() {
    current = undefined
    fine = false
    token++
    schedule(live ? 450 : 60)
  }
  if (atlas.patches.length) init()
  const resume = () => {
    refine()
    if (document.hidden) window.clearTimeout(timer)
    else schedule(0)
  }
  document.addEventListener('visibilitychange', resume)
  return {
    get image() {
      return !vector(mode) && !!(current || quick)
    },
    draw(ctx: CanvasRenderingContext2D, pose: Pose, size: Size) {
      if (vector(mode)) return
      if (live) {
        const surface = live.draw(pose, size, {
          cloud: mode === 'clouds',
          time: calm.matches ? 0 : performance.now() / 1000,
        })
        if (surface) {
          ctx.drawImage(surface, 0, 0, size.width, size.height)
          return
        }
        live.destroy()
        live = undefined
        schedule(0)
      }
      const image = current ?? quick?.(pose, size)
      if (image) ctx.drawImage(image, 0, 0, size.width, size.height)
    },
    view(pose: Pose, size: Size) {
      region(atlas).flat = pose.flat
      last = { pose, size }
      refine()
      invalidate()
    },
    mode(value: LayerMode) {
      if (mode === value) return
      mode = value
      refine()
      region(atlas).clouds = mode === 'clouds'
      current = undefined
      invalidate()
      refresh()
    },
    destroy() {
      closed = true
      stop()
      document.removeEventListener('visibilitychange', resume)
    },
  }
}
