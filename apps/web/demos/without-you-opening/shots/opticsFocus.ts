import * as THREE from 'three'

type Lens = { near: number; far: number; split?: number; aperture?: number; farAperture?: number }

const soften = /* glsl */ `
  varying vec2 screenUv;
  uniform sampler2D imageMap, depthMap;
  uniform vec2 pixels, clip;
  uniform vec4 lens;
  uniform float farAperture;
  #include <common>
  #include <packing>

  float distanceAt(vec2 uv) {
    return -perspectiveDepthToViewZ(texture2D(depthMap, uv).r, clip.x, clip.y);
  }

  void main() {
    float through = smoothstep(lens.z - .004, lens.z + .004, screenUv.x);
    float point = mix(lens.x, lens.y, through);
    float depth = distanceAt(screenUv);
    float blur = mix(lens.w, farAperture, through);
    float radius = min(blur, abs(1.0 / depth - 1.0 / point) * blur * point * .88);
    vec3 color = texture2D(imageMap, screenUv).rgb;
    if (radius > .35) {
      float total = 1.0;
      for (int i = 0; i < 20; i++) {
        float step = float(i) + .5;
        vec2 direction = vec2(cos(2.39996 * step), sin(2.39996 * step));
        vec2 tap = screenUv + direction * sqrt(step / 20.0) * radius / pixels;
        float sampleDepth = distanceAt(tap);
        float weight = sampleDepth < depth * .75 ? .36 : 1.0;
        color += texture2D(imageMap, tap).rgb * weight;
        total += weight;
      }
      color /= total;
    }
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function opticsFocus(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const pixels = renderer.getDrawingBufferSize(new THREE.Vector2())
  const target = new THREE.WebGLRenderTarget(pixels.x, pixels.y, { type: THREE.HalfFloatType })
  target.depthTexture = new THREE.DepthTexture(pixels.x, pixels.y, THREE.UnsignedIntType)
  const uniforms = {
    imageMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixels: { value: pixels },
    clip: { value: new THREE.Vector2(camera.near, camera.far) },
    lens: { value: new THREE.Vector4() },
    farAperture: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 screenUv; void main() { screenUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: soften,
    depthTest: false,
    depthWrite: false,
  })
  const composite = new THREE.Scene()
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  plane.frustumCulled = false
  composite.add(plane)
  const screen = new THREE.Camera()
  return (scene: THREE.Scene, lens: Lens) => {
    const previous = renderer.getRenderTarget()
    uniforms.clip.value.set(camera.near, camera.far)
    const aperture = lens.aperture ?? 31
    uniforms.lens.value.set(lens.near, lens.far, lens.split ?? 0.5, (aperture * pixels.x) / 1920)
    uniforms.farAperture.value = ((lens.farAperture ?? aperture) * pixels.x) / 1920
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(previous)
    renderer.render(composite, screen)
  }
}

export function focusDistance(camera: THREE.PerspectiveCamera, object: THREE.Object3D) {
  camera.updateMatrixWorld(true)
  return -object.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse).z
}
