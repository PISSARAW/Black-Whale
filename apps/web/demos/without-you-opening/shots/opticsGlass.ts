import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

const shader = {
  name: 'SmokedBanquetWindow',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    silvering: { value: 1 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 projected;
    varying vec2 surface;
    void main() {
      surface = uv;
      projected = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float silvering;
    varying vec4 projected;
    varying vec2 surface;
    void main() {
      vec3 room = texture2DProj(tDiffuse, projected).rgb;
      float silver = 1.0 - smoothstep(.42, .97, surface.x);
      float bevel = smoothstep(.015, .063, min(surface.x, 1.0 - surface.x));
      vec3 light = room * vec3(.53, .75, .90) + vec3(.018, .027, .039);
      gl_FragColor = vec4(light * (.62 + .38 * bevel), .12 + .82 * silver * silvering);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

export function smokedWindow(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  mark: {
    at: THREE.Vector3
    yaw: number
    width: number
    height: number
  },
) {
  const { at, yaw, width, height } = mark
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const panel = new Reflector(new THREE.PlaneGeometry(width, height), {
    shader,
    textureWidth: Math.round(size.x * 0.73),
    textureHeight: Math.round(size.y * 0.73),
    clipBias: 0.002,
    multisample: 0,
  })
  const material = panel.material as THREE.ShaderMaterial
  material.transparent = true
  material.depthWrite = false
  const root = new THREE.Group()
  root.position.copy(at)
  root.rotation.y = yaw
  root.add(panel)
  const metal = new THREE.MeshStandardMaterial({ color: 0x554038, roughness: 0.5, metalness: 0.52 })
  for (const edge of [-1, 1]) {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.067, height + 0.116, 0.088), metal)
    upright.position.x = edge * (width / 2 + 0.027)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.075, 0.09), metal)
    rail.position.y = edge * (height / 2 + 0.033)
    root.add(upright, rail)
  }
  scene.add(root)
  return (amount: number) => {
    material.uniforms.silvering!.value = amount
  }
}
