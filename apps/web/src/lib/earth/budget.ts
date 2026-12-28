export function pixelRatio(w: number, h: number, dpr: number) {
  return Math.min(dpr || 1, 2, Math.sqrt(2400000 / Math.max(1, w * h)))
}
export function frameInterval(cores: number, width: number) {
  if (cores > 0 && cores <= 4) return 1000 / 24
  return width <= 640 ? 1000 / 30 : 1000 / 60
}

// A software rasterizer competes with input and simulation on the CPU.
// Query once per context, retaining the normal budget if the driver is hidden.
const cpuContexts = new WeakMap<WebGLRenderingContext | WebGL2RenderingContext, boolean>()
export function cpuRendering(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const cached = cpuContexts.get(gl)
  if (cached !== undefined) return cached
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const cpu =
    !!info &&
    /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    )
  cpuContexts.set(gl, cpu)
  return cpu
}
