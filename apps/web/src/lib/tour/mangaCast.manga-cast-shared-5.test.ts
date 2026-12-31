import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { projectHanzo } from '@black-whale/clash/hanzoProjection'
import { fightFigureKey } from '@black-whale/clash/fighterFigure'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { combatFaceGeometry } from '@black-whale/scene-kit/tour/fightFaceReadability'
import { combatBodyGeometry } from '@black-whale/scene-kit/tour/fightBodyReadability'
import { createFightState } from '@black-whale/clash/fightState'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { glow, seen, mesh } from './mangaCast.fixtures'

describe('manga cast shared by the visit and Fighting', () => {
  it('reserves Hanzo’s tapered silhouette for the transition into Skill 4', () => {
    const ordinary = createFightState('hanzo', 'biscuit').player
    const entering = projectHanzo(ordinary)
    const active = {
      ...entering,
      hanzoProjection: { ...entering.hanzoProjection!, startupFrames: 0 },
    }
    const start = buildFightFigure({ THREE, glow, fighter: entering })
    const astral = buildFightFigure({ THREE, glow, fighter: active })
    expect(start.root.getObjectByName('hanzo-skill-four-mantle')).toBeTruthy()
    expect(start.root.getObjectByName('manga-head:hanzo')!.visible).toBe(true)
    expect(astral.root.getObjectByName('hanzo-skill-four-mantle')).toBeUndefined()
    expect(astral.root.getObjectByName('hip-left')!.visible).toBe(true)
    expect(astral.root.getObjectByName('shoulder-left')!.visible).toBe(true)
    expect(mesh(astral.root, 'eye-pupil').geometry).toBe(mesh(start.root, 'eye-pupil').geometry)
    expect(fightFigureKey(entering)).not.toBe(fightFigureKey(active))
    expect(
      fightFigureKey({
        ...entering,
        hanzoProjection: { ...entering.hanzoProjection!, startupFrames: 1 },
      }),
    ).toBe(fightFigureKey(entering))
  })

  it('shares Melody’s long hair and keeps both hands on her flute while playing', () => {
    const fighter = createFightState('melody', 'hanzo').player
    const model = buildFightFigure({ THREE, glow, fighter })
    const common = buildHumanFigure({ THREE, glow, seen: seen('melody') })
    model.animate(0, 'idle', { motion: fightBodyMotion({ fighter, seconds: 0, progress: 0 }) })
    const hair = model.root.getObjectByName('manga-layered-hair')!.children[1] as THREE.Mesh
    expect(hair.geometry).toBe(
      combatBodyGeometry(
        (common.root.getObjectByName('manga-layered-hair')!.children[1] as THREE.Mesh).geometry,
      ),
    )
    hair.geometry.computeBoundingBox()
    expect(hair.geometry.boundingBox!.min.y).toBeLessThan(-0.6)
    const flute = mesh(model.root, 'signature-flute')
    const rest = {
      parent: flute.parent,
      position: flute.position.clone(),
      scale: flute.scale.clone(),
    }
    fighter.melodyPerformance = {
      originX: fighter.x,
      startupFrames: 0,
      playingFrames: 30,
      moveId: 'melody:neutralSpecial',
    }
    model.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
    expect(flute.parent!.name).toBe('fight-chest')
    model.root.updateMatrixWorld(true)
    const tube = new THREE.Box3().setFromObject(flute)
    for (const side of ['left', 'right']) {
      const hand = model.root.getObjectByName(`hand-${side}`)!
      expect(tube.distanceToPoint(hand.getWorldPosition(new THREE.Vector3()))).toBeLessThan(0.09)
      expect(model.root.getObjectByName(`face-eye-${side}`)!.scale.y).toBeLessThan(0.2)
    }
    fighter.melodyPerformance = undefined
    model.animate(2, 'idle', { motion: fightBodyMotion({ fighter, seconds: 2, progress: 0 }) })
    expect(flute.parent).toBe(rest.parent)
    expect(flute.position.toArray()).toEqual(rest.position.toArray())
    expect(flute.scale.toArray()).toEqual(rest.scale.toArray())
    // Combat expressions resume after the flute: the concentration face is close to rest.
    expect(model.root.getObjectByName('face-eye-left')!.scale.y).toBeCloseTo(1, 1)
  })

  it('shares Yokotani’s smiling face, bob and carried law book with Fighting', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('yokotani') })
    const fighter = createFightState('yokotani', 'luini').player
    const model = buildFightFigure({ THREE, glow, fighter })
    expect(mesh(model.root, 'yokotani-wide-smile').geometry).toBe(
      mesh(common.root, 'yokotani-wide-smile').geometry,
    )
    expect(model.root.getObjectsByProperty('name', 'yokotani-smiling-eyelid')).toHaveLength(2)
    const book = model.root.getObjectByName('yokotani-code-book')!
    expect((book.children[0] as THREE.Mesh).geometry).toBe(
      (common.root.getObjectByName('yokotani-code-book')!.children[0] as THREE.Mesh).geometry,
    )
    for (const facing of [-1, 1] as const) {
      fighter.facing = facing
      model.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
      expect(book.parent!.name).toBe('hand-left')
      model.root.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(book)
      expect(Number.isFinite(box.min.x + box.max.y)).toBe(true)
    }
    expect(humanProfile(seen('luini')).hairStyle).toBe('slicked-back')
  })

  it('shares Mizaistom’s cow hat, horns and eye marking with Fighting', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('mizaistom-nana') })
    const fighter = createFightState('mizaistom', 'hisoka').player
    const model = buildFightFigure({ THREE, glow, fighter })
    for (const name of [
      'mizaistom-cow-hat',
      'mizaistom-gold-horns',
      'mizaistom-dark-eye-patch',
      'mizaistom-cow-spot-0',
    ])
      expect(mesh(model.root, name).geometry).toBe(mesh(common.root, name).geometry)
    model.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
    expect(
      model.root.getObjectByName('fight-chest')!.getObjectByName('mizaistom-cow-hat'),
    ).toBeTruthy()
    expect(model.root.getObjectByName('manga-tie')).toBeUndefined()
    expect(humanProfile(seen('mizaistom-nana')).trousers).toBe(0xeeeae0)
  })

  it('shares Gel’s turquoise slit eyes and lipstick across both modes', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('gel') })
    const fighter = createFightState('gel', 'hisoka').player
    const model = buildFightFigure({ THREE, glow, fighter })
    for (const name of ['gel-slit-pupil', 'gel-lipstick', 'gel-scalloped-neckline'])
      expect(mesh(model.root, name).geometry).toBe(mesh(common.root, name).geometry)
    const iris = mesh(model.root, 'eye-pupil')
    expect((iris.material as THREE.MeshBasicMaterial).color.getHex()).toBe(0x66bfc4)
    const slit = mesh(model.root, 'gel-slit-pupil').geometry
    slit.computeBoundingBox()
    expect(slit.boundingBox!.max.y - slit.boundingBox!.min.y).toBeGreaterThan(
      (slit.boundingBox!.max.x - slit.boundingBox!.min.x) * 3,
    )
  })

  it('keeps Cluck’s crown, train, cuffs and boots on their moving anchors', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('cluck') })
    const fighter = createFightState('cluck', 'hisoka').player
    const fighting = buildFightFigure({ THREE, glow, fighter })
    for (const name of [
      'cluck-feather-crown-white',
      'cluck-feather-train-teal',
      'cluck-bodice-feathers-white',
      'cluck-cuff-feathers-white',
      'cluck-boot-laces',
      'cluck-turquoise-ribbons',
    ])
      expect(mesh(fighting.root, name).geometry).toBe(mesh(common.root, name).geometry)
    const train = fighting.root.getObjectByName('cluck-feather-train')!
    const anchor = train.parent
    for (const facing of [-1, 1] as const) {
      fighter.facing = facing
      fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
      const chest = fighting.root.getObjectByName('fight-chest')!
      expect(chest.getObjectByName('cluck-feather-crown')).toBeTruthy()
      expect(chest.getObjectByName('cluck-bodice-feathers')).toBeTruthy()
      expect(chest.getObjectByName('cluck-feather-train')).toBeUndefined()
      expect(train.parent).toBe(anchor)
      for (const side of ['left', 'right']) {
        expect(
          fighting.root.getObjectByName(`elbow-${side}`)!.getObjectByName('cluck-cuff-feathers'),
        ).toBeTruthy()
        expect(
          fighting.root.getObjectByName(`knee-${side}`)!.getObjectByName('cluck-boot-laces'),
        ).toBeTruthy()
      }
      fighting.root.updateMatrixWorld(true)
      expect(new THREE.Box3().setFromObject(train).isEmpty()).toBe(false)
    }
  })

  it('shares Saiyu’s monkey likeness and keeps his tail on the hips in combat', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('saiyu') })
    const fighter = createFightState('saiyu', 'hisoka').player
    const fighting = buildFightFigure({ THREE, glow, fighter })
    for (const name of [
      'saiyu-gold-circlet',
      'saiyu-curled-tail',
      'saiyu-knee-scroll',
      'saiyu-abdominal-lines',
      'saiyu-gold-emblem-top',
    ])
      expect(mesh(fighting.root, name).geometry).toBe(mesh(common.root, name).geometry)
    for (const name of ['saiyu-large-ears', 'saiyu-shaved-heart']) {
      expect(mesh(fighting.root, name).geometry).toBe(
        combatFaceGeometry(mesh(common.root, name).geometry),
      )
      expect(mesh(common.root, name).geometry.getAttribute('color')).toBeUndefined()
    }
    const tail = mesh(fighting.root, 'saiyu-curled-tail')
    const rest = tail.position.clone()
    for (const facing of [-1, 1] as const) {
      fighter.facing = facing
      fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
      const chest = fighting.root.getObjectByName('fight-chest')!
      expect(chest.getObjectByName('saiyu-gold-circlet')).toBeTruthy()
      expect(chest.getObjectByName('saiyu-curled-tail')).toBeUndefined()
      expect(tail.position.toArray()).toEqual(rest.toArray())
      for (const side of ['left', 'right']) {
        expect(
          fighting.root.getObjectByName(`elbow-${side}`)!.getObjectByName('saiyu-gold-bracer'),
        ).toBeTruthy()
        expect(
          fighting.root.getObjectByName(`knee-${side}`)!.getObjectByName('saiyu-knee-scroll'),
        ).toBeTruthy()
      }
      fighting.root.updateMatrixWorld(true)
      expect(new THREE.Box3().setFromObject(tail).isEmpty()).toBe(false)
    }
    expect(humanProfile(seen('saiyu')).hairStyle).toBe('short')
    expect(humanProfile(seen('saiyu')).hair).toBe(0xb9b65b)
  })

  it('keeps Bill and Basho’s reference faces, suits and badges shared with Fighting', () => {
    for (const [id, detail] of [
      ['bill', 'bill-tired-eye-folds'],
      ['basho', 'basho-connected-mutton-chops'],
    ] as const) {
      const common = buildHumanFigure({ THREE, glow, seen: seen(id) })
      const fighter = createFightState(id, 'hisoka').player
      const fighting = buildFightFigure({ THREE, glow, fighter })
      expect(mesh(fighting.root, detail).geometry).toBe(mesh(common.root, detail).geometry)
      const hair = (root: THREE.Object3D) =>
        (root.getObjectByName('manga-layered-hair')!.children[1] as THREE.Mesh).geometry
      expect(hair(fighting.root)).toBe(combatBodyGeometry(hair(common.root)))
      expect(humanProfile(seen(id)).clothing).toBe('suit')
      for (const facing of [-1, 1] as const) {
        fighter.facing = facing
        fighting.animate(1, 'idle', {
          motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }),
        })
        const chest = fighting.root.getObjectByName('fight-chest')!
        expect(chest.getObjectByName(detail)).toBeTruthy()
        expect(chest.getObjectByName(`${id}-hunter-badge`)).toBeTruthy()
      }
      if (id === 'basho') {
        expect(fighting.root.getObjectByName('manga-facial-hair')).toBeUndefined()
        expect(mesh(fighting.root, 'basho-jaw-stubble').geometry).toBe(
          mesh(common.root, 'basho-jaw-stubble').geometry,
        )
      }
    }
  })

  it('keeps the adult transformation and physical disguise compatible with named faces', () => {
    const base = createFightState('biscuit', 'illumi')
    const adult = buildFightFigure({
      THREE,
      glow,
      fighter: { ...base.player, biscuitTrueForm: true },
    })
    expect(adult.root.name).toBe('biscuit-true-form')
    expect(adult.root.getObjectByName('manga-head:biscuit-krueger')).toBeTruthy()
    expect(adult.root.getObjectByName('biscuit-true-form-crop-top')).toBeTruthy()
    expect(adult.root.getObjectByName('biscuit-petal-skirt')).toBeUndefined()
    const compact = buildFightFigure({ THREE, glow, fighter: base.player })
    expect(compact.root.getObjectByName('biscuit-laced-bun')).toBeTruthy()
    expect(compact.root.getObjectByName('biscuit-bodyguard-cuff')).toBeTruthy()
    expect(compact.root.getObjectByName('biscuit-royal-bodyguard-suit')).toBeTruthy()
    expect(compact.root.getObjectByName('manga-tie')).toBeTruthy()
    expect(compact.root.getObjectByName('biscuit-petal-skirt')).toBeUndefined()
    expect(compact.root.getObjectByName('biscuit-true-form-crop-top')).toBeUndefined()
    const disguised = buildFightFigure({
      THREE,
      glow,
      fighter: { ...base.opponent, illumi: { ...base.opponent.illumi!, disguised: true } },
    })
    expect(disguised.root.getObjectByName('manga-head:illumi')).toBeTruthy()
    expect(mesh(disguised.root, 'eye-pupil').geometry).not.toBe(
      mesh(buildFightFigure({ THREE, glow, fighter: base.opponent }).root, 'eye-pupil').geometry,
    )
  })
})
