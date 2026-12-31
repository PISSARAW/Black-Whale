import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { selectVictory } from './catalogue'
import { snapshot, setup } from './rendererTestRig'
import { billComboTrack } from './billComboTrack'
import { bodyPlan } from '@black-whale/clash/fightBodyMotion'

// The card's canvas printing is covered by the real browser fixture.
vi.mock('./card', () => ({ createVictoryCard: () => new THREE.Group() }))

describe('live victory renderer', () => {
  it.each(['benjamin', 'biscuit', 'hisoka'] as const)(
    'reveals Hisoka’s terrifying face after Gyo and drops %s through native gravity',
    (target) => {
      const fixture = setup('hisoka', 'opponent', target)
      const skin = fixture.models.opponent.getObjectByName('manga-face')!.children[1] as THREE.Mesh
      const originalGeometry = skin.geometry,
        originalPositions = Array.from(skin.geometry.attributes.position.array)
      const before = snapshot(fixture.scene),
        state = JSON.stringify(fixture.state)
      function expectFearResponse(age: number) {
        const audit = fixture.scene.userData.hisokaFearVictory
        if (age >= 294) expect(audit.jawDrop).toBeGreaterThan(0.03)
        if (age >= 300 && age < 390) {
          expect(audit.retreat).toBeGreaterThan(0.32)
          expect(audit.panic).toBeGreaterThan(0.6)
          audit.handErrors.forEach((error: number) => expect(error).toBeLessThan(0.065))
        }
        expect(audit.death).toBe(age >= 390)
      }
      try {
        for (const age of [
          0, 90, 150, 180, 210, 228, 240, 252, 270, 282, 294, 312, 324, 348, 378, 390, 414, 450,
          504, 570,
        ]) {
          const restore = fixture.renderer.apply({
            state: fixture.state,
            models: fixture.models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
          })!
          const audit = fixture.scene.userData.hisokaFearVictory
          expectFearResponse(age)
          if (age < 180) expect(audit.reveal).toBe(0)
          if (age >= 240) expect(audit.reveal).toBe(1)
          if (age >= 294) expect(audit.expression).toBe(1)
          if (age === 150) expect(audit.gyo).toBeGreaterThan(0.7)
          if (age >= 450) {
            expect(audit.floor).toBeCloseTo(0.012, 5)
            expect(Math.abs(audit.upY)).toBeLessThan(0.15)
            expect(Math.abs(audit.roll)).toBeLessThan(0.05)
          }
          expect(fixture.models.player.visible).toBe(true)
          if (age >= 294) expect(skin.geometry).not.toBe(originalGeometry)
          restore()
          expect(skin.geometry).toBe(originalGeometry)
          expect(Array.from(originalGeometry.attributes.position.array)).toEqual(originalPositions)
          expect(snapshot(fixture.scene)).toEqual(before)
          expect(JSON.stringify(fixture.state)).toBe(state)
        }
      } finally {
        fixture.renderer.dispose()
        fixture.armour.dispose()
      }
    },
  )

  it('keeps Hisoka’s comfort camera fixed through retreat and collapse', () => {
    const fixture = setup('hisoka', 'player', 'benjamin')
    let first: unknown
    try {
      for (const age of [90, 294, 378, 450, 570]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: { ...defaultFightComfort(), camera: 0, flashes: false },
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const camera = {
          p: fixture.camera.position.toArray(),
          q: fixture.camera.quaternion.toArray(),
        }
        first ??= camera
        expect(camera).toEqual(first)
        restore()
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })

  it.each(['benjamin', 'biscuit', 'bill'] as const)(
    'uses Bill’s production combos, body plans and unchanged finale against %s',
    (target) => {
      const fixture = setup('bill', 'opponent', target)
      const before = snapshot(fixture.scene),
        state = JSON.stringify(fixture.state)
      function expectNativeCombo(age: number) {
        const audit = fixture.scene.userData.billVictory
        if (age < 343) {
          const native = billComboTrack(target).states[audit.nativeIndex]
          if (audit.contactFit === 1) expect(audit.horizontalContactError).toBeLessThan(0.025)
          expect(audit.nativeMove).toBe(native.player.attack?.moveId ?? null)
          expect(audit.nativeCombo).toBe(native.opponent.comboHits)
          if (native.opponent.pose === 'down' && native.opponent.y === 0)
            expect(audit.nativeFloor).toBeCloseTo(0.012, 5)
          expect(audit.nativePose).toEqual(
            bodyPlan(native.player, { seconds: native.frame / 60, progress: 0 })!.pose,
          )
        }
      }
      try {
        for (const age of [
          0, 5, 18, 37, 65, 95, 116, 150, 168, 195, 225, 247, 281, 319, 342, 366, 402, 456, 480,
          510, 570,
        ]) {
          const restore = fixture.renderer.apply({
            state: fixture.state,
            models: fixture.models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
          })!
          const audit = fixture.scene.userData.billVictory
          expectNativeCombo(age)
          if (age >= 402) {
            expect(audit.floor).toBeCloseTo(0.012, 5)
            expect(Math.abs(audit.upY)).toBeLessThan(0.15)
            expect(Math.abs(audit.roll)).toBeLessThan(0.05)
          }
          if (age >= 456)
            audit.gripErrors.forEach((error: number) => expect(error).toBeLessThan(0.06))
          if (age < 456) expect(audit.growth).toBe(0)
          expect(audit.picked).toBe(false)
          if (age >= 510) expect(audit.bloom).toBe(1)
          restore()
          expect(snapshot(fixture.scene)).toEqual(before)
          expect(JSON.stringify(fixture.state)).toBe(state)
        }
      } finally {
        fixture.renderer.dispose()
        fixture.armour.dispose()
      }
    },
  )

  it.each(['benjamin', 'biscuit', 'hanzo'] as const)(
    'keeps Hanzo’s sleeping body fixed, his double at the neck and %s on the native floor',
    (target) => {
      const fixture = setup('hanzo', 'opponent', target)
      const before = snapshot(fixture.scene),
        state = JSON.stringify(fixture.state)
      let bodyX: number | undefined
      try {
        for (const age of [42, 96, 138, 216, 270, 330, 360, 384, 420, 444, 467, 468, 516, 570]) {
          const restore = fixture.renderer.apply({
            state: fixture.state,
            models: fixture.models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
          })!
          const audit = fixture.scene.userData.hanzoVictory
          bodyX ??= audit.body[0]
          expect(audit.body[0]).toBe(bodyX)
          expect(audit.doubleVisible).toBe(age >= 72 && age < 468)
          if (age >= 216 && age <= 360)
            audit.gripErrors.forEach((error: number) => expect(error).toBeLessThan(0.06))
          if (age === 138) expect(audit.crossing).toBe(true)
          if (age >= 420) {
            expect(audit.floor).toBeCloseTo(0.012, 5)
            expect(Math.abs(audit.upY)).toBeLessThan(0.15)
            expect(Math.abs(audit.roll)).toBeLessThan(0.05)
          }
          if (age === 467) expect(Math.abs(audit.double[0] - audit.body[0])).toBeLessThan(0.01)
          restore()
          expect(snapshot(fixture.scene)).toEqual(before)
          expect(JSON.stringify(fixture.state)).toBe(state)
        }
      } finally {
        fixture.renderer.dispose()
        fixture.armour.dispose()
      }
    },
  )

  it.each(['hisoka', 'biscuit', 'benjamin'] as const)(
    'uses only the little-finger Judgment blade and native supine KO against non-Spider %s',
    (target) => {
      const fixture = setup('kurapika', 'opponent', target)
      const before = snapshot(fixture.scene),
        state = JSON.stringify(fixture.state)
      try {
        expect(selectVictory(fixture.state)?.variant).toBe('kurapika-judgment')
        for (const age of [42, 120, 150, 240, 330, 348, 378, 402, 480, 570]) {
          const restore = fixture.renderer.apply({
            state: fixture.state,
            models: fixture.models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
          })!
          const audit = fixture.scene.userData.kurapikaJudgmentVictory
          expect(audit.chainJail).toBe(false)
          expect(audit.chainFinger).toBe('right-little')
          if (age === 150) expect(audit.tipError).toBeLessThan(1e-6)
          if (age >= 348) expect(audit.floor).toBeCloseTo(0.012, 5)
          if (age >= 402) {
            expect(Math.abs(audit.upY)).toBeLessThan(0.15)
            expect(Math.abs(audit.roll)).toBeLessThan(0.05)
          }
          restore()
          expect(snapshot(fixture.scene)).toEqual(before)
          expect(JSON.stringify(fixture.state)).toBe(state)
        }
      } finally {
        fixture.renderer.dispose()
        fixture.armour.dispose()
      }
    },
  )

  it.each(['franklin', 'kalluto', 'biscuit'] as const)(
    'stages Biscuit’s two authored bodies and Cookie’s restorative hand treatment against %s',
    (target) => {
      const fixture = setup('biscuit', 'opponent', target)
      const before = snapshot(fixture.scene),
        state = JSON.stringify(fixture.state)
      try {
        for (const age of [42, 150, 210, 252, 300, 330, 348, 390, 420, 480, 570]) {
          const restore = fixture.renderer.apply({
            state: fixture.state,
            models: fixture.models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
          })!
          const audit = fixture.scene.userData.biscuitVictory
          expect(audit.large).toBe(age >= 210 && age < 420)
          expect(audit.cookie).toBe(age < 96 || (age >= 420 && age < 522))
          audit.treatmentErrors.forEach((error: number) => expect(error).toBeLessThan(1e-6))
          if (age === 330) expect(audit.contactError).toBeLessThan(0.05)
          if (age >= 330) {
            expect(Math.abs(audit.roll)).toBeLessThan(0.05)
            expect(audit.fallProgress).toBeGreaterThanOrEqual(0)
            expect(audit.fallProgress).toBeLessThanOrEqual(1)
            expect(audit.floor).toBeGreaterThanOrEqual(0.012 - 1e-6)
          }
          if (age >= 390) {
            expect(audit.landing).toBe(true)
            expect(audit.floor).toBeCloseTo(0.012, 5)
            expect(Math.abs(audit.upY)).toBeLessThan(0.15)
          }
          restore()
          expect(snapshot(fixture.scene)).toEqual(before)
          expect(JSON.stringify(fixture.state)).toBe(state)
        }
      } finally {
        fixture.renderer.dispose()
        fixture.armour.dispose()
      }
    },
  )

  it.each(['franklin', 'biscuit'] as const)(
    'keeps Illumi’s skull needles attached through the death and corpse salute of %s',
    (target) => {
      const fixture = setup('illumi', 'opponent', target)
      const before = snapshot(fixture.scene),
        state = JSON.stringify(fixture.state)
      try {
        for (const age of [0, 120, 132, 180, 282, 300, 348, 378, 420, 468, 510, 570]) {
          const restore = fixture.renderer.apply({
            state: fixture.state,
            models: fixture.models,
            comfort: defaultFightComfort(),
            frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
          })!
          const audit = fixture.scene.userData.illumiVictory
          const contacts = [132, 282, 300]
          expect(audit.embedded).toBe(contacts.filter((frame) => age >= frame).length)
          contacts.forEach((frame, i) => {
            if (age >= frame) expect(audit.errors[i]).toBeLessThan(0.00001)
          })
          expect(audit.dead).toBe(age >= 348)
          if (age === 378) expect(audit.fall).toBeGreaterThan(0.9)
          if (age === 510) {
            expect(audit.fall).toBe(0)
            expect(audit.bow).toBe(1)
            expect(audit.dead).toBe(true)
          }
          audit.gripErrors.forEach((error: number, index: number) =>
            expect(error, `${age}: ${index === 0 ? 'right' : 'left'} hand`).toBeLessThan(0.2),
          )
          restore()
          expect(snapshot(fixture.scene)).toEqual(before)
          expect(JSON.stringify(fixture.state)).toBe(state)
        }
      } finally {
        fixture.renderer.dispose()
        fixture.armour.dispose()
      }
    },
  )
})
