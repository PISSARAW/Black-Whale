import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { beginFight, createFight, performMove } from '@black-whale/clash/engine'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { fightStrikeLimb } from '@black-whale/clash/fightStrikeLimb'
import { usesRightHandPose } from '@black-whale/clash/fightHandConvention'
import { animateServiceHandgun } from '@black-whale/clash/serviceHandgun'
import { meleeWeaponContact } from '@black-whale/clash/meleeWeaponContact'
import { EMPTY_INPUT } from '@black-whale/clash/types'

const glow = (color: number) => new THREE.MeshBasicMaterial({ color })

describe('seventh wave firearm melee', () => {
  it.each([
    ['furykov', true],
    ['longhi', true],
    ['musse', false],
    ['theta', false],
  ] as const)('%s strikes with the equipped butt in either orientation', (id, back) => {
    for (const side of ['player', 'opponent'] as const) {
      const facing = side === 'player' ? 1 : -1
      const state = beginFight(
        createFight(side === 'player' ? id : 'hisoka', side === 'opponent' ? id : 'hisoka', {
          mode: 'versus-local',
        }),
      )
      const strike = performMove({
        state,
        side,
        action: 'heavy',
        input: { ...EMPTY_INPUT, left: back && facing === 1, right: back && facing === -1 },
      })
      const actor = strike[side]
      const slot = back ? 'backHeavy' : 'standingHeavy'
      expect(actor.attack?.moveId).toBe(`${id}:${slot}`)
      expect(usesRightHandPose(actor, `attack:${id}:${slot}`)).toBe(true)
      const model = buildFightFigure({ THREE, glow, fighter: actor })
      animateServiceHandgun(model.turns, actor)
      const verifyWeaponContact = () => {
        const gun = model.root.getObjectByName(
          id === 'theta' ? 'theta-physical-handgun' : `${id}-handgun`,
        )!
        expect(gun.visible).toBe(true)
        expect(gun.parent?.name).toBe('hand-right')
        expect(meleeWeaponContact(model.turns, actor)).toBe(
          gun.getObjectByName(`${id}-pistol-butt`),
        )
        expect(model.root.getObjectByName(`${id}-muzzle-flash`)?.visible ?? false).toBe(false)
        expect(strike.projectiles).toHaveLength(0)
        const disarmed = { ...actor, weaponsConfiscated: true }
        animateServiceHandgun(model.turns, disarmed)
        expect(gun.visible).toBe(false)
        expect(meleeWeaponContact(model.turns, disarmed)).toBeUndefined()
      }
      verifyWeaponContact()
    }
  })
  it.each(['player', 'opponent'] as const)('uses Theta’s free left palm on J for %s', (side) => {
    const state = beginFight(
      createFight(
        side === 'player' ? 'theta' : 'hisoka',
        side === 'opponent' ? 'theta' : 'hisoka',
        {
          mode: 'versus-local',
        },
      ),
    )
    const next = performMove({ state, side, action: 'light' })
    expect(next[side].attack?.moveId).toBe('theta:standingLight')
    expect(fightStrikeLimb(next[side], 'hands')).toBe('left')
    expect(next.projectiles).toHaveLength(0)
  })
})
