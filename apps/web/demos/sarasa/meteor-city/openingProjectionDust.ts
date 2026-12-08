import * as THREE from 'three'

export function dustInBeam(
  scene: THREE.Scene,
  endpoints: { from: THREE.Vector3; to: THREE.Vector3 },
) {
  const { from, to } = endpoints
  const { lerp } = THREE.MathUtils
  const count = 124
  const seeds = Array.from({ length: count }, (_, index) => {
    const turn = index * 2.39996323
    const radius = Math.sqrt((index * 0.61803399) % 1)
    return {
      depth: (index + 0.5) / count,
      x: radius * Math.cos(turn),
      y: radius * Math.sin(turn),
      turn,
    }
  })
  const geometry = new THREE.BufferGeometry()
  const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(
    THREE.DynamicDrawUsage,
  )
  geometry.setAttribute('position', positions)
  const material = new THREE.ShaderMaterial({
    uniforms: { glow: { value: 0 } },
    vertexShader: `
      varying float range;
      void main() {
        vec4 at = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * at;
        range = smoothstep(0.25, 1.9, -at.z);
        gl_PointSize = clamp(13.0 / max(1.0, -at.z), 1.3, 5.0);
      }
    `,
    fragmentShader: `
      uniform float glow;
      varying float range;
      void main() {
        float spot = 1.0 - smoothstep(.015, .50, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(.70, .83, 1.0, glow * range * spot * .53);
      }
    `,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const dust = new THREE.Points(geometry, material)
  dust.frustumCulled = false
  dust.visible = false
  scene.add(dust)
  return (time: number, glow: number) => {
    dust.visible = glow > 0.015
    if (!dust.visible) return
    material.uniforms.glow.value = glow
    for (const [index, seed] of seeds.entries()) {
      const t = seed.depth
      const x = seed.x + 0.042 * Math.sin(time * 1.49 + seed.turn)
      const y = seed.y + 0.032 * Math.cos(time * 0.91 + seed.turn)
      positions.setXYZ(
        index,
        lerp(from.x, to.x, t) + 2.48 * t * x,
        lerp(from.y, to.y, t) + 1.46 * t * y,
        lerp(from.z, to.z, t),
      )
    }
    positions.needsUpdate = true
  }
}
