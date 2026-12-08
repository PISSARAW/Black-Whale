import {
  DepthTexture,
  HalfFloatType,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import type { PerspectiveCamera, WebGLRenderer } from 'three'
import type { VictoryContext } from './types'
import { INK_PRINT_GLSL } from './bashoInk'

export type VictoryInk = { amount: number; heat: number; splash: number; point: Vector2 }

export type VictoryFilmGrade = 'monochrome' | 'carmine'

export interface VictoryFilmFocus {
  distance: number
  aperture: number
  age: number
  ink?: VictoryInk
  grade?: VictoryFilmGrade
}

export function focusVictoryFilm(
  context: VictoryContext,
  point: Vector3,
  options: { aperture: number; ink?: VictoryInk; grade?: VictoryFilmGrade },
) {
  const { age, camera, scene } = context
  const forward = camera.getWorldDirection(new Vector3())
  const previous = scene.userData.victoryFilmFocus
  scene.userData.victoryFilmFocus = {
    distance: Math.max(camera.near, point.clone().sub(camera.position).dot(forward)),
    ...options,
    age,
  } satisfies VictoryFilmFocus
  context.defer(() => {
    if (previous === undefined) delete scene.userData.victoryFilmFocus
    else scene.userData.victoryFilmFocus = previous
  })
}

export function createVictoryFilmLens(renderer: WebGLRenderer) {
  const target = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    depthTexture: new DepthTexture(1, 1),
  })
  const size = new Vector2()
  const uniforms = {
    plate: { value: target.texture },
    depth: { value: target.depthTexture },
    resolution: { value: size },
    nearClip: { value: 0.1 },
    farClip: { value: 100 },
    focus: { value: 3 },
    aperture: { value: 0 },
    grainTime: { value: 0 },
    grade: { value: 0 },
    inkAmount: { value: 0 },
    inkHeat: { value: 0 },
    inkSplash: { value: 0 },
    inkOrigin: { value: new Vector2() },
  }
  const material = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      varying vec2 plateUv;
      void main() {
        plateUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 plateUv;
      uniform sampler2D plate;
      uniform sampler2D depth;
      uniform vec2 resolution;
      uniform float nearClip, farClip, focus, aperture, grainTime;
      uniform float grade;
      #include <packing>
      ${INK_PRINT_GLSL}
      void main() {
        vec2 uv = plateUv;
        float metres = -perspectiveDepthToViewZ(texture2D(depth, uv).r, nearClip, farClip);
        float separation = abs(metres - focus) / max(metres, 0.1);
        float radius = smoothstep(0.035, 0.68, separation) * aperture;
        vec3 colour = texture2D(plate, uv).rgb;
        if (radius > 0.7) {
          vec3 blur = colour * 2.0;
          vec2 stepSize = radius / resolution;
          for (int tap = 0; tap < 8; tap++) {
            float angle = float(tap) * 0.785398;
            vec2 offset = vec2(cos(angle), sin(angle)) * stepSize;
            blur += texture2D(plate, uv + offset).rgb;
            blur += texture2D(plate, uv + offset * 0.47).rgb;
          }
          colour = blur / 18.0;
        }
        float vignette = smoothstep(0.23, 0.76, length((uv - 0.5) * vec2(1.0, 0.75)));
        float luma = dot(colour, vec3(0.2126, 0.7152, 0.0722));
        colour = mix(vec3(luma), colour, 0.88);
        colour /= 1.0 + max(0.0, luma - 0.65) * 0.56;
        colour *= vec3(1.035, 0.985, 1.015) * (1.0 - vignette * 0.30);
        float seed = fract(sin(dot(gl_FragCoord.xy + grainTime, vec2(12.9898, 78.233))) * 43758.5453);
        colour += (seed - 0.5) * 0.014 * smoothstep(0.01, 0.24, luma);
        if (grade == 1.0) {
          float silver = dot(colour, vec3(0.299, 0.587, 0.114));
          colour = vec3(0.013 + 0.94 * pow(clamp(silver, 0.0, 1.0), 0.83));
        } else if (grade == 2.0) {
          colour *= vec3(1.17, 0.94, 0.98);
          colour += vec3(0.026, 0.002, 0.009) * vignette;
        }
        if (inkAmount > 0.0) colour = inkPrint(colour, uv, metres);
        gl_FragColor = vec4(max(colour, 0.0), 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  const geometry = new PlaneGeometry(2, 2)
  const quad = new Mesh(geometry, material)
  quad.frustumCulled = false
  const screen = new Scene()
  screen.add(quad)
  const screenCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  function applyGrade(lens: VictoryFilmFocus) {
    uniforms.grade.value = lens.grade === 'monochrome' ? 1 : lens.grade === 'carmine' ? 2 : 0
    uniforms.inkAmount.value = lens.ink?.amount ?? 0
    uniforms.inkHeat.value = lens.ink?.heat ?? 0
    uniforms.inkSplash.value = lens.ink?.splash ?? 0
    if (lens.ink) uniforms.inkOrigin.value.copy(lens.ink.point)
  }
  return {
    render(scene: Scene, camera: PerspectiveCamera, lens: VictoryFilmFocus) {
      renderer.getDrawingBufferSize(size)
      if (size.x !== target.width || size.y !== target.height) target.setSize(size.x, size.y)
      uniforms.nearClip.value = camera.near
      uniforms.farClip.value = camera.far
      uniforms.focus.value = lens.distance
      uniforms.aperture.value = (lens.aperture * size.y) / 1080
      uniforms.grainTime.value = Math.floor(lens.age * 0.5)
      applyGrade(lens)
      const previous = renderer.getRenderTarget()
      try {
        renderer.setRenderTarget(target)
        renderer.clear()
        renderer.render(scene, camera)
      } finally {
        renderer.setRenderTarget(previous)
      }
      renderer.render(screen, screenCamera)
    },
    dispose() {
      target.dispose()
      material.dispose()
      geometry.dispose()
    },
  }
}
