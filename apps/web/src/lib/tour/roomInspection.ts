import type { Group, MeshLambertMaterial } from 'three'
import type { BuiltTierView } from './TierView'

export const inspection = /* glsl */ `
{
  if(uInspection>0.){
  float beam=smoothstep(.88,.996,normalize(vViewPosition).z);
  float reach=1.-smoothstep(1.,8.,length(vViewPosition));
  outgoingLight+=uInspection*beam*reach*(diffuseColor.rgb*.87+vec3(.035,.032,.025));
  }
}`

const lamps = new WeakMap<Group, { value: number }>()
export function registerLamp(group: Group) {
  const level = { value: 0 }
  lamps.set(group, level)
  return level
}

/** One active beam. A rebuilt or evicted room cannot leave a lamp behind. */
export class InspectionBeam {
  private hull = { value: 0 }
  constructor(materials: MeshLambertMaterial[] = []) {
    for (const material of materials) {
      const hook = material.onBeforeCompile
      const key = material.customProgramCacheKey()
      material.customProgramCacheKey = () => key + '|inspection'
      material.onBeforeCompile = (shader, renderer) => {
        hook.call(material, shader, renderer)
        shader.uniforms.uInspection = this.hull
        shader.fragmentShader =
          'uniform float uInspection;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            inspection + '\n#include <opaque_fragment>',
          )
      }
    }
  }
  private deck?: BuiltTierView | null
  private room?: string
  private active?: { value: number }
  step(
    deck: BuiltTierView | null,
    room: string | undefined,
    frame: { enabled: boolean; delta: number; calm: boolean },
  ) {
    if (deck !== this.deck || room !== this.room) {
      if (this.active) this.active.value = 0
      this.deck = deck
      this.room = room
      const group = deck?.rooms.find((r) => r.spaceId === room)?.details
      this.active = group ? lamps.get(group) : undefined
    }
    if (!this.active) {
      this.hull.value = 0
      return
    }
    const target = Number(frame.enabled)
    const blend = frame.calm ? 1 : 1 - Math.exp(-12 * Math.max(0, frame.delta))
    this.active.value += (target - this.active.value) * blend
    if (Math.abs(this.active.value - target) < 0.001) this.active.value = target
    this.hull.value = this.active.value
  }
}
