import { Box3 } from 'three'
import type { VictoryContext } from './types'
import { ease } from '@black-whale/clash/victory/resources'
import { groundVictoryActor } from './actors'
import { bashoBodies } from './bashoBody'
import {
  bashoFootPlacement,
  bashoPlacement,
  holdDodgeSupport,
  plantBashoFeet,
} from './bashoFootwork'
import { BASHO_TIMING as T } from './bashoTrack'

function bendKnees(context: VictoryContext, slip: number) {
  const { age, hero, victim } = context
  const settle = ease((age - T.approach) / 67) * (1 - ease((age - 885) / 71))
  const height = Math.max(0, hero.height - victim.height)
  const flex = 0.16 + 0.26 * slip + (0.12 + Math.min(height, 0.54) * 0.7) * settle
  for (const side of ['left', 'right'] as const) {
    hero.root.getObjectByName(`hip-${side}`)!.rotation.x = -flex * 0.52
    hero.root.getObjectByName(`knee-${side}`)!.rotation.x = flex
  }
  groundVictoryActor(hero)
  hero.root.position.y -= settle * Math.min(0.12, Math.max(0, height - 0.23) * 0.25)
}

export function stageBasho(context: VictoryContext) {
  const { hero, victim, age, gap } = context
  const slip = ease((age - T.dodge) / 21) * (1 - ease((age - 800) / 33))
  const reachDown = Math.min(0.15, Math.max(0, hero.height - victim.height - 0.2) * 0.39)
  const travel = gap - (0.4 + victim.width * 0.08) + reachDown
  groundVictoryActor(hero)
  const feet = bashoFootPlacement(hero, age, travel)
  const placement = bashoPlacement(age, travel)
  hero.root.rotation.y = placement.yaw
  hero.root.position.x += placement.x - slip * 0.06
  hero.root.position.z -= slip * 0.13
  victim.root.rotation.y = -Math.PI / 2
  groundVictoryActor(victim)
  bendKnees(context, slip)
  plantBashoFeet(feet)
  const support = ease((age - T.dodge) / 8) * (1 - ease((age - 800) / 12))
  holdDodgeSupport(hero, feet, support)
  bashoBodies(context, slip)
  const torso = new Box3().setFromObject(victim.root.getObjectByName('torso')!)
  const contact = torso.getCenter(hero.root.position.clone())
  const shoulder = hero.root.getObjectByName('shoulder-right')!.getWorldPosition(contact.clone())
  contact.x = torso.min.x - 0.02
  contact.y = Math.max(torso.min.y + 0.05, Math.min(torso.max.y - 0.045, shoulder.y - 0.16))
  contact.z -= 0.042
  return contact
}
