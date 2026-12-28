import { extent, type Mosaic } from './tiles'
import fragment from './globe.glsl?raw'
import type { Layers } from './landscape'
import type { Pose, Size } from '../types'
import { radius } from '../projection-scale'
import { cpuRendering, pixelRatio } from '../budget'
const vertex = `#version 300 es
void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(p*2.-1.,0.,1.);
}`
function shader(gl: WebGL2RenderingContext, kind: number, text: string) {
  const obj = gl.createShader(kind)!
  gl.shaderSource(obj, text.trim())
  gl.compileShader(obj)
  if (!gl.getShaderParameter(obj, gl.COMPILE_STATUS))
    throw Error(gl.getShaderInfoLog(obj) ?? 'shader')
  return obj
}
export function gpu(world: Layers) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false })
  if (!context) return
  const gl = context
  const cpu = cpuRendering(gl)
  const program = gl.createProgram()!
  for (const s of [
    shader(gl, gl.VERTEX_SHADER, vertex),
    shader(gl, gl.FRAGMENT_SHADER, fragment),
  ]) {
    gl.attachShader(program, s)
    gl.deleteShader(s)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Terrain program')
  gl.useProgram(program)
  const textures: WebGLTexture[] = []
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  function upload(name: string, outer: boolean, cloud: boolean) {
    const tile = outer && world.outer ? world.outer : world.local
    const texture = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE0 + textures.length)
    gl.uniform1i(uniform(name), textures.length)
    textures.push(texture)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      cloud ? gl.R8 : gl.RGBA8,
      tile.width,
      tile.height,
      0,
      cloud ? gl.RED : gl.RGBA,
      gl.UNSIGNED_BYTE,
      cloud ? tile.clouds : tile.rgba,
    )
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  upload('innerMap', false, false)
  upload('outerMap', true, false)
  upload('innerCloud', false, true)
  upload('outerCloud', true, true)
  const { start, end } = world.box ?? { start: [0, 0], end: [1, 1] }
  gl.uniform4f(uniform('box'), start[0], start[1], end[0] - start[0], end[1] - start[1])
  gl.uniform1i(uniform('nested'), Number(!!world.outer))
  const detail = gl.createTexture()!
  gl.activeTexture(gl.TEXTURE0 + textures.length)
  gl.uniform1i(uniform('detailMap'), textures.length)
  textures.push(detail)
  gl.bindTexture(gl.TEXTURE_2D, detail)
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, extent, extent)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
  let previous = 0
  return {
    detail({ pixels, at }: Mosaic) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, extent, extent, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
      gl.uniform3f(uniform('detailBox'), at.x, at.y, at.n)
    },
    draw(p: Pose, size: Size, options: { cloud: boolean; time: number }) {
      if (gl.isContextLost()) return
      const now = performance.now()
      const budget = cpu ? 180000 : now - previous < 180 ? 520000 : 1700000
      previous = now
      const scale = Math.min(
        pixelRatio(size.width, size.height, devicePixelRatio),
        Math.sqrt(budget / (size.width * size.height)),
      )
      const w = Math.max(1, Math.round(size.width * scale)),
        h = Math.max(1, Math.round(size.height * scale))
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uniform('size'), w, h)
      gl.uniform2f(uniform('center'), p.x, p.y)
      gl.uniform1f(uniform('r'), radius({ width: w, height: h }, p))
      gl.uniform1f(uniform('zoom'), p.zoom)
      gl.uniform1f(uniform('clockTime'), options.time)
      gl.uniform1i(uniform('cloud'), Number(options.cloud))
      gl.uniform1i(uniform('flatMap'), Number(p.flat))
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      return canvas
    },
    destroy() {
      for (const texture of textures) gl.deleteTexture(texture)
      gl.deleteProgram(program)
    },
  }
}
