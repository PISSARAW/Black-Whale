import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { buildBasicApparition } from '@black-whale/scene-kit/tour/apparitionBasicView'
import { ApparitionView } from './ApparitionView'
import type { PortalRenderer } from './PortalRenderer'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { createFightState } from '@black-whale/clash/fightState'
import { finishFightModel } from '../fighting/fighterModelFinish'

const glow = (color: number, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })

function seen(identity: string): HumanLook {
  return {
    id: `shared:${identity}`,
    kind: 'avatar',
    spaceId: 'room',
    tierId: 'tier-1',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human: { role: 'witness', identity, pose: 'idle', aura: 'none' },
  }
}

function named(root: THREE.Object3D, name: string): THREE.Mesh[] {
  const found: THREE.Mesh[] = []
  root.traverse((node) => {
    if (node.name === name) found.push(node as THREE.Mesh)
  })
  return found
}

const DETAILS = [
  'clash-eyelid-contours',
  'clash-iris-fibres',
  'clash-pupil-core',
  'clash-face-contours',
]

describe('shared close-up finish in Tour and its game modes', () => {
  it('keeps Benjamin’s cheek and brow folds clear of the moving lips', () => {
    const { root } = buildHumanFigure({ THREE, glow, seen: seen('prince-benjamin') })
    const mouth = named(root, 'face-mouth')[0]
    const head = mouth.parent!
    const lips = new THREE.Box3(
      new THREE.Vector3(-0.069, -0.15, 0.14),
      new THREE.Vector3(0.069, -0.075, 0.2),
    )
    for (const name of ['benjamin-facial-folds', 'clash-face-contours']) {
      const mesh = named(head, name)[0]
      const points = mesh.geometry.getAttribute('position')
      mesh.updateMatrix()
      const vertices = Array.from({ length: points.count }, (_, i) =>
        new THREE.Vector3().fromBufferAttribute(points, i).applyMatrix4(mesh.matrix),
      )
      expect(
        vertices.some((v) => lips.containsPoint(v)),
        name,
      ).toBe(false)
      if (name === 'benjamin-facial-folds') {
        expect(vertices.some((v) => v.y > 0.05)).toBe(true)
        expect(vertices.some((v) => v.y < -0.08 && Math.abs(v.x) > 0.1)).toBe(true)
      }
    }
  })

  it('keeps Benjamin’s chin in front of his neck as he lowers his head', () => {
    const { root } = buildHumanFigure({ THREE, glow, seen: seen('prince-benjamin') })
    const face = root.getObjectByName('manga-face')!.children[1]
    const neck = root.getObjectByName('manga-neck')!
    const head = face.parent!.parent!
    for (const pitch of [0, 0.12, 0.24]) {
      head.rotation.x = pitch
      root.updateMatrixWorld(true)
      const chin = head.localToWorld(new THREE.Vector3(0, -0.21, 0.156))
      const ray = new THREE.Raycaster(
        chin.add(new THREE.Vector3(0, 0, 1)),
        new THREE.Vector3(0, 0, -1),
      )
      const skinHit = ray.intersectObject(face)[0]
      const neckHit = ray.intersectObject(neck)[0]
      expect(skinHit.distance).toBeLessThan(neckHit.distance)
    }
  })

  it('builds Benjamin’s speaking mouth on the same joint used by Clash', () => {
    const { root } = buildHumanFigure({ THREE, glow, seen: seen('prince-benjamin') })
    const fighter = buildFightFigure({
      THREE,
      glow,
      fighter: createFightState('benjamin', 'hisoka').player,
    })
    const [mouth] = named(root, 'face-mouth')
    const [other] = named(fighter.root, 'face-mouth')
    expect(mouth.morphTargetDictionary).toEqual({ jawOpen: 0, pain: 1, smile: 2 })
    expect(other.geometry).toBe(mouth.geometry)
    expect(mouth.parent?.name).toBe('manga-head:prince-benjamin')
    const bounds = () => {
      const box = new THREE.Box3()
      const point = new THREE.Vector3()
      for (let i = 0; i < mouth.geometry.getAttribute('position').count; i++)
        box.expandByPoint(mouth.getVertexPosition(i, point))
      return box
    }
    const closed = bounds()
    const size = closed.getSize(new THREE.Vector3())
    expect(size.x).toBeCloseTo(0.106, 3)
    expect(size.y).toBeLessThan(0.006)
    mouth.morphTargetInfluences![0] = 1
    const open = bounds().getSize(new THREE.Vector3())
    expect(open.y).toBeGreaterThan(0.02)
    expect(open.x).toBeGreaterThan(open.y * 3)
    expect(other.morphTargetInfluences).toEqual([0, 0, 0])
    mouth.morphTargetInfluences![0] = 0
    expect(bounds().equals(closed)).toBe(true)
  })

  it.each(FIGHTING_ROSTER)(
    '$name: the real apparition builder uses the same finish as Clash',
    (entry) => {
      const root = new THREE.Group()
      const parts = buildBasicApparition(seen(entry.modelId), {
        THREE,
        glow,
        root,
        skin: glow(0xffffff, 1),
      })!
      const fighter = buildFightFigure({
        THREE,
        glow,
        fighter: createFightState(entry.id, 'hisoka').player,
      })
      const expectedDetailCounts = () => {
        const counts =
          entry.id === 'kurapika'
            ? [0, 0, 0, 0]
            : [
                2,
                entry.id === 'illumi' ? 0 : 2,
                entry.id === 'illumi' ? 0 : 2,
                ['bonolenov', 'feitan'].includes(entry.id) ? 0 : 1,
              ]
        return counts
      }
      const counts = expectedDetailCounts()
      for (const [index, name] of DETAILS.entries()) {
        const common = named(root, name)
        const fighting = named(fighter.root, name)
        expect(common, name).toHaveLength(counts[index])
        expect(fighting, name).toHaveLength(common.length)
        common.forEach((mesh, i) => {
          expect(mesh.geometry, name).toBe(fighting[i].geometry)
          expect(mesh.geometry.userData.sharedHuman, name).toBe(true)
        })
      }
      const lids = named(root, DETAILS[0])
      if (lids.length) expect(lids[0].parent?.name).toBe('face-eye-left')
      for (const pose of ['idle', 'walk', 'guard', 'fallen'] as const)
        parts.humanAnimate?.(0.4, pose)
      expect(parts.humanLod?.far.children).toHaveLength(3)
      for (const name of DETAILS) expect(named(parts.humanLod!.far, name)).toHaveLength(0)
    },
  )

  it('keeps the old Clash entry point safe after the shared builder has finished the face', () => {
    const appearance = seen('hisoka')
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    const before = DETAILS.map((name) => named(model.root, name))
    finishFightModel({ THREE, glow, model, profile: humanProfile(appearance) })
    DETAILS.forEach((name, i) => expect(named(model.root, name)).toEqual(before[i]))
  })

  it('keeps Hisoka’s custom head and hair on the same rig in Tour and Clash', () => {
    const root = new THREE.Group()
    const visit = buildBasicApparition(seen('hisoka'), {
      THREE,
      glow,
      root,
      skin: glow(0xffffff, 1),
    })!
    const clash = buildFightFigure({
      THREE,
      glow,
      fighter: createFightState('hisoka', 'kurapika').player,
    })
    for (const name of ['manga-face', 'manga-layered-hair']) {
      const tourPart = root.getObjectByName(name)!
      const clashPart = clash.root.getObjectByName(name)!
      expect(tourPart.parent?.name).toBe('manga-head:hisoka')
      expect(clashPart.parent?.name).toBe(tourPart.parent?.name)
      expect((clashPart.children[1] as THREE.Mesh).geometry).toBe(
        (tourPart.children[1] as THREE.Mesh).geometry,
      )
    }
    const tourNose = root.getObjectByName('face-relief') as THREE.Mesh
    const clashNose = clash.root.getObjectByName('face-relief') as THREE.Mesh
    expect(clashNose.geometry).toBe(tourNose.geometry)
    for (const name of [
      'hisoka-waistcoat-left',
      'hisoka-waistcoat-trim',
      'hisoka-shirt-collar-stand',
    ]) {
      const tour = root.getObjectByName(name) as THREE.Mesh
      const combat = clash.root.getObjectByName(name) as THREE.Mesh
      expect(tour.parent?.name).toBe('torso')
      expect(combat.parent?.name).toBe('torso')
      expect(combat.geometry).toBe(tour.geometry)
    }
    const mouth = clash.root.getObjectByName('face-mouth') as THREE.Mesh
    expect(mouth.morphTargetInfluences).toHaveLength(3)
    for (const [actor, animate] of [
      [root, visit.humanAnimate!],
      [clash.root, clash.animate],
    ] as const) {
      const eye = actor.getObjectByName('face-eye-left')!
      const gaze = eye.getObjectByName('hisoka-gaze')!
      const hair = named(actor, 'manga-layered-hair')[0].children as THREE.Mesh[]
      const pendant = actor.getObjectByName('hisoka-pendant')!
      const layer = {
        motion: () => {
          eye.scale.y = 0.7
        },
      }
      animate(1.11, 'guard', layer)
      expect(eye.scale.y).toBeLessThan(0.09)
      expect(gaze.position.x).toBeGreaterThan(0.004)
      expect(hair[0].geometry.morphTargetsRelative).toBe(true)
      expect(hair[0].morphTargetInfluences![0]).not.toBe(0)
      expect(hair[0].morphTargetInfluences).toEqual(hair[1].morphTargetInfluences)
      const angle = pendant.rotation.z
      animate(1.5, 'guard')
      expect(eye.scale.y).toBe(0.7)
      expect(pendant.rotation.z).not.toBe(angle)
    }
    expect(clash.root.getObjectByName('manga-layered-hair')?.parent).toBe(mouth.parent)
  })

  it('keeps anonymous bodies and Morena’s separately authored face intact', () => {
    for (const identity of ['undeclared-guard', 'morena-prudo', 'kurapika']) {
      const model = buildHumanFigure({ THREE, glow, seen: seen(identity) })
      for (const name of DETAILS) expect(named(model.root, name)).toHaveLength(0)
    }
  })

  it('does not dispose the shared facial buffers when a passenger leaves the scene', () => {
    const first = buildHumanFigure({ THREE, glow, seen: seen('hisoka') })
    const second = buildHumanFigure({ THREE, glow, seen: seen('hisoka') })
    const geometry = named(first.root, DETAILS[0])[0].geometry
    expect(named(second.root, DETAILS[0])[0].geometry).toBe(geometry)
    const dispose = vi.spyOn(geometry, 'dispose')
    const portals = { drop: vi.fn() } as unknown as PortalRenderer
    const scene = new THREE.Scene()
    const view = new ApparitionView(scene, portals)
    view.add('first', { root: first.root, key: 'first' })
    view.add('second', { root: second.root, key: 'second' })
    view.drop('first')
    expect(dispose).not.toHaveBeenCalled()
    expect(scene.children).toContain(second.root)
    view.dispose()
    expect(dispose).not.toHaveBeenCalled()
    dispose.mockRestore()
  })
})
