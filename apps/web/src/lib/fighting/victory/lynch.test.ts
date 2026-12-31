import { expect, it } from 'vitest'
import * as THREE from 'three'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { createFight } from '@black-whale/clash/engine'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { createVictoryRenderer } from './renderer'
import { LYNCH_DURATION, LYNCH_TIMING as T } from './lynchTiming'
import { lynchPlan } from './lynchPlan'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { selectVictory } from './catalogue'
import { createLynchFilm } from '../../../../demos/fighting-showcase/lynchFatalityFilm'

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
  'proves a conscious Body and Soul replies and physical knockout on %s',
  (side) => {
    const film = createLynchFilm({ side })
    expect(film.state.winner).toBe(side)
    expect(film.report.physicalKnockout).toBe(true)
    expect(film.report.answers).toBe(6)
    for (const key of [
      'truthfulIdentity',
      'consciousAnswers',
      'privateAnswers',
      'noReplyAfterKo',
    ] as const)
      expect(film.report[key], key).toBe(true)
    expect(film.report.soulDamage).toBe(false)
    expect(film.report.futureReading).toBe(false)
    expect(film.report.continuity).toEqual({ resets: 0, backwards: false, healed: false })
  },
)
it.each(['franklin', 'biscuit', 'lynch', 'hisoka'] as const)(
  'matches the two camera takes and restores every native pose against %s',
  (target) => {
    const state = {
      ...createFight('lynch', target),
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
      const selection = selectVictory(state)!
      expect(selection.duration).toBe(LYNCH_DURATION)
      const cameraPoses = new Map<number, number[]>()
      const firstReversalFrame = (T.contacts[0] + 8 + T.revealEnds[0]) / 2
      for (const age of [
        0,
        60,
        ...T.contacts.slice(0, 4),
        firstReversalFrame,
        481,
        624,
        782,
        T.exchange + 42,
        T.exchange + T.takeFrames + 42,
        T.exchange + T.takeFrames * 2 + 42,
        T.exchange + T.takeFrames * 3 + 42,
        T.contacts[4],
        T.answer + 50,
        T.reversedContact,
        T.down + 25,
        T.contacts[5],
        T.contacts[5] + 30,
        T.laugh + 10,
        T.verdict,
      ]) {
        const restore = renderer.apply({
          state,
          models,
          comfort: defaultFightComfort(),
          frame: { ...selection, active: true, elapsed: age / 60 },
        })!
        const audit = scene.userData.lynchVictory
        expect(audit.impacts).toBe(T.contacts.filter((at) => age >= at).length)
        if (T.contacts.includes(age))
          expect(
            audit.hand.distanceTo(audit.contact),
            `contact ${target} ${age} hand=${audit.hand.toArray()} hit=${audit.contact.toArray()}`,
          ).toBeLessThan(0.13)
        if (age >= T.contacts[5]) expect(audit.answerVisible).toBe(false)
        if (age === firstReversalFrame) {
          expect(audit.scene.imagined).toBe(true)
          cameraPoses.set(-1, [...camera.position.toArray(), ...camera.quaternion.toArray()])
        }
        if (age === T.reversedContact) {
          expect([...camera.position.toArray(), ...camera.quaternion.toArray()]).toEqual(
            cameraPoses.get(-1),
          )
        }
        if (audit.scene.kind === 'exchange') {
          const key = audit.scene.step
          const cameraPose = [...camera.position.toArray(), ...camera.quaternion.toArray()]
          if (audit.scene.imagined) cameraPoses.set(key, cameraPose)
          else expect(cameraPose).toEqual(cameraPoses.get(key))
        }
        if (age === T.down + 25) expect(audit.fall.floor).toBeCloseTo(0.012, 3)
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

it('scores a different physical plan for the signature fighters and covers the whole roster', () => {
  const signatures = ['hisoka', 'chrollo', 'kurapika', 'phinks', 'bonolenov'] as const
  expect(signatures.map((id) => lynchPlan(id).technique)).toEqual([
    'thread',
    'book',
    'chain',
    'cyclotron',
    'dance',
  ])
  for (const { id } of FIGHTING_ROSTER) {
    expect(lynchPlan(id).clues.fr).toHaveLength(5)
    expect(lynchPlan(id).clues.en).toHaveLength(5)
  }
})
