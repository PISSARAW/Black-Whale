import * as T from 'three'
import { CATEGORY_AURA_COLOURS } from '@black-whale/clash/auraColours'
import { createNenConcentrationRig } from '@black-whale/clash/nenConcentrationRig'
import type { AuraConcentration } from '@black-whale/clash/nenConcentration'
import { drawFluxRibbon, fluxRibbonGeometry } from '@black-whale/clash/nenFluxRibbon'
import { createCinematicImpact } from '$lib/fighting/victory/impact'
import { SKIN_TIME, wrapInAura } from '@black-whale/scene-kit/tour/humanAuraSkin'
import { CUT, PUNCH, held } from './timing'

export const GON_AURA = Number.parseInt(CATEGORY_AURA_COLOURS.enhancer.slice(1), 16)

const KO: AuraConcentration = {
  technique: 'ko',
  shares: { head: 0, torso: 0, hands: 1, feet: 0 },
  limb: 'left',
}

export function gonNenEffects({
  scene,
  figure,
  impactMark,
}: {
  scene: T.Scene
  figure: T.Group
  impactMark: T.Vector3
}) {
  const ten = wrapInAura(T, figure, { colour: GON_AURA, level: 'ten' })
  const tenUniforms = (ten[0].material as T.ShaderMaterial).uniforms
  const tenOpacity = tenUniforms.u_opacity.value
  const focus = createNenConcentrationRig(T, figure, GON_AURA)
  const handRegion = focus.regions.find(
    (region) => region.zone === 'hands' && region.limb === 'left',
  )!
  const fluxMaterial = new T.MeshBasicMaterial({
    color: GON_AURA,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    opacity: 0.65,
  })
  const packets = Array.from({ length: 4 }, () => {
    const ribbon = new T.Mesh(fluxRibbonGeometry(T), fluxMaterial)
    scene.add(ribbon)
    return ribbon
  })
  const impact = createCinematicImpact()
  scene.add(impact.root)
  return (time: number, fist: T.Vector3, camera: T.Camera) => {
    const tenAmount = held(time, [1.9, 2.7, 5.0, 5.55])
    const koAmount = Math.max(
      held(time, [5.08, 6.01, CUT - 0.3, CUT + 0.4]),
      held(time, [20.4, 21.5, PUNCH - 0.08, PUNCH + 0.22]),
    )
    SKIN_TIME.value = time
    tenUniforms.u_opacity.value = tenAmount * tenOpacity
    focus.sync(koAmount > 0 ? KO : null, time, {
      strength: koAmount,
      age: (time - 5.08) * 60,
      travelFrames: 24,
    })
    ten.forEach((shell) => {
      shell.visible = tenAmount > 0 && koAmount === 0
    })
    packets.forEach((ribbon, index) => {
      const t = (time - 5.1) / 0.7 - index * 0.16
      ribbon.visible = false
      if (t > 0 && t < 1) drawFluxRibbon(ribbon, handRegion.path, t)
    })
    const age = Math.max(0, 240 + (time - PUNCH) * 66)
    impact.sync({ age, fist, camera, target: impactMark })
  }
}
