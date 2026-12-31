import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { selectVictory } from './catalogue'
import { snapshot, setup } from './rendererTestRig'

// The card's canvas printing is covered by the real browser fixture.
vi.mock('./card', () => ({ createVictoryCard: () => new THREE.Group() }))

describe('live victory renderer', () => {
  it('extracts only blood while alive, then cleans the corpse and returns the last ordinary object', () => {
    const fixture = setup('shizuku', 'opponent', 'franklin')
    const before = snapshot(fixture.scene),
      state = JSON.stringify(fixture.state)
    const { background, fog } = fixture.scene
    const { fov } = fixture.camera
    function expectAbsorption(age: number) {
      const audit = fixture.scene.userData.shizukuVictory
      if (age < 339) {
        expect(audit.absorption).toBe(0)
        expect(fixture.models.player.scale.toArray()).toEqual([1, 1, 1])
      }
      expect(audit.bloodVisible).toBe(age >= 120 && age < 285)
      expect(audit.sucking).toBe((age >= 120 && age < 285) || (age >= 339 && age < 450))
      if (age === 365) expect(audit.absorption).toBeGreaterThan(0)
    }
    function expectBodyAndButton(age: number) {
      const audit = fixture.scene.userData.shizukuVictory
      if (age === 272) {
        const trailing = fixture.models.player.getObjectByName('knee-left')!
        const buckled = fixture.models.player.getObjectByName('knee-right')!
        expect(buckled.rotation.x).toBeGreaterThan(trailing.rotation.x)
      }
      if (age === 380 || age === 384) {
        const body = fixture.models.player
        const shoes = ['left', 'right'].map((side) =>
          body.getObjectByName(`knee-${side}`)!.children[1].getWorldPosition(new THREE.Vector3()),
        )
        const mouth = new THREE.Vector3().fromArray(audit.mouth)
        expect(body.scale.toArray()).toEqual([1, 1, 1])
        expect(shoes[0].lerp(shoes[1], 0.5).distanceTo(mouth)).toBeLessThan(0.06)
      }
      if (age === 401) {
        const { x, y } = fixture.models.player.scale
        expect(x).toBeLessThan(y)
        expect(y).toBeLessThan(1)
      }
      if (age >= 411) expect(fixture.models.player.visible).toBe(false)
      if (age === 450) expect(audit.buttonVisible).toBe(false)
      if (age >= 483) {
        expect(audit.returned).toBe(true)
        expect(audit.buttonVisible).toBe(true)
      }
    }
    try {
      expect(selectVictory(fixture.state)?.duration).toBe(9)
      for (const age of [
        0, 82, 119, 120, 235, 272, 285, 291, 309, 324, 365, 380, 384, 401, 411, 450, 462, 483, 539,
      ]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const audit = fixture.scene.userData.shizukuVictory
        expectAbsorption(age)
        expectBodyAndButton(age)
        if (age >= 246)
          fixture.models.player.traverse((node) => {
            if (node.name === 'contact-shadow') expect(node.visible).toBe(false)
          })
        audit.gripErrors.forEach((error: number, index: number) => {
          expect(error, `Hand ${index} at frame ${age}`).toBeLessThan(0.05)
        })
        expect(fixture.scene.fog).not.toBe(fog)
        if (age === 0) expect(fixture.camera.fov).toBe(32)
        if (age === 120) expect(fixture.camera.fov).toBe(39)
        if (age === 291) expect(fixture.camera.fov).toBe(40)
        restore()
        expect(fixture.camera.fov).toBe(fov)
        expect(fixture.scene.fog).toBe(fog)
        expect(fixture.scene.background).toBe(background)
        expect(snapshot(fixture.scene)).toEqual(before)
        expect(JSON.stringify(fixture.state)).toBe(state)
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })
  it('keeps Machi’s fingers connected while sectioning, suturing and releasing the real target', () => {
    const fixture = setup('machi', 'opponent', 'biscuit')
    const before = snapshot(fixture.scene),
      state = JSON.stringify(fixture.state)
    const geometry = (fixture.models.player.getObjectByName('hand-left') as THREE.Mesh).geometry
    const disposed = vi.spyOn(geometry, 'dispose')
    try {
      for (const age of [42, 144, 270, 306, 378, 402, 420, 486, 570]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const audit = fixture.scene.userData.machiVictory
        if (age >= 42 && age < 420)
          expect(
            new THREE.Vector3()
              .fromArray(audit.trackingEnd)
              .distanceTo(new THREE.Vector3().fromArray(audit.marker)),
          ).toBeLessThan(1e-6)
        if (age >= 282) {
          expect(audit.sectionCentres).toHaveLength(4)
          expect(fixture.models.player.visible).toBe(false)
        }
        if (age === 270) expect(audit.controllingLength).toBeLessThan(1)
        if (age === 378) {
          expect(audit.sutured).toBe(true)
          expect(
            Math.max(...audit.sectionCentres.map((p: number[]) => p[0])) -
              Math.min(...audit.sectionCentres.map((p: number[]) => p[0])),
          ).toBeLessThan(1e-6)
        }
        if (age >= 420) expect(audit.released).toBe(true)
        restore()
        expect(snapshot(fixture.scene)).toEqual(before)
        expect(JSON.stringify(fixture.state)).toBe(state)
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
      expect(disposed).not.toHaveBeenCalled()
      disposed.mockRestore()
    }
  })
  it('attaches Kalluto’s marker before the laugh, tempest and progressive shredding', () => {
    const fixture = setup('kalluto', 'opponent', 'biscuit')
    const before = snapshot(fixture.scene),
      state = JSON.stringify(fixture.state)
    try {
      for (const age of [42, 84, 108, 246, 330, 366, 450, 570]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const audit = fixture.scene.userData.kallutoVictory
        if (age >= 84)
          expect(
            new THREE.Vector3()
              .fromArray(audit.marker)
              .distanceTo(new THREE.Vector3().fromArray(audit.attachment)),
          ).toBeLessThan(1e-6)
        if (age === 108) expect(audit.laugh).toBeGreaterThan(0.9)
        if (age === 246) expect(audit.paperCount).toBe(8192)
        if (age === 330) expect(audit.paperCount).toBe(12288)
        if (age < 318) expect(audit.shredding).toBe(0)
        if (age === 366) expect(audit.shredding).toBeGreaterThan(0)
        if (age >= 450) expect(fixture.models.player.visible).toBe(false)
        restore()
        expect(snapshot(fixture.scene)).toEqual(before)
        expect(JSON.stringify(fixture.state)).toBe(state)
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })
  it('keeps Camilla’s wide camera still when camera movement is disabled', () => {
    const fixture = setup('camilla', 'player')
    let first: number[] | undefined
    try {
      for (const age of [130, 270, 330, 420, 500]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: { ...defaultFightComfort(), camera: 0 },
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const pose = [...fixture.camera.position.toArray(), ...fixture.camera.quaternion.toArray()]
        first ??= pose
        expect(pose).toEqual(first)
        restore()
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })
  it('stages Camilla’s paws, tail-to-lip return, and ordered revival without mutating the duel', () => {
    const fixture = setup('camilla', 'opponent', 'biscuit')
    const before = snapshot(fixture.scene),
      state = JSON.stringify(fixture.state)
    let openingCameraX = 0
    let revealCameraX = 0
    function expectCameraMovement(age: number) {
      if (age === 12) openingCameraX = fixture.camera.position.x
      if (age === 107) expect(fixture.camera.position.x).toBeLessThan(openingCameraX - 1)
      if (age === 144) revealCameraX = fixture.camera.position.x
      if (age === 230) expect(fixture.camera.position.x).toBeGreaterThan(revealCameraX + 1)
    }
    function expectCapture(age: number) {
      const audit = fixture.scene.userData.camillaVictory
      if (age === 28) expect(audit.fall).toBeLessThan(0.2)
      if (age === 53) expect(audit.fall).toBe(1)
      if (age === 230) expect(audit.struggle).toBe(1)
      if (age === 259) expect(audit.compression).toBeGreaterThan(0.5)
      if (age === 273) expect(audit.struggle).toBe(0)
      const paw = fixture.scene.getObjectByName('camilla-landing-paw')!
      expect(paw.visible).toBe(age === 107)
      if (age === 170 || age === 230)
        audit.contacts.forEach((contact: { error: number }) =>
          expect(contact.error).toBeLessThan(0.04 * audit.ratio),
        )
    }
    function expectEnergyTransfer(age: number) {
      const audit = fixture.scene.userData.camillaVictory
      if (age === 170 || age === 230) expect(audit.energyVisible).toBe(false)
      if (age === 320 || age === 419) expect(audit.energyVisible).toBe(true)
      if (age >= 377) expect(fixture.models.player.visible).toBe(false)
      if (age === 419 || age === 442) {
        const drop = new THREE.Vector3(...audit.drop)
        expect(drop.x).toBeCloseTo(audit.lips.x)
        expect(drop.z).toBeCloseTo(audit.lips.z)
        expect(drop.y - audit.lips.y).toBeCloseTo(age === 419 ? 0.43 : 0.035, 2)
      }
    }
    function expectRevival(age: number) {
      const audit = fixture.scene.userData.camillaVictory
      if (age === 463)
        expect([audit.hand, audit.breath, audit.eyes, audit.rise]).toEqual([0, 0, 0, 0])
      if (age === 480) expect(audit.hand).toBeGreaterThan(0.5)
      if (age === 501) expect(audit.breath).toBeCloseTo(1)
      if (age < 522) expect(audit.eyes).toBe(0)
      if (age === 532) expect(audit.eyes).toBe(1)
      if (age === 552) expect(audit.rise).toBeGreaterThan(0)
      if (age === 594) expect(audit.rise).toBe(1)
    }
    try {
      for (const age of [
        12, 28, 53, 107, 144, 170, 230, 259, 273, 320, 377, 419, 442, 463, 480, 501, 515, 532, 552,
        594,
      ]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const audit = fixture.scene.userData.camillaVictory
        expect(audit.zetsu).toBe(true)
        expectCameraMovement(age)
        expectCapture(age)
        expectEnergyTransfer(age)
        expectRevival(age)
        restore()
        expect(snapshot(fixture.scene)).toEqual(before)
        expect(JSON.stringify(fixture.state)).toBe(state)
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })
  it('anchors Grimmel to the real hands and contacts the target on the release timeline', () => {
    const fixture = setup('halkenburg', 'opponent', 'biscuit')
    const before = snapshot(fixture.scene),
      state = JSON.stringify(fixture.state)
    try {
      for (const age of [132, 258, 300, 324, 372, 430]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const audit = fixture.scene.userData.halkenburgVictory
        expect(audit.supporters).toBe(3)
        expect(
          new THREE.Vector3(...audit.grip).distanceTo(
            fixture.models.opponent
              .getObjectByName('hand-left')!
              .getWorldPosition(new THREE.Vector3()),
          ),
        ).toBeLessThan(1e-10)
        expect(
          new THREE.Vector3(...audit.nock).distanceTo(
            fixture.models.opponent
              .getObjectByName('hand-right')!
              .getWorldPosition(new THREE.Vector3()),
          ),
        ).toBeLessThan(1e-10)
        if (age === 324) expect(audit.contactError).toBeLessThan(1e-6)
        restore()
        expect(snapshot(fixture.scene)).toEqual(before)
        expect(JSON.stringify(fixture.state)).toBe(state)
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })
  it('plants Leorio’s floor strike and carries the victim into the ceiling with all state restored', () => {
    const fixture = setup('leorio', 'opponent', 'biscuit')
    const before = snapshot(fixture.scene),
      state = JSON.stringify(fixture.state)
    try {
      for (const age of [102, 330, 348, 386, 420, 465]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const audit = fixture.scene.userData.leorioVictory
        if (age === 330) expect(audit.floorHand[1]).toBeLessThan(0.2)
        if (age === 420) {
          expect(audit.progress).toBe(1)
          expect(Math.abs(audit.head[1] - audit.roofHeight)).toBeLessThan(0.2)
          expect(fixture.scene.getObjectByName('leorio-ceiling-impact')!.visible).toBe(true)
        }
        restore()
        expect(snapshot(fixture.scene)).toEqual(before)
        expect(JSON.stringify(fixture.state)).toBe(state)
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })
  it('converges the two fish brands exactly when the book closes, then removes the victim', () => {
    const fixture = setup('chrollo', 'player', 'hisoka')
    const before = snapshot(fixture.scene),
      state = JSON.stringify(fixture.state)
    try {
      for (const age of [218, 330, 389, 390, 410]) {
        const restore = fixture.renderer.apply({
          state: fixture.state,
          models: fixture.models,
          comfort: defaultFightComfort(),
          frame: { ...selectVictory(fixture.state)!, active: true, elapsed: age / 60 },
        })!
        const audit = fixture.scene.userData.chrolloFishVictory
        expect(audit.fishCount).toBe(2)
        expect(audit.brands).toEqual(['sun', 'moon'])
        if (age === 390) {
          expect(
            new THREE.Vector3(...audit.brandsWorld[0]).distanceTo(
              new THREE.Vector3(...audit.brandsWorld[1]),
            ),
          ).toBeLessThan(0.00001)
          expect(audit.bookClosed).toBe(true)
          expect(fixture.scene.getObjectByName('indoor-fish-sun')!.visible).toBe(false)
          const leaf = fixture.models.player.getObjectByName('book-leaf:1:combat-joint')!
          expect(leaf.rotation.z).toBeCloseTo(Math.PI / 2)
        }
        if (age === 410) expect(fixture.models.opponent.visible).toBe(false)
        restore()
        expect(snapshot(fixture.scene)).toEqual(before)
        expect(JSON.stringify(fixture.state)).toBe(state)
      }
    } finally {
      fixture.renderer.dispose()
      fixture.armour.dispose()
    }
  })
})
