import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import catalogue from '../../../../../data/characters/appearance.json'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { combatBodyGeometry } from '@black-whale/scene-kit/tour/fightBodyReadability'
import { createFightState } from '@black-whale/clash/fightState'
import { addBonolenovBattleArmor } from '@black-whale/scene-kit/tour/bonolenovBattleArmor'
import { emptyBattleCantabile } from '@black-whale/clash/battleCantabileTypes'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { glow, seen, mesh } from './mangaCast.fixtures'

describe('manga cast shared by the visit and Fighting', () => {
  it('shares Salé-salé’s round face, smile, right-ear rings and light robe with Clash', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('prince-salesale') })
    const fighter = createFightState('salesale', 'hisoka').player
    const fighting = buildFightFigure({ THREE, glow, fighter })
    for (const name of [
      'salesale-cheek-and-chin-folds',
      'salesale-dark-ear-ring',
      'salesale-long-light-robe',
      'salesale-belt-knot',
      'salesale-boot-shaft',
    ])
      expect(mesh(fighting.root, name).geometry).toBe(mesh(common.root, name).geometry)
    expect(common.root.getObjectByName('signature-lips')).toBeUndefined()
    const mouth = mesh(common.root, 'face-mouth')
    expect(mouth.getObjectByName('salesale-smile-teeth')).toBeTruthy()
    const teeth = mesh(common.root, 'salesale-smile-teeth').geometry
    const animatedTeeth = mesh(fighting.root, 'salesale-smile-teeth').geometry
    expect([...animatedTeeth.getAttribute('position').array]).toEqual([
      ...teeth.getAttribute('position').array,
    ])
    expect([...animatedTeeth.index!.array]).toEqual([...teeth.index!.array])
    const head = common.root.getObjectByName('manga-head:prince-salesale')!
    const rings = head.getObjectByName('salesale-right-ear-piercings')!
    expect(rings.children).toHaveLength(3)
    expect(rings.children.every((node) => node.position.x < 0)).toBe(true)
    common.root.updateMatrixWorld(true)
    const origin = head.localToWorld(new THREE.Vector3(-0.067, 0.012, 1))
    const ray = new THREE.Raycaster(
      origin,
      new THREE.Vector3(0, 0, -1).transformDirection(head.matrixWorld),
    )
    const eye = ray.intersectObject(head.getObjectByName('face-eye-left')!, true)
    const skin = ray.intersectObject(head.getObjectByName('manga-face')!.children[1])[0]
    expect(eye.length).toBeGreaterThan(0)
    expect(eye[0].distance).toBeLessThan(skin.distance)
    fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
    expect(
      fighting.root.getObjectByName('fight-chest')!.getObjectByName('salesale-wrapped-lapel'),
    ).toBeTruthy()
    expect(
      fighting.root.getObjectByName('fight-chest')!.getObjectByName('salesale-cloth-belt'),
    ).toBeTruthy()
    for (const side of ['left', 'right']) {
      expect(
        fighting.root.getObjectByName(`elbow-${side}`)!.getObjectByName('salesale-robe-cuff'),
      ).toBeTruthy()
      expect(
        fighting.root.getObjectByName(`knee-${side}`)!.getObjectByName('salesale-boot-shaft'),
      ).toBeTruthy()
    }
  })

  it('shares Luzurus’s swept puffs, face and articulated reference outfit with Clash', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('prince-luzurus') })
    const fighter = createFightState('luzurus', 'hisoka').player
    const fighting = buildFightFigure({ THREE, glow, fighter, readability: false })
    for (const name of [
      'face-relief',
      'luzurus-light-stubble',
      'luzurus-puff-tie',
      'luzurus-vest-fringe',
      'luzurus-wrapped-sash',
      'luzurus-slipper-pattern',
    ])
      expect(mesh(fighting.root, name).geometry).toBe(mesh(common.root, name).geometry)
    const head = common.root.getObjectByName('manga-head:prince-luzurus')!
    expect(head.children.filter((node) => node.name === 'luzurus-puff-tie')).toHaveLength(2)
    const hair = head.getObjectByName('manga-layered-hair')!.children[1] as THREE.Mesh
    hair.geometry.computeBoundingBox()
    expect(hair.geometry.boundingBox!.max.x).toBeGreaterThan(0.44)
    expect(hair.geometry.boundingBox!.min.x).toBeLessThan(-0.44)
    common.root.updateMatrixWorld(true)
    const face = head.getObjectByName('manga-face')!.children[1]
    for (const [x, y] of [
      [0, 0.19],
      [-0.06, 0.17],
      [0.06, 0.17],
    ]) {
      const ray = new THREE.Raycaster(
        head.localToWorld(new THREE.Vector3(x, y, 1)),
        new THREE.Vector3(0, 0, -1).transformDirection(head.matrixWorld),
      )
      const scalpHit = ray.intersectObject(hair)[0],
        skinHit = ray.intersectObject(face)[0]
      expect(scalpHit).toBeTruthy()
      expect(skinHit).toBeTruthy()
      expect(scalpHit.distance).toBeLessThan(skinHit.distance)
    }
    fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
    expect(
      fighting.root.getObjectByName('fight-chest')!.getObjectByName('luzurus-vest-fringe'),
    ).toBeTruthy()
    for (const side of ['left', 'right']) {
      expect(
        fighting.root.getObjectByName(`knee-${side}`)!.getObjectByName('luzurus-trouser-folds'),
      ).toBeTruthy()
      expect(
        fighting.root
          .getObjectByName(`elbow-${side}`)!
          .getObjectByName('luzurus-loose-sleeve-cuff'),
      ).toBeTruthy()
    }
  })

  it('shares Morena’s reference details with Clash and keeps her dress on its joints', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('morena-prudo') })
    const fighter = createFightState('morena', 'hisoka').player
    const fighting = buildFightFigure({ THREE, glow, fighter })
    for (const name of [
      'morena-thorn-crown',
      'morena-scar',
      'morena-fitted-bodice',
      'morena-black-boot',
    ])
      expect(mesh(fighting.root, name).geometry).toBe(mesh(common.root, name).geometry)
    const head = common.root.getObjectByName('manga-head:morena-prudo')!
    expect(head.children.filter((node) => node.name === 'morena-scar')).toHaveLength(2)
    const piercings = head.getObjectByName('morena-left-ear-piercings')!
    expect(piercings.children).toHaveLength(16)
    expect(piercings.children.every((node) => node.position.x > 0)).toBe(true)
    expect(common.root.getObjectByName('morena-stitch-crown')).toBeUndefined()
    expect(common.root.getObjectByName('face-eye-base-left')).toBeUndefined()
    const pupil = mesh(common.root, 'eye-pupil')
    expect((pupil.material as THREE.MeshBasicMaterial).color.getHex()).toBe(0x795137)
    fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
    const chest = fighting.root.getObjectByName('fight-chest')!
    expect(chest.getObjectByName('morena-fitted-bodice')).toBeTruthy()
    expect(chest.getObjectByName('morena-thorn-crown')).toBeTruthy()
    expect(
      fighting.root.getObjectByName('knee-left')!.getObjectByName('morena-black-boot'),
    ).toBeTruthy()
    expect(
      fighting.root
        .getObjectByName('shoulder-left')!
        .getObjectByName('morena-off-shoulder-sleeve-edge'),
    ).toBeTruthy()
  })

  it('keeps Morena’s part above the forehead and her scalp covered in close-ups', () => {
    const model = buildHumanFigure({ THREE, glow, seen: seen('morena-prudo') })
    const head = model.root.getObjectByName('manga-head:morena-prudo')!
    const hair = head.getObjectByName('manga-layered-hair')!.children[1]
    const face = head.getObjectByName('manga-face')!.children[1]
    model.root.updateMatrixWorld(true)

    const ray = new THREE.Raycaster()
    const aimAt = (x: number, y: number) => {
      ray.set(
        head.localToWorld(new THREE.Vector3(x, y, 1)),
        new THREE.Vector3(0, 0, -1).transformDirection(head.matrixWorld),
      )
    }
    for (const x of [-0.051, 0, 0.051]) {
      aimAt(x, 0.187)
      const scalp = ray.intersectObject(hair)[0]
      const skin = ray.intersectObject(face)[0]
      expect(scalp?.distance).toBeLessThan(skin.distance)
    }

    aimAt(0, 0.144)
    const skin = ray.intersectObject(face)[0]
    const behind = ray.intersectObject(hair).filter((hit) => hit.distance < skin.distance)
    expect(behind).toHaveLength(0)
  })

  it.each(catalogue.declared.map((entry) => entry.id))(
    'builds and articulates %s without losing facial identity',
    (id) => {
      const model = buildHumanFigure({ THREE, glow, seen: seen(id) })
      expect(model.root.getObjectByName('face-eye-left')).toBeTruthy()
      expect(model.root.getObjectByName('face-mouth')).toBeTruthy()
      for (const pose of ['idle', 'walk', 'guard', 'fallen'] as const) {
        model.animate(0.3, pose)
        model.root.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(model.lod.near)
        expect(Number.isFinite(box.min.x + box.min.y + box.max.z)).toBe(true)
        expect(box.max.y - box.min.y).toBeGreaterThan(0.1)
      }
      expect(model.lod.far.children).toHaveLength(3)
      expect(model.lod.far.getObjectByName('manga-layered-hair')).toBeUndefined()
    },
  )

  it.each(FIGHTING_ROSTER)('uses the declared shared face for $name', (definition) => {
    const appearance = seen(definition.modelId)
    expect(humanProfile(appearance).likeness).toBe(definition.modelId)
    const common = buildHumanFigure({ THREE, glow, seen: appearance })
    const fighter = createFightState(definition.id, 'hisoka').player
    const fighting = buildFightFigure({ THREE, glow, fighter })
    expect(mesh(fighting.root, 'eye-pupil').geometry).toBe(mesh(common.root, 'eye-pupil').geometry)
    fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
    expect(fighting.root.getObjectByName('fight-chest')).toBeTruthy()
    expect(fighting.root.getObjectByName('face-mouth')).toBeTruthy()
  })

  it('keeps the supplied reference outfits on the same rig in both modes', () => {
    const cases = [
      ['leorio', 'manga-tie'],
      ['shizuku', 'shizuku-cross-pendant'],
      ['machi', 'machi-sash-cord'],
      ['feitan', 'feitan-scarf-emblem'],
      ['hisoka', 'hisoka-waistcoat-trim'],
      ['tserriednich', 'tserriednich-shoulder-bag'],
      ['padaille', 'padaille-crew-neck'],
      ['luini', 'luini-horizontal-fasteners'],
      ['mizaistom', 'mizaistom-high-collar'],
      ['gel', 'gel-scalloped-neckline'],
      ['cluck', 'cluck-black-choker'],
      ['saiyu', 'saiyu-cropped-vest'],
      ['bill', 'bill-hunter-badge'],
      ['basho', 'basho-hunter-badge'],
    ] as const
    for (const [id, detail] of cases) {
      const definition = FIGHTING_ROSTER.find((entry) => entry.id === id)!
      const common = buildHumanFigure({ THREE, glow, seen: seen(definition.modelId) })
      const fighter = createFightState(id, 'hisoka').player
      const fighting = buildFightFigure({ THREE, glow, fighter })
      expect(mesh(fighting.root, detail).geometry).toBe(mesh(common.root, detail).geometry)
      fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
      expect(fighting.root.getObjectByName('fight-chest')!.getObjectByName(detail)).toBeTruthy()
    }
    expect(humanProfile(seen('shizuku-murasaki')).clothing).toBe('civilian')
    expect(humanProfile(seen('hisoka')).hair).toBe(0x74429a)
  })

  it('shares the latest royal and military reference details with Fighting', () => {
    for (const [modelId, detail] of [
      ['prince-halkenburg', 'halkenburg-pinstripe-suit'],
      ['beyond-netero', 'beyond-loose-robe'],
      ['longhi', 'manga-tie'],
      ['furykov', 'furykov-tall-boot'],
      ['prince-benjamin', 'benjamin-temple-tufts'],
    ]) {
      const definition = FIGHTING_ROSTER.find((entry) => entry.modelId === modelId)!
      const common = buildHumanFigure({ THREE, glow, seen: seen(modelId) })
      const fighter = createFightState(definition.id, 'hisoka').player
      const fighting = buildFightFigure({ THREE, glow, fighter })
      expect(mesh(fighting.root, detail).geometry).toBe(mesh(common.root, detail).geometry)
    }
    const beyond = buildHumanFigure({ THREE, glow, seen: seen('beyond-netero') })
    const beard = mesh(beyond.root, 'signature-beard').geometry
    beard.computeBoundingBox()
    expect(beard.boundingBox!.min.y).toBeLessThan(-0.8)
    for (const id of ['prince-halkenburg', 'furykov'])
      expect(humanProfile(seen(id)).signatures).not.toContain('glasses-round')
  })

  it('shares the feathered Battle Cantabile form and its spear with Fighting', () => {
    const common = buildHumanFigure({ THREE, glow, seen: seen('bonolenov-ndongo') })
    addBonolenovBattleArmor({ THREE, glow, model: common })
    const fighter = createFightState('bonolenov', 'hisoka').player
    fighter.battleCantabile = { ...emptyBattleCantabile(), prologue: true }
    const fighting = buildFightFigure({ THREE, glow, fighter })
    for (const name of ['bonolenov-prologue-feather-crown', 'bonolenov-prologue-feather-skirt'])
      expect(mesh(fighting.root, name).geometry).toBe(mesh(common.root, name).geometry)
    expect(
      fighting.root.getObjectByName('hand-right')!.getObjectByName('bonolenov-prologue-spear'),
    ).toBeTruthy()
    fighting.animate(1, 'idle', { motion: fightBodyMotion({ fighter, seconds: 1, progress: 0 }) })
    expect(fighting.root.getObjectByName('bonolenov-prologue-attire')!.parent!.name).toBe(
      'fight-chest',
    )
  })

  it('shares the supplied Rihan, Hinrigh, Zakuro and Terebellum references across modes', () => {
    const cases = [
      ['rihan', 'rihan-puffer-zipper'],
      ['hinrigh-biganduffno', 'hinrigh-wide-jacket-stripes'],
      ['zakuro-custard', 'zakuro-high-collar'],
      ['terebellum', 'terebellum-jacket-zipper'],
    ] as const
    for (const [id, detail] of cases) {
      const definition = FIGHTING_ROSTER.find((entry) => entry.modelId === id)!
      const common = buildHumanFigure({ THREE, glow, seen: seen(id) })
      const fighter = createFightState(definition.id, 'hisoka').player
      const fighting = buildFightFigure({ THREE, glow, fighter })
      expect(mesh(fighting.root, detail).geometry).toBe(mesh(common.root, detail).geometry)
      const commonHair = common.root.getObjectByName('manga-layered-hair')!
        .children[1] as THREE.Mesh
      const fightHair = fighting.root.getObjectByName('manga-layered-hair')!
        .children[1] as THREE.Mesh
      expect(fightHair.geometry).toBe(combatBodyGeometry(commonHair.geometry))
      for (const action of ['guard', 'light', 'heavy'] as const) {
        fighter.pose = action
        fighter.attack =
          action === 'guard'
            ? null
            : {
                kind: action,
                variant: 'standing',
                frame: 4,
                impacted: false,
                auraCharged: false,
                concealed: false,
                hatsuSource: null,
                projectileSpawned: false,
                reversal: false,
              }
        fighting.animate(1, 'idle', {
          motion: fightBodyMotion({ fighter, seconds: 1, progress: 0.4 }),
        })
        expect(fighting.root.getObjectByName('fight-chest')!.getObjectByName(detail)).toBeTruthy()
      }
      if (id === 'rihan') {
        commonHair.geometry.computeBoundingBox()
        expect(commonHair.geometry.boundingBox!.min.y).toBeLessThan(-0.5)
      }
      if (id === 'terebellum') {
        expect(
          fighting.root.getObjectByName('knee-left')!.getObjectByName('terebellum-trouser-trim'),
        ).toBeTruthy()
        expect(
          fighting.root.getObjectByName('elbow-left')!.getObjectByName('sport-sleeve-piping'),
        ).toBeTruthy()
      }
      expect(mesh(fighting.root, 'manga-underworld-face-details').geometry).toBe(
        mesh(common.root, 'manga-underworld-face-details').geometry,
      )
    }
    expect(humanProfile(seen('rihan')).clothing).toBe('civilian')
    expect(humanProfile(seen('zakuro-custard')).expression).toBe('anxious')
  })
})
