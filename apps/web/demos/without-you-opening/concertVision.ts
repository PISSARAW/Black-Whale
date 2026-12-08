import * as THREE from 'three'
import { buildConcertLandscape } from '../../src/lib/tour/concertLandscape'
import { ease, performer } from './cast'

function foregroundPetals() {
  const outline = new THREE.Shape()
  outline.moveTo(0, -0.083)
  outline.bezierCurveTo(-0.105, -0.035, -0.042, 0.11, 0.007, 0.074)
  outline.bezierCurveTo(0.069, 0.137, 0.089, -0.011, 0, -0.083)
  const petals = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(outline, 8),
    new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      opacity: 0.8,
      transparent: true,
      depthWrite: false,
    }),
    20,
  )
  petals.frustumCulled = false
  const warm = new THREE.Color(0xffd6cc)
  const ivory = new THREE.Color(0xfff4dd)
  for (let i = 0; i < petals.count; i++) petals.setColorAt(i, ivory.clone().lerp(warm, (i % 6) / 6))
  const pose = new THREE.Object3D()
  function move(t: number) {
    for (let i = 0; i < petals.count; i++) {
      const wind = t * (0.36 + 0.03 * (i % 4))
      pose.position.set(
        ((i * 1.81 + wind) % 9) - 4.5,
        0.81 + ((i * 0.72 + 18 - t * (0.22 + 0.014 * i)) % 2.33),
        -4.57 + ((i * 0.831) % 6),
      )
      pose.rotation.set(i * 1.82 + t * 1.67, i * 0.85 + t * 0.64, i + 0.6 * t)
      pose.scale.setScalar(0.4 + (i % 5) * 0.105)
      pose.updateMatrix()
      petals.setMatrixAt(i, pose.matrix)
    }
    petals.instanceMatrix.needsUpdate = true
  }
  return { petals, move }
}

export function concertVision() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xe7eedf)
  scene.fog = new THREE.FogExp2(0xd9e6df, 0.0035)
  const spec = { origin: [0, 0] as const, floor: 0, stageRise: 1.1 }
  const landscape = buildConcertLandscape(THREE, spec)
  const melody = performer({
    id: 'melody',
    position: [0, spec.stageRise + 0.026, 0],
    heading: Math.PI,
  })
  const flute = melody.root.getObjectByName('signature-flute')!
  const fill = new THREE.HemisphereLight(0xfff9f0, 0x7e8083, 1.26)
  const breeze = foregroundPetals()
  scene.add(landscape, melody.root, fill, breeze.petals)
  let clock = 0
  const petals = landscape.getObjectByName('concert-airborne-petals') as THREE.InstancedMesh<
    THREE.BufferGeometry,
    THREE.ShaderMaterial
  >
  petals.onBeforeRender = () => {
    petals.material.uniforms.uTime!.value = clock
    petals.material.uniforms.uOpacity!.value = petals.material.opacity
  }
  return {
    scene,
    melody,
    flute,
    frame(t: number, camera: THREE.PerspectiveCamera) {
      clock = t + 0.56
      breeze.move(clock)
      const move = ease(6.5, 10.5, t)
      camera.up.set(0, 1, 0)
      camera.position.set(-0.78 + 0.47 * move, 2.07 - 0.145 * move, -6.23 + 0.67 * move)
      camera.lookAt(0.02, 2.3 + 0.07 * move, 0.25)
      camera.fov = 51
      camera.far = 420
      camera.updateProjectionMatrix()
    },
  }
}

// Blend the two camera views in the same color space before the shot cuts back to the hall.
export function concertDissolve(renderer: THREE.WebGLRenderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const buffers = [0, 1].map(
    () => new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 2 }),
  )
  const uniforms = {
    uHall: { value: buffers[0]!.texture },
    uVision: { value: buffers[1]!.texture },
    uMix: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 uvToRead;
      void main() { uvToRead = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D uHall;
      uniform sampler2D uVision;
      uniform float uMix;
      varying vec2 uvToRead;
      void main() {
        gl_FragColor = mix(texture2D(uHall, uvToRead), texture2D(uVision, uvToRead), uMix);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  const scene = new THREE.Scene()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  scene.add(quad)
  const camera = new THREE.Camera()
  return (amount: number, draw: readonly [() => void, () => void]) => {
    for (const [index, render] of draw.entries()) {
      renderer.setRenderTarget(buffers[index]!)
      render()
    }
    renderer.setRenderTarget(null)
    uniforms.uMix.value = amount
    renderer.render(scene, camera)
  }
}
