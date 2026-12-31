import { Group, Vector3 } from 'three'
import { victoryShot } from './camera'
import { premiumImpactPhase } from './premiumCinematicTiming'
import { disposeVictoryObject, ease } from '@black-whale/clash/victory/resources'
import type { VictoryContext } from './types'
import { createVictoryDustPlume } from './victoryDust'
import { focusVictoryFilm, type VictoryInk, type VictoryFilmGrade } from './victoryFilmLens'
import { createVictoryFilmLook } from './victoryFilmLook'

export function victoryContactShot(
  context: VictoryContext,
  options: {
    contact: Vector3
    delta: number
    width: number
    height: number
    angle: number
    depth?: number
  },
) {
  const follow = ease(options.delta / 24)
  const { contact, width, height, angle } = options
  victoryShot(context, {
    target: contact.clone().add(new Vector3(0.23 * follow, 0.19 - 0.08 * follow, 0)),
    offset: new Vector3(angle + 0.65 * follow, 0.04 - 0.14 * follow, options.depth ?? -2.05),
    width: width + follow * 0.55,
    height: height + follow * 0.37,
  })
}

type Landing = { landingFrame: number; landingPoint: Vector3 }

export function createVictoryImpactFilm() {
  const look = createVictoryFilmLook()
  const floor = new Group()
  const dust = Array.from({ length: 4 }, createVictoryDustPlume)
  floor.name = 'victory-landing-dust'
  floor.add(...dust)

  function landingDust(context: VictoryContext, landing: Landing) {
    const elapsed = (context.age - landing.landingFrame) / 60
    if (elapsed < 0 || elapsed > 1.4) return
    dust.forEach((plume, i) => {
      const t = Math.max(0, elapsed - i * 0.02)
      const direction = i % 2 === 0 ? 1 : -1
      plume.quaternion.copy(context.camera.quaternion)
      plume.position.copy(landing.landingPoint)
      plume.position.x += direction * (0.13 + t * (0.66 + i * 0.16))
      plume.position.y += (0.09 + t * (0.35 + i * 0.07)) * (i < 2 ? 1 : 0.75)
      plume.position.z -= (i + 1) * 0.065
      plume.scale.set(0.32 + t * 1.55, 0.22 + t * 0.66, 1)
      plume.material.uniforms.opacity.value = ease(t / 0.09) * (1 - ease(t / 1.4)) * 0.93
      plume.material.uniforms.drift.value = t * (i + 1)
    })
    context.add(floor)
  }

  return {
    apply(
      context: VictoryContext,
      shot: {
        focus: Vector3
        impact: number
        lightAt?: Vector3
        strength: number
        aperture: number
        portraitAt: number
        landing?: Landing
        ink?: VictoryInk
        grade?: VictoryFilmGrade
        sustainedLight?: number
      },
    ) {
      const { phase, kick } = impactPulse(context, shot)
      const glow = context.comfort.flashes ? 2.3 : 0.45
      const intensity =
        shot.strength * (phase.anticipation * 0.35 + kick * glow) + (shot.sustainedLight ?? 0)
      look.apply(context, { position: shot.lightAt ?? shot.focus, intensity }, shot.portraitAt)
      focusVictoryFilm(context, shot.focus, {
        aperture: context.comfort.camera === 0 ? 0 : shot.aperture,
        ink: shot.ink,
        grade: shot.grade,
      })
      if (shot.landing) landingDust(context, shot.landing)
    },
    dispose() {
      disposeVictoryObject(floor)
      look.dispose()
    },
  }
}

function impactPulse(
  context: VictoryContext,
  shot: { impact: number; strength: number; landing?: Landing },
) {
  const phase = premiumImpactPhase(context.age, {
    impact: shot.impact,
    anticipation: 12,
    freeze: 3,
    recovery: 17,
  })
  const delta = context.age - shot.impact
  const kick = delta >= 0 ? Math.exp(-delta / 5.2) : 0
  const landingAge = context.age - (shot.landing?.landingFrame ?? Infinity)
  const landing = landingAge >= 0 ? 0.6 * Math.exp(-landingAge / 6) : 0
  const shake = context.comfort.camera === 0 ? 0 : context.comfort.shake
  const amount = (kick * shot.strength + landing) * shake
  context.camera.position.y += Math.cos(context.age * 1.9) * amount * 0.065
  context.camera.position.x += Math.sin(context.age * 2.4) * amount * 0.09
  context.camera.updateMatrixWorld(true)
  return { phase, kick }
}
