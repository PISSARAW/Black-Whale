import * as T from 'three'

export function settleOn(root: T.Object3D, supports: readonly T.Object3D[], level = 0.006) {
  root.updateMatrixWorld(true)
  const point = new T.Vector3()
  let bottom = Infinity
  for (const support of supports) {
    // The leg rig contains hidden targets and effect meshes. Only the shoe should set the floor.
    const shoe = support.getObjectByName('shoe-sole-and-toecap') ?? support
    const base = shoe.getWorldPosition(point).y
    bottom = Math.min(bottom, base - 0.041)
  }
  if (Number.isFinite(bottom)) root.position.y += level - bottom
}

export function contactPatch(
  scene: T.Scene,
  options: { width: number; depth: number; alpha?: number },
) {
  const geometry = new T.PlaneGeometry(options.width, options.depth).rotateX(-Math.PI / 2)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ink: { value: options.alpha ?? 0.4 } },
    vertexShader: `
      varying vec2 falloffUV;
      void main() {
        falloffUV = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float ink;
      varying vec2 falloffUV;
      void main() {
        gl_FragColor = vec4(.04, .027, .046, ink * (1.0 - smoothstep(.18, .99, length(falloffUV))));
      }
    `,
  })
  const contact = new T.Mesh(geometry, material)
  scene.add(contact)
  return contact
}
