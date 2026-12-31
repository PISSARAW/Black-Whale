import { Vector3 } from 'three'
import type { VictoryContext, VictoryDriver, GunPose } from './types'
import { createFranklinBarrageEffects } from './gunEffects'
import { createFranklinSmoke } from './gunSmoke'
import { franklinVictoryPose } from './franklinPose'
import { disposeVictoryObject, ease } from '@black-whale/clash/victory/resources'
import { victoryPortrait, victoryShot } from './camera'
import { victimTorso } from './pose'
import { FRANKLIN_SHOTS, FRANKLIN_FALL, FRANKLIN_PORTRAIT, franklinAccent } from './franklinTiming'
import { createVictoryImpactFilm, victoryContactShot } from './victoryImpactFilm'
import { visibleVictoryBounds } from './bodyBounds'

function franklinVictoryCamera(context: VictoryContext, pose: GunPose, impact: number) {
  const { age, hero, victim, comfort } = context
  const height = Math.max(hero.height, victim.height)
  const target = victimTorso(context)
  if (comfort.camera === 0) {
    victoryShot(context, {
      target: new Vector3(context.centre + 0.45, height * 0.54, 0),
      offset: new Vector3(0.25, 0.25, -5),
      width: context.gap + 3.6,
      height: height + 0.65,
    })
    return { point: target, aperture: 0 }
  }
  if (age >= FRANKLIN_PORTRAIT) {
    victoryPortrait(context)
    return { point: hero.head.getWorldPosition(new Vector3()), aperture: 22 }
  }
  if (age < 75) {
    const point = pose.muzzles[7]
    victoryShot(context, {
      target: point,
      offset: new Vector3(0.54, 0.045, -0.75),
      width: 0.55,
      height: 0.44,
    })
    return { point, aperture: 17 }
  }
  if (age >= FRANKLIN_FALL + 7) {
    const bounds = visibleVictoryBounds(victim.root)
    const point = bounds.getCenter(new Vector3())
    victoryShot(context, {
      target: point,
      offset: new Vector3(-0.45, 0.18, -3.4),
      width: bounds.getSize(new Vector3()).x + 0.95,
      height: height * 0.9,
    })
    return { point, aperture: 11 }
  }
  if ((age >= 164 && age < 205) || age >= 322) {
    victoryContactShot(context, {
      contact: target,
      delta: age - impact,
      width: victim.width + 1.15,
      height: victim.height * 0.61,
      angle: age < 205 ? -1.05 : -0.56,
    })
    return { point: target, aperture: 16 }
  }
  const muzzle = pose.muzzles[2].clone().lerp(pose.muzzles[7], 0.5)
  const point = muzzle.clone().lerp(target, 0.29 + ease((age - 250) / 75) * 0.19)
  victoryShot(context, {
    target: point,
    offset: new Vector3(-0.65, 0.15, -3.2),
    width: context.gap + 1.35,
    height: height * 0.89,
  })
  return { point, aperture: 9 }
}

export function createFranklinVictory(): VictoryDriver {
  const bullets = createFranklinBarrageEffects(FRANKLIN_SHOTS)
  const smoke = createFranklinSmoke()
  const film = createVictoryImpactFilm()
  return {
    update(context) {
      const impact = franklinAccent(context.age)
      const pose = franklinVictoryPose(context)
      const { point, aperture } = franklinVictoryCamera(context, pose, impact)
      film.apply(context, {
        focus: point,
        lightAt: victimTorso(context),
        impact,
        strength: impact > 340 ? 1.2 : 0.72,
        aperture,
        portraitAt: FRANKLIN_PORTRAIT,
        landing: pose.fall,
      })
      bullets.sync({ pose, age: context.age, flashes: context.comfort.flashes })
      smoke.sync({ ...pose, camera: context.camera, age: context.age })
      context.add(bullets.root)
      context.add(smoke.root)
    },
    dispose() {
      film.dispose()
      disposeVictoryObject(bullets.root)
      disposeVictoryObject(smoke.root)
    },
  }
}
