import * as THREE from 'three'
import { NEN_PRESENTATION } from '../../../../../packages/nen-engine/src/presentation'
import { renFragmentShader, renVertexShader } from '../../../../web/src/lib/tour/auraShaders'
import { wrapInAura } from '../../../../web/src/lib/tour/humanAuraSkin'

// The shared factory constructs its meshes using the caller's Three.js module.
const wrapIslandAura = wrapInAura as unknown as (
  three: typeof THREE,
  group: THREE.Group,
  options: Parameters<typeof wrapInAura>[2],
) => THREE.Mesh[]

// The island roster uses the same character colours as Clash's auraColours.ts.
const colours: Readonly<Record<string, string>> = {
  'biscuit-krueger': '#a855f7',
  'leorio-paradinight': '#facc15',
  hanzo: '#a855f7',
  kurapika: '#e8d44d',
  melody: '#facc15',
}

export function clashColour(id: string) {
  return colours[id] ?? '#fffff0'
}

export function clashAura(root: THREE.Group, body: THREE.Group, character: string) {
  const colour = clashColour(character)
  const rim = wrapIslandAura(THREE, body, {
    colour: Number.parseInt(colour.slice(1), 16),
    level: 'ten',
  })
  const sourceMaterial = rim[0]?.material
  const skinMaterial =
    sourceMaterial instanceof THREE.ShaderMaterial ? sourceMaterial.clone() : undefined
  for (const mesh of rim) {
    if (skinMaterial) mesh.material = skinMaterial
  }
  const [core, edge] = NEN_PRESENTATION.ren.colours
  const geometry = new THREE.CylinderGeometry(0.7, 0.9, 2.4, 32, 32, true)
  geometry.translate(0, 1.12, 0)
  const material = new THREE.ShaderMaterial({
    vertexShader: renVertexShader,
    fragmentShader: renFragmentShader,
    uniforms: {
      u_time: { value: 0 },
      u_colorCore: { value: new THREE.Color(core).lerp(new THREE.Color(colour), 0.52) },
      u_colorEdge: { value: new THREE.Color(edge).lerp(new THREE.Color(colour), 0.82) },
      u_opacity: { value: 0.27 },
      u_renPressure: { value: 0.65 },
      u_renStability: { value: 0.75 },
      u_renIntent: { value: 0.15 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  })
  const shell = new THREE.Mesh(geometry, material)
  shell.name = 'nen-visitor-ren'
  shell.scale.set(0.84, 0.97, 0.84)
  root.add(shell)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  type AuraFrame = {
    time: number
    mode: 'ten' | 'ren' | 'zetsu'
    aura: number
    concealed?: boolean
    intent?: number
  }
  return ({ time, mode, aura, concealed, intent = 0.2 }: AuraFrame) => {
    const clock = reduced ? 0 : time
    shell.visible = mode === 'ren' && !concealed
    if (skinMaterial) skinMaterial.uniforms.u_time.value = clock
    for (const mesh of rim) mesh.visible = mode === 'ten' && !concealed
    material.uniforms.u_time.value = clock
    material.uniforms.u_renPressure.value = 0.43 + aura * 0.0038
    material.uniforms.u_renStability.value = 0.38 + aura * 0.0058
    material.uniforms.u_renIntent.value = reduced ? 0 : intent
  }
}
