import * as T from 'three'
import { part } from './tour-pose'

const turn = Math.PI * 2

export function orbitTank(camera: T.PerspectiveCamera, phase: number) {
  const angle = 0.54 - turn * phase + 0.67 * Math.sin(turn * phase)
  const skim = Math.sin(Math.PI * phase) ** 2
  const climb = T.MathUtils.smoothstep(phase, 0.68, 1)
  const radius = 10.4 - skim * 2.45 - climb * 4.3
  const height = 9.8 - skim * 3.84 + climb * 2.45
  camera.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius)
  camera.up.set(0, 1, 0)
  camera.lookAt(0.26, 3.47 - skim * 0.23 + climb * 1.04, 0.12)
  camera.rotateZ(-0.15 * Math.sin(turn * phase) - 0.12 * skim + 0.095 * climb)
  camera.fov = 43 + skim * 7 - climb * 5
  camera.updateProjectionMatrix()
}

export function animateTank(scene: T.Scene) {
  const water = part(scene, 'surface-eau')
  if (!(water instanceof T.Mesh)) return
  const underside = new T.HemisphereLight(0x9dbbd7, 0x4c879e, 0.53)
  scene.add(underside)
  const rimFixtures = new T.InstancedMesh(
    new T.BoxGeometry(0.39, 0.105, 0.19),
    new T.MeshBasicMaterial({ color: 0xffb459 }),
    12,
  )
  const fixture = new T.Object3D()
  for (let i = 0; i < rimFixtures.count; i++) {
    const angle = (i / rimFixtures.count) * turn
    fixture.position.set(Math.sin(angle) * 6.58, 3.43, Math.cos(angle) * 6.58)
    fixture.rotation.y = angle
    fixture.updateMatrix()
    rimFixtures.setMatrixAt(i, fixture.matrix)
  }
  scene.add(rimFixtures)
  const time = { value: 0 }
  if (!Array.isArray(water.material)) water.material.dispose()
  water.material = new T.ShaderMaterial({
    uniforms: { time },
    vertexShader: `
      varying vec2 basin;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.);
        basin = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec2 basin;
      float crest(float f, float power) {
        return pow(.5 + .5 * sin(f), power);
      }
      void main() {
        vec2 p = basin - vec2(.37, .1);
        float r = length(p);
        float a = atan(p.y, p.x);
        float chop = sin(p.x * 17. + p.y * 12. - time * 8.)
                   * cos(p.y * 24. - p.x * 6. + time * 6.);
        float swell = crest(r * 10.5 + 2.1 * sin(3. * a + r * 2.1) + chop * .77 - time * 8., 4.);
        float spiral = crest(8. * a - r * 5. + sin(r * 4. - time * 2.) - time * 8., 14.);
        float wake = crest(r * 27. + sin(a * 31. + r * 3.) - time * 12., 6.);
        float rim = smoothstep(5.5, 6.3, length(basin));
        float foam = clamp((spiral * .78 + wake * .34 * rim) * (.36 + .64 * swell + .24 * chop), 0., 1.);
        vec3 deep = mix(vec3(.006, .025, .049), vec3(.034, .109, .17), swell + .08 * chop);
        gl_FragColor = vec4(mix(deep, vec3(.5, .77, .87), foam), 1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const ripple = part(scene, 'fx-water')
  if (ripple) ripple.visible = false
  return (_: number, seconds: number) => {
    time.value = seconds
  }
}
