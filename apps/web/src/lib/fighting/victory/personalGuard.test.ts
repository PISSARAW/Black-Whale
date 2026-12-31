import { expect, it } from 'vitest'
import * as THREE from 'three'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { createVictoryRenderer } from './renderer'
import { selectVictory } from './catalogue'
import { createVictoryDuel, snapshot } from './victoryTestKit'

it.each(['longhi', 'furykov'] as const)(
  'adapts %s to real targets and restores every native pose and material',
  (hero) => {
    for (const target of ['franklin', 'kalluto', hero] as const) {
      for (const side of ['player', 'opponent'] as const) {
        const { state, models } = createVictoryDuel(hero, target, side)
        const scene = new THREE.Scene(),
          scenery = new THREE.Group(),
          camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 50)
        const fog = new THREE.Fog(0x05080b, 3, 12)
        scene.fog = fog
        scene.add(scenery, models.player, models.opponent)
        const before = snapshot(scene),
          source = JSON.stringify(state)
        const renderer = createVictoryRenderer({ scene, scenery, camera })
        function expectGuardContacts(age: number) {
          const audit = scene.userData[hero + 'Victory']
          expect(audit).toBeDefined()
          if (audit.handErrors.length)
            expect(
              Math.max(...audit.handErrors),
              `${hero}, ${target}, ${side}, frame ${age}`,
            ).toBeLessThan(0.06)
          if (age >= 414) expect(audit.hits).toBe(hero === 'furykov' ? 3 : 5)
          if (age === 570) expect(audit.fall.floor).toBeCloseTo(0.012, 5)
          if (hero === 'longhi' && age === 204) expect(audit.noContractDamage).toBe(true)
          if (hero === 'furykov') expect(audit.automaticDodge).toBe(false)
        }
        try {
          for (const age of [
            0, 60, 108, 144, 180, 204, 228, 252, 282, 318, 372, 414, 415, 468, 510, 570,
          ]) {
            const restore = renderer.apply({
              state,
              models,
              comfort: defaultFightComfort(),
              frame: { ...selectVictory(state)!, elapsed: age / 60, active: true },
            })!
            expectGuardContacts(age)
            restore()
            expect(scene.fog).toBe(fog)
            expect(snapshot(scene)).toEqual(before)
            expect(JSON.stringify(state)).toBe(source)
          }
        } finally {
          renderer.dispose()
        }
      }
    }
  },
)
