import { describe, expect, it, vi } from 'vitest'
import { DepthTexture, PerspectiveCamera, WebGLRenderTarget } from 'three'
import {
  OCCLUSION_BIAS,
  OCCLUSION_REACH,
  OCCLUSION_RADIUS,
  OCCLUSION_STRENGTH,
  createOcclusionPass,
  occlusionFrame,
  occlusionUniforms,
  projectionScale,
} from './ambientOcclusion'

describe('the occlusion pass', () => {
  it('measures its disc in metres of ship, not in pixels', () => {
    const wide = new PerspectiveCamera(90, 1, 0.1, 500)
    wide.updateProjectionMatrix()
    const narrow = new PerspectiveCamera(45, 1, 0.1, 500)
    narrow.updateProjectionMatrix()

    // At 90° the frustum is exactly as tall as it is deep, so one metre at one
    // metre covers half the frame: 0.5 in uv.
    expect(projectionScale(wide)[1]).toBeCloseTo(0.5)
    // A narrower lens magnifies, so the same half-metre corner covers more of
    // the screen and the disc has to grow with it.
    expect(projectionScale(narrow)[1]).toBeGreaterThan(projectionScale(wide)[1])
  })

  it('scales the disc separately across and up, so uv being unsquare cannot bend it', () => {
    const camera = new PerspectiveCamera(60, 16 / 9, 0.1, 500)
    camera.updateProjectionMatrix()
    const [across, up] = projectionScale(camera)

    expect(across).toBeCloseTo(up / (16 / 9))
  })

  it('starts from the tuned constants, so a test can hold what the walk spends', () => {
    const uniforms = occlusionUniforms()

    expect(uniforms.uRadius.value).toBe(OCCLUSION_RADIUS)
    expect(uniforms.uStrength.value).toBe(OCCLUSION_STRENGTH)
    expect(uniforms.uBias.value).toBe(OCCLUSION_BIAS)
    expect(uniforms.uReach.value).toBe(OCCLUSION_REACH)
    // Handed in at build time and per frame respectively: neither has a
    // sensible value before there is a scene.
    expect(uniforms.tDepth.value).toBeNull()
    expect(uniforms.uInverseProjection.value).toBeNull()
  })

  it('reads depth from the composer buffer that owns the current frame', () => {
    const camera = new PerspectiveCamera(60, 2, 0.1, 500)
    camera.updateProjectionMatrix()
    const first = new WebGLRenderTarget(800, 400)
    const second = new WebGLRenderTarget(320, 200)
    first.depthTexture = new DepthTexture(800, 400)
    second.depthTexture = new DepthTexture(320, 200)

    const firstFrame = occlusionFrame(camera, first)
    const secondFrame = occlusionFrame(camera, second)

    expect(firstFrame.depth).toBe(first.depthTexture)
    expect(secondFrame.depth).toBe(second.depthTexture)
    expect(secondFrame.depth).not.toBe(firstFrame.depth)
    expect(firstFrame.texel).toEqual([1 / 800, 1 / 400])
    expect(secondFrame.texel).toEqual([1 / 320, 1 / 200])

    first.dispose()
    second.dispose()
  })

  it('draws the latest depth texture to the requested buffer after a resize', async () => {
    const camera = new PerspectiveCamera(65, 1, 0.1, 500)
    const pass = await createOcclusionPass({ camera, ssgi: false })
    const renderer = { setRenderTarget: vi.fn(), render: vi.fn() }
    const read = new WebGLRenderTarget(240, 160)
    const write = new WebGLRenderTarget(120, 80)
    for (const [source, target] of [
      [read, write],
      [write, read],
    ]) {
      source.depthTexture = new DepthTexture(source.width, source.height)
      pass.render(renderer as unknown as import('three').WebGLRenderer, target, source, 0.01, true)
      expect(renderer.setRenderTarget).toHaveBeenLastCalledWith(target)
      expect(pass.uniforms.tDepth.value).toBe(source.depthTexture)
      expect(pass.uniforms.uTexel.value).toEqual([1 / source.width, 1 / source.height])
    }
    expect(renderer.render).toHaveBeenCalledTimes(2)
    pass.dispose()
    read.dispose()
    write.dispose()
  })

  it('looks no further than the fog does', () => {
    // A hall on this ship is a hundred metres long and closes well before then.
    // Occlusion applied out there would be darkening haze, not steel.
    expect(OCCLUSION_REACH).toBeLessThan(50)
    // And it looks for junctions rather than for whole walls.
    expect(OCCLUSION_RADIUS).toBeLessThan(1)
  })
})
