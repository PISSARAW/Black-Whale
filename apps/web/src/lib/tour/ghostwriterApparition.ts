import type * as Three from 'three'
import type { HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'

/** Camera-facing sculpt of the presence that takes over the writer's hand. */
export function buildGhostwriterApparition(THREE: typeof Three, glow: HumanFigureBuild['glow']) {
  const root = new THREE.Group()
  const sphere = new THREE.SphereGeometry(1, 24, 16)

  const volume = (
    colour: number,
    position: [number, number, number],
    { scale, tilt = 0 }: { scale: [number, number, number]; tilt?: number },
  ) => {
    const mesh = new THREE.Mesh(sphere, glow(colour, 1))
    mesh.position.set(...position)
    mesh.scale.set(...scale)
    mesh.rotation.z = tilt
    root.add(mesh)
    return mesh
  }
  const contour = (colour: number, depth: number, draw: (shape: Three.Shape) => void) => {
    const shape = new THREE.Shape()
    draw(shape)
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 20), glow(colour, 1))
    mesh.position.z = depth
    root.add(mesh)
    return mesh
  }

  contour(0x9581be, 0.02, (shape) => {
    shape.moveTo(0, 0.99)
    shape.bezierCurveTo(-0.33, 1.08, -0.65, 1.02, -0.75, 0.72)
    shape.bezierCurveTo(-0.96, 0.56, -1.02, 0.12, -0.94, -0.43)
    shape.bezierCurveTo(-0.9, -0.92, -0.47, -1.3, -0.08, -1.72)
    shape.bezierCurveTo(0.1, -1.36, 0.75, -1.18, 0.91, -0.63)
    shape.bezierCurveTo(1.09, -0.06, 0.94, 0.48, 0.76, 0.72)
    shape.bezierCurveTo(0.58, 1.0, 0.32, 1.12, 0, 0.99)
  })
  for (const side of [-1, 1]) {
    const cheek = contour(0xb7a2d4, 0.09, (shape) => {
      shape.moveTo(0.67, 0.48)
      shape.bezierCurveTo(1.12, 0.2, 0.94, -0.44, 0.82, -0.68)
      shape.bezierCurveTo(0.66, -1.1, 0.29, -1.2, 0.14, -1.54)
      shape.bezierCurveTo(0.2, -1.04, 0.47, -0.6, 0.37, -0.28)
      shape.bezierCurveTo(0.38, 0.04, 0.65, 0.18, 0.67, 0.48)
    })
    cheek.scale.x = side
    volume(0x51436e, [side * 0.4, 0.6, 0.13], { scale: [0.38, 0.31, 0.105], tilt: side * -0.35 })
    volume(0xa291ca, [side * 0.413, 0.64, 0.214], {
      scale: [0.335, 0.248, 0.055],
      tilt: side * -0.42,
    })
    const crease = contour(0x746095, 0.101, (shape) => {
      shape.moveTo(0.74, 0.26)
      shape.quadraticCurveTo(0.55, -0.11, 0.62, -0.37)
      shape.quadraticCurveTo(0.67, -0.68, 0.48, -0.95)
      shape.quadraticCurveTo(0.73, -0.74, 0.69, -0.36)
      shape.quadraticCurveTo(0.61, -0.07, 0.74, 0.26)
    })
    crease.scale.x = side
  }
  contour(0x584573, 0.33, (shape) => {
    shape.moveTo(-0.65, 0.18)
    shape.bezierCurveTo(-0.4, 0.04, -0.3, 0.52, -0.13, 0.31)
    shape.quadraticCurveTo(0, 0.1, 0.13, 0.31)
    shape.bezierCurveTo(0.3, 0.52, 0.4, 0.04, 0.65, 0.18)
    shape.bezierCurveTo(0.43, -0.39, 0.31, -0.68, 0, -0.73)
    shape.bezierCurveTo(-0.31, -0.68, -0.43, -0.39, -0.65, 0.18)
  })
  volume(0x2d233b, [0, -0.18, 0.36], { scale: [0.48, 0.42, 0.042] })
  volume(0x526653, [0, -0.23, 0.406], { scale: [0.3, 0.15, 0.018] })
  for (let i = -4; i <= 4; i += 1) {
    const edge = Math.abs(i) / 4
    const enamel = edge < 0.75 ? 0xf0e3e2 : 0xd7c8db
    volume(enamel, [i * 0.089, 0.07 - edge * edge * 0.099, 0.419], {
      scale: [0.039, 0.113 - edge * 0.041, 0.028],
      tilt: -i * 0.054,
    })
    volume(enamel, [i * 0.076, -0.44 + edge * edge * 0.11, 0.421], {
      scale: [0.034, 0.087 - edge * 0.027, 0.026],
      tilt: i * 0.05,
    })
  }

  const auraMaterial = new THREE.ShaderMaterial({
    uniforms: { seconds: { value: 0 } },
    vertexShader: `
      varying vec2 point;
      void main() {
        point = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 point;
      uniform float seconds;
      void main() {
        vec2 p = point;
        p.x += 0.053 * sin(11.0 * p.y - seconds * 4.0)
             + 0.026 * sin(22.0 * p.y + seconds * 7.0);
        float edge = length(p * vec2(1.17, 1.06));
        float mist = (1.0 - smoothstep(0.52, 1.0, edge)) * 0.66;
        float rim = exp(-85.0 * pow(edge - 0.68, 2.0));
        vec3 colour = mix(vec3(0.33, 0.09, 0.92), vec3(0.70, 0.41, 1.0), rim);
        gl_FragColor = vec4(colour, max(mist, rim * 0.84));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  })
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(3.42, 3.43), auraMaterial)
  aura.position.set(0, -0.28, -0.13)
  root.add(aura)
  const geometries = new Set(root.children.map((part) => (part as Three.Mesh).geometry))

  return {
    root,
    animate(seconds: number) {
      auraMaterial.uniforms.seconds.value = seconds
      aura.scale.setScalar(1 + 0.025 * Math.sin(seconds * 3.8))
    },
    dispose() {
      for (const geometry of geometries) geometry.dispose()
      auraMaterial.dispose()
    },
  }
}
