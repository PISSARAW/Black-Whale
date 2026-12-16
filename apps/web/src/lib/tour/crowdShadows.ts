import type * as Three from 'three'
import type { Passenger } from './crowdFlow'

/** One shared soft contact patch per visible traveller, batched into a single draw. */
export function crowdShadows(T: typeof Three, scene: Three.Scene, limit: number) {
  const geometry = new T.PlaneGeometry(0.88, 0.68).rotateX(-Math.PI / 2)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 offset;
      void main(){
        offset=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 offset;
      void main(){
        float fade=1.-smoothstep(.06,1.,dot(offset,offset));
        gl_FragColor=vec4(0.,0.,0.,.42*fade*fade);
      }`,
  })
  const batch = new T.InstancedMesh(geometry, material, limit)
  batch.name = 'passenger-contacts'
  batch.frustumCulled = false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const matrix = new T.Matrix4()
  scene.add(batch)
  return {
    update(people: Passenger[]) {
      batch.count = people.length
      batch.visible = people.length > 0
      for (const [index, p] of people.entries()) {
        matrix.makeRotationY(p.heading).setPosition(p.at[0], p.floor + 0.012, p.at[1])
        batch.setMatrixAt(index, matrix)
      }
      batch.instanceMatrix.needsUpdate = true
    },
    dispose() {
      batch.removeFromParent()
      batch.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
