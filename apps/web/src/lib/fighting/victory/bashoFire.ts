import * as T from 'three'
import type { VictoryContext } from './types'
import type { BashoPose } from './bashoPose'
import { disposeVictoryObject, ease } from '@black-whale/clash/victory/resources'
import { BASHO_FLAME_FRAGMENT, BASHO_FLAME_VERTEX } from './bashoFlameShader'
import { BASHO_TIMING as CLOCK } from './bashoTrack'

function fireTongue(seed: number) {
  return new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      vertexShader: BASHO_FLAME_VERTEX,
      fragmentShader: BASHO_FLAME_FRAGMENT,
      uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uOpacity: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      toneMapped: false,
    }),
  )
}

function burnMaterial(source: T.Material, dissolve: { value: number }) {
  const material = source.clone()
  material.customProgramCacheKey = () => 'basho-burn-dissolve'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.bashoDissolve = dissolve
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `
      #include <project_vertex>
      bashoGrain = (modelMatrix * vec4(transformed, 1.0)).xyz;
    `,
    )
    shader.vertexShader = 'varying vec3 bashoGrain;\n' + shader.vertexShader
    shader.fragmentShader =
      `uniform float bashoDissolve;
      varying vec3 bashoGrain;
      ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 cell = floor(bashoGrain * 55.0);
      float noise = fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      float scatter = noise * 0.72 + clamp(bashoGrain.y * 0.15, 0.0, 0.28);
      if (scatter < bashoDissolve) discard;
      float cinder = (1.0 - smoothstep(0.025, 0.17, scatter - bashoDissolve)) * step(0.035, bashoDissolve);
      outgoingLight = mix(outgoingLight * 0.14, vec3(1.3, 0.22, 0.027), cinder);
      #include <opaque_fragment>
    `,
      )
  }
  return material
}

function renderFlames(
  context: VictoryContext,
  flames: ReturnType<typeof fireTongue>[],
  options: { anchor: T.Vector3; elapsed: number; size: number; opacity: number; paper: boolean },
) {
  const { anchor, elapsed, size, opacity, paper } = options
  const growth = ease(elapsed / 0.9)
  flames.forEach((flame, i) => {
    flame.visible = !paper || i < 5
    if (!flame.visible) return
    const angle = i * 2.39996
    const width = (0.32 + (i % 5) * 0.08) * size * (0.45 + 0.85 * growth)
    const height = (0.61 + (i % 7) * 0.11) * size * (0.4 + growth)
    flame.position
      .copy(anchor)
      .add(
        new T.Vector3(
          Math.sin(angle) * size * (0.19 + growth * 0.38),
          height * 0.39,
          (i < 15 || paper ? -0.51 : 0.25) * size + Math.cos(angle) * size * 0.19,
        ),
      )
    flame.quaternion.copy(context.camera.quaternion)
    flame.rotateZ(Math.cos(angle) * 0.21)
    flame.scale.set(width, height, 1)
    flame.material.uniforms.uTime.value = elapsed
    flame.material.uniforms.uOpacity.value = opacity * (i % 3 === 0 ? 1 : 0.77)
  })
}

export function createBashoFire() {
  const root = new T.Group()
  root.name = 'basho-brasier'
  const flames = Array.from({ length: 19 }, (_, i) => fireTongue(i * 3.21))
  const emberGeometry = new T.IcosahedronGeometry(1, 0)
  const embers = new T.InstancedMesh(
    emberGeometry,
    new T.MeshBasicMaterial({ color: 0xff4a12 }),
    112,
  )
  embers.frustumCulled = false
  root.add(...flames, embers)
  const materialCache = new Map<T.Material, T.Material>()
  const dissolve = { value: 0 }
  const particle = new T.Object3D()

  function disappear(context: VictoryContext) {
    if (context.age >= CLOCK.vanished) {
      context.save(context.victim.root)
      context.victim.root.visible = false
      return
    }
    context.victim.root.traverseVisible((node) => {
      if (!(node instanceof T.Mesh)) return
      const convert = (source: T.Material) => {
        if (source instanceof T.ShaderMaterial) return source
        const held = materialCache.get(source)
        if (held) return held
        const burned = burnMaterial(source, dissolve)
        materialCache.set(source, burned)
        return burned
      }
      context.material(
        node,
        Array.isArray(node.material) ? node.material.map(convert) : convert(node.material),
      )
    })
  }

  function renderEmbers(age: number, anchor: T.Vector3, height: number) {
    for (let i = 0; i < embers.count; i++) {
      const seed = ((i + 1) * 0.61803398875) % 1
      const angle = i * 2.39996
      const time = (age - 1.15 * seed) % 2.35
      const spread = (0.04 + time * (0.17 + seed * 0.3)) * height
      particle.position
        .copy(anchor)
        .add(
          new T.Vector3(
            Math.cos(angle) * spread,
            (seed * 0.48 + time * 0.56) * height,
            Math.sin(angle) * spread,
          ),
        )
      const life = time > 0 ? ease(time / 0.16) * (1 - ease(time / 2.35)) : 0
      particle.scale.set(0.023, 0.045 + seed * 0.03, 0.023).multiplyScalar(life * height)
      particle.rotation.set(angle + time, angle, time)
      particle.updateMatrix()
      embers.setMatrixAt(i, particle.matrix)
    }
    embers.instanceMatrix.needsUpdate = true
  }

  function showFire(context: VictoryContext, pose: BashoPose, paper: boolean) {
    const { age, victim, comfort } = context
    const elapsed = (age - (paper ? CLOCK.paperFire : CLOCK.fire)) / 60
    const edgePosition = new T.Vector3(
      -0.17 + 0.33 * ease((age - CLOCK.paperFire) / (CLOCK.paperGone - CLOCK.paperFire)),
      -0.075,
      0.019,
    ).applyQuaternion(pose.pageQ)
    const anchor = paper ? pose.page.clone().add(edgePosition) : victim.root.position
    const fadeAt = paper ? CLOCK.paperGone - 22 : CLOCK.vanished - 39
    const opacity = ease(elapsed / 0.34) * (1 - ease((age - fadeAt) / 64))
    renderFlames(context, flames, {
      anchor,
      elapsed,
      size: paper ? 0.19 : victim.height * 1.16,
      opacity,
      paper,
    })
    embers.visible = comfort.flashes
    if (embers.visible) renderEmbers(elapsed, anchor, paper ? 0.47 : victim.height * 0.94)
    context.add(root)
  }

  return {
    sync(context: VictoryContext, pose: BashoPose) {
      const { age } = context
      const ignited = age >= CLOCK.fire
      const bodyFire = ignited && age < CLOCK.release - 13
      const paperFire = age >= CLOCK.paperFire && age < CLOCK.paperGone
      dissolve.value = ease((age - CLOCK.dissolve) / (CLOCK.vanished - CLOCK.dissolve))
      if (ignited) disappear(context)
      if (bodyFire || paperFire) showFire(context, pose, paperFire)
      return { ignitions: Number(ignited), fireVisible: bodyFire, dissolved: dissolve.value }
    },
    dispose() {
      disposeVictoryObject(root)
      materialCache.forEach((material) => material.dispose())
      materialCache.clear()
    },
  }
}
