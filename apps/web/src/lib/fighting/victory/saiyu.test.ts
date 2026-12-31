import { expect, it } from 'vitest'
import * as THREE from 'three'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { createVictoryRenderer } from './renderer'
import { selectVictory } from './catalogue'
import { createVictoryDuel, snapshot } from './victoryTestKit'
import { SAIYU_CONTACTS } from './saiyuPose'

it.each(['franklin', 'kalluto', 'saiyu'] as const)(
  'contacts the actual senses and staff against %s, then restores the scene',
  (target) => {
    for (const side of ['player', 'opponent'] as const) {
      const { state, models } = createVictoryDuel('saiyu', target, side)
      const scene = new THREE.Scene(),
        scenery = new THREE.Group(),
        camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 50)
      scene.add(scenery, models.player, models.opponent)
      const before = snapshot(scene),
        source = JSON.stringify(state)
      const renderer = createVictoryRenderer({ scene, scenery, camera })
      function expectSealsAndContacts(age: number) {
        const audit = scene.userData.saiyuVictory
        const index = SAIYU_CONTACTS.indexOf(age as (typeof SAIYU_CONTACTS)[number])
        if (index >= 0) expect(audit.seals[index]).toBeLessThan(1e-6)
        audit.grips.forEach((error: number) =>
          expect(error, `${target}, ${side}, frame ${age}`).toBeLessThan(0.035),
        )
        if (age === 140) expect(audit.blind).toBe(true)
        if (age === 246 || age === 270) {
          expect(audit.mouthOpening).toBeGreaterThan(0.95)
          expect(scene.getObjectByName('silent-open-mouth')?.parent?.visible).toBe(true)
        }
        if (age === 360) expect(audit.contactError).toBeLessThan(1e-6)
        if (age === 570) {
          expect(audit.floor).toBeCloseTo(0.012, 5)
          expect(Math.abs(audit.upY)).toBeLessThan(0.15)
        }
      }
      try {
        for (const age of [
          0,
          42,
          ...SAIYU_CONTACTS,
          140,
          174,
          246,
          270,
          312,
          348,
          360,
          390,
          438,
          570,
        ]) {
          const restore = renderer.apply({
            state,
            models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(state)!, elapsed: age / 60, active: true },
          })!
          expectSealsAndContacts(age)
          restore()
          expect(snapshot(scene)).toEqual(before)
          expect(JSON.stringify(state)).toBe(source)
        }
      } finally {
        renderer.dispose()
      }
    }
  },
)
