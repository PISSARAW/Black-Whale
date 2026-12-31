import { expect, it } from 'vitest'
import * as THREE from 'three'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { createFight } from '@black-whale/clash/engine'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { createVictoryRenderer } from './renderer'
import { BASHO_DURATION, BASHO_TIMING as T } from './bashoTrack'
import { selectVictory } from './catalogue'
import { createBashoFilm } from '../../../../demos/fighting-showcase/bashoFatalityFilm'

function snapshot(root: THREE.Object3D) {
  const values: unknown[] = []
  root.traverse((node) =>
    values.push([
      node.uuid,
      ...node.position.toArray(),
      ...node.quaternion.toArray(),
      ...node.scale.toArray(),
      node.visible,
    ]),
  )
  return JSON.stringify(values)
}
it.each(['player', 'opponent'] as const)(
  'proves a completed poem, real ignition and heat knockout on %s',
  (side) => {
    const film = createBashoFilm({ side })
    expect(film.state.winner).toBe(side)
    expect(film.report.burnKnockout).toBe(true)
    for (const key of [
      'written',
      'stationary',
      'harmlessWriting',
      'ignited',
      'aliveOnContact',
      'heatDeath',
      'recognizedPoem',
    ] as const)
      expect(film.report[key], key).toBe(true)
    expect(film.report.arbitrarySpell).toBe(false)
    expect(film.report.continuity).toEqual({ resets: 0, backwards: false, healed: false })
  },
)
it.each(['franklin', 'biscuit', 'basho', 'hisoka'] as const)(
  'lands one punch and restores every native pose against %s',
  (target) => {
    const state = {
      ...createFight('basho', target),
      phase: 'finished' as const,
      winner: 'player' as const,
    }
    const build = (side: 'player' | 'opponent') => {
      const fighter = state[side]
      const model = buildFightFigure({
        THREE,
        glow: (color) => new THREE.MeshBasicMaterial({ color }),
        fighter,
      })
      model.animate(0, 'idle', { motion: fightBodyMotion({ fighter, seconds: 0, progress: 0 }) })
      return model.root
    }
    const models = { player: build('player'), opponent: build('opponent') }
    const scene = new THREE.Scene(),
      scenery = new THREE.Group(),
      camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 50)
    scene.add(scenery, models.player, models.opponent)
    const before = snapshot(scene),
      source = JSON.stringify(state)
    const renderer = createVictoryRenderer({ scene, scenery, camera })
    try {
      expect(selectVictory(state)!.duration).toBe(BASHO_DURATION)
      const rearFoot = () =>
        models.player
          .getObjectByName('knee-right')!
          .children[1].getWorldPosition(new THREE.Vector3())
      let planted = new THREE.Vector3()
      for (const age of [
        0,
        120,
        T.writing,
        294,
        448,
        T.written,
        T.dodge + 14,
        T.dodge + 28,
        T.impact - 1,
        T.impact,
        T.fire - 1,
        T.fire,
        1010,
        T.vanished,
        T.release + 28,
        T.paperFire + 32,
        T.paperGone,
        T.verdict,
        1499,
        290,
        T.impact,
      ]) {
        const restore = renderer.apply({
          state,
          models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(state)!, active: true, elapsed: age / 60 },
        })!
        const audit = scene.userData.bashoVictory
        expect(audit.beat.impacts).toBe(Number(age >= T.impact))
        expect(audit.ignitions).toBe(Number(age >= T.fire))
        if (age === T.dodge + 14) planted = rearFoot()
        if (age === T.dodge + 28) {
          expect(rearFoot().distanceTo(planted), `dodge support ${target}`).toBeLessThan(0.035)
        }
        if (age < T.fire) expect(audit.fireVisible).toBe(false)
        if (age === T.impact) {
          expect(audit.ink.amount).toBe(1)
          expect(audit.ink.heat).toBe(0)
          expect(
            audit.hand.distanceTo(audit.contact),
            `punch ${target} hand=${audit.hand.toArray()} contact=${audit.contact.toArray()}`,
          ).toBeLessThan(0.085)
        }
        if (age >= T.vanished) expect(models.opponent.visible).toBe(false)
        if (age === T.paperFire + 32) expect(audit.pageBurn).toBeGreaterThan(0)
        if (age >= T.paperGone) expect(audit.pageVisible).toBe(false)
        restore()
        expect(scene.userData.victoryFilmFocus).toBeUndefined()
        expect(snapshot(scene)).toBe(before)
        expect(JSON.stringify(state)).toBe(source)
      }
    } finally {
      renderer.dispose()
    }
  },
)
