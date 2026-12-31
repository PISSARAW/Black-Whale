import type { WebGLRenderer } from 'three'

interface Sample {
  interval: number
  work: number
  calls: number
  triangles: number
  geometries: number
  textures: number
  prediction?: boolean
  predictionRefreshed?: boolean
  gpuMs?: number
}
const LIMIT = 40000
export function installFrameProbe() {
  const original = requestAnimationFrame.bind(window)
  const ids = new WeakMap<FrameRequestCallback, number>()
  let sequence = 0,
    active = 0,
    render = 0,
    previous = 0
  let renderTime: number | null = null
  let enabled = false
  let renderer: WebGLRenderer | null = null
  let samples: Sample[] = []
  let droppedSamples = 0
  let gpuSupported = false
  let gpuDisjoint = 0
  let gpuTiming = false
  let prediction = false
  let predictionRefreshed = false
  const pending: Array<{ query: WebGLQuery; sample: Sample }> = []
  let callbacks: Record<number, { name: string; count: number; total: number; max: number }> = {}
  type Timing = { gl: WebGL2RenderingContext; elapsed: number; query: WebGLQuery }
  function pollTimers(gl: WebGL2RenderingContext, disjointFlag: number) {
    const disjoint = gl.getParameter(disjointFlag)
    if (disjoint) gpuDisjoint++
    while (
      pending.length &&
      (disjoint || gl.getQueryParameter(pending[0].query, gl.QUERY_RESULT_AVAILABLE))
    ) {
      const held = pending.shift()!
      if (!disjoint) held.sample.gpuMs = gl.getQueryParameter(held.query, gl.QUERY_RESULT) / 1e6
      gl.deleteQuery(held.query)
    }
  }
  function startTimer(id: number): Timing | undefined {
    if (!gpuTiming || id !== render) return
    const gl = renderer?.getContext()
    if (!(gl instanceof WebGL2RenderingContext)) return
    const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
    if (!timer) return
    gpuSupported = true
    pollTimers(gl, timer.GPU_DISJOINT_EXT)
    if (!enabled || pending.length >= 8) return
    const query = gl.createQuery()
    if (!query) return
    gl.beginQuery(timer.TIME_ELAPSED_EXT, query)
    return { gl, query, elapsed: timer.TIME_ELAPSED_EXT }
  }
  function recordCallback(id: number, callback: FrameRequestCallback, work: number) {
    const row = (callbacks[id] ??= {
      name: callback.name || `callback-${id}`,
      count: 0,
      total: 0,
      max: 0,
    })
    row.count++
    row.total += work
    row.max = Math.max(row.max, work)
  }
  function recordRender(now: number, work: number, timing: Timing | undefined) {
    if (!renderer) return
    if (samples.length >= LIMIT) {
      droppedSamples++
      if (timing) timing.gl.deleteQuery(timing.query)
      return
    }
    if (previous) {
      const sample = {
        interval: now - previous,
        work,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        prediction,
        predictionRefreshed,
      }
      samples.push(sample)
      if (timing) pending.push({ query: timing.query, sample })
    } else if (timing) timing.gl.deleteQuery(timing.query)
    previous = now
  }
  window.requestAnimationFrame = (callback) => {
    if (!ids.has(callback)) ids.set(callback, ++sequence)
    const id = ids.get(callback)!
    return original((now) => {
      active = id
      const start = performance.now()
      if (id === render) {
        renderer?.info.reset()
        prediction = false
        predictionRefreshed = false
      }
      const timing = startTimer(id)
      callback(renderTime ?? now)
      if (timing) timing.gl.endQuery(timing.elapsed)
      const work = performance.now() - start
      if (enabled) {
        recordCallback(id, callback, work)
        if (id === render && renderer) recordRender(now, work, timing)
      }
      active = 0
    })
  }
  return {
    gpuTiming(value: boolean) {
      gpuTiming = value
    },
    draw(current: WebGLRenderer) {
      renderer = current
      renderer.info.autoReset = false
      render = active
    },
    drawPrediction() {
      prediction = true
    },
    refreshPrediction() {
      predictionRefreshed = true
    },
    freezeTime(value: number) {
      renderTime = value
    },
    reset() {
      renderTime = null
      samples = []
      droppedSamples = 0
      callbacks = {}
      gpuDisjoint = 0
      previous = 0
      enabled = true
    },
    stop() {
      enabled = false
    },
    result() {
      return {
        samples: samples.slice(),
        droppedSamples,
        callbacks,
        renderCallback: render,
        gpuSupported,
        gpuTiming,
        gpuDisjoint,
        resolution: renderer ? [renderer.domElement.width, renderer.domElement.height] : [],
        pixelRatio: renderer?.getPixelRatio() ?? 0,
        renderer: rendererName(renderer),
      }
    },
  }
}
function rendererName(renderer: WebGLRenderer | null) {
  const gl = renderer?.getContext()
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  return gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'unknown'
}
