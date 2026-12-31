import { Group, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { disposeVictoryObject, ease } from '@black-whale/clash/victory/resources'
import type { VictoryContext } from './types'
import { BASHO_TIMING as T } from './bashoTrack'

export function createBashoAura() {
  const root = new Group()
  const wash = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time: { value: 0 }, aura: { value: 0 } },
      vertexShader: `
      varying vec2 uvMark;
      void main() {
        uvMark = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
      fragmentShader: `
      varying vec2 uvMark;
      uniform float time, aura;
      void main() {
        vec2 p = (uvMark - 0.5) * 2.0;
        float h = uvMark.y;
        float field = abs(p.x + sin(h * 8.0 - time * 1.8) * 0.12);
        float tendrils = pow(0.5 + 0.5 * sin(field * 46.0 + h * 7.0 - time * 1.6), 8.0);
        float edge = smoothstep(0.20, 0.49, field) * (1.0-smoothstep(0.53,0.96,field));
        float taper = smoothstep(0.0,0.35,h) * (1.0-smoothstep(0.66,1.0,h));
        gl_FragColor = vec4(vec3(0.48,0.57,0.74), aura * edge * taper * (0.28+tendrils*0.72));
        #include <colorspace_fragment>
      }`,
    }),
  )
  root.name = 'basho-writing-aura'
  root.add(wash)
  return {
    sync(context: VictoryContext, progress: number) {
      const { hero, age, camera } = context
      const strength = progress * (1 - ease((age - T.written) / 91))
      if (strength === 0) return
      wash.position.copy(hero.root.position)
      wash.position.y += hero.height * 0.6
      wash.position.z += 0.13
      wash.quaternion.copy(camera.quaternion)
      wash.scale.set(hero.height * 1.32, hero.height * 1.57, 1)
      wash.material.uniforms.time.value = age / 60
      wash.material.uniforms.aura.value = strength * (context.comfort.flashes ? 0.8 : 0.53)
      context.add(root)
    },
    dispose: () => disposeVictoryObject(root),
  }
}
