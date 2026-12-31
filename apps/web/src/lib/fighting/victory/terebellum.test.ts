import { expect, it } from 'vitest'
import * as THREE from 'three'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { createVictoryRenderer } from './renderer'
import { selectVictory } from './catalogue'
import { createVictoryDuel, snapshot } from './victoryTestKit'

it.each(['franklin', 'kalluto', 'terebellum'] as const)(
  'transfers the same knife through real contacts against %s, then restores the scene',
  (target) => {
    for (const side of ['player', 'opponent'] as const) {
      const { state, models } = createVictoryDuel('terebellum', target, side)
      const scene = new THREE.Scene(),
        scenery = new THREE.Group(),
        camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 50)
      scene.add(scenery, models.player, models.opponent)
      const before = snapshot(scene),
        source = JSON.stringify(state)
      const renderer = createVictoryRenderer({ scene, scenery, camera })
      try {
        for (const age of [
          0, 114, 119, 120, 156, 192, 204, 234, 240, 300, 359, 360, 384, 420, 486, 570,
        ]) {
          const restore = renderer.apply({
            state,
            models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(state)!, elapsed: age / 60, active: true },
          })!
          const audit = scene.userData.terebellumVictory
          expect(audit).toBeDefined()
          expect(audit.knifeError).toBeLessThan(1e-6)
          if ([119, 359].includes(age))
            expect(audit.attackError, `${target}, ${side}, frame ${age}`).toBeLessThan(0.05)
          if ([240, 360].includes(age))
            expect(audit.leftError, `${target}, frame ${age}`).toBeLessThan(0.06)
          if ([192, 203].includes(age)) expect(audit.retrievalError).toBeLessThan(0.05)
          if (age === 240) expect(audit.punchError).toBeLessThan(0.05)
          if (age >= 156) expect(audit.canDamaged).toBe(true)
          if (age === 570) expect(audit.floor).toBeCloseTo(0.012, 5)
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
