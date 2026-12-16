import { describe, expect, it } from 'vitest'
import * as T from 'three'
import { theShip } from './blueprint'
import { claimIssues, chapterChanges, geometryWarnings, references } from './canonAudit'
import { canonClaims } from './canonClaims'
import { modelParts, indexSurfaces, unverifiedSurface } from './canonEvidence'
import { detailTagAt, DETAIL_TAGS_KEY } from './detailTag'
import type { TierRoomView } from './TierView'
import { structureFootprint } from './geometry'
import { viewsForSpace } from './mangaViews'

const ship = theShip()
const space = ship.spaces.get('tier-1-banquet-hall')!
const plan = ship.plans.get(space.tierId)!
const item = plan.structures.find((s) => s.spaceId === space.id)!
const claim = canonClaims.find((c) => c.spaceId === space.id)!
describe('source atlas', () => {
  it('retains the independent evidence of each object even when the room is inferred', () => {
    const mixed = [
      { ...item, provenance: 'panel' as const },
      { ...item, id: 'map', provenance: 'map' as const },
      { ...item, id: 'added', provenance: 'inferred' as const },
    ]
    expect(modelParts(space, mixed, false)).toHaveLength(3)
    expect(
      modelParts({ ...space, provenance: 'inferred' }, mixed, true).map((m) => m.item.id),
    ).toEqual([item.id])
  })
  it('closes the hidden sides at the authored elevation and rotation without modifying the footprint', () => {
    const object = { ...item, rotation: 36, base: 1.75, height: 2, sides: 8 }
    const [part] = modelParts(space, [object], false)
    expect(part.outline).toEqual(structureFootprint(object))
    expect(part.outline).toHaveLength(8)
    expect([part.bottom, part.top]).toEqual([1.75, 3.75])
  })
  it('never upgrades a mesh from its room and leaves individually tagged triangles intact', () => {
    const group = new T.Group()
    const mesh = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial())
    const tag = { id: 'known', provenance: 'panel' }
    mesh.userData[DETAIL_TAGS_KEY] = [{ start: 0, count: 1, tag }]
    group.add(mesh)
    indexSurfaces({ spaceId: space.id, details: group, doors: null } as TierRoomView)
    expect(detailTagAt({ object: mesh, faceIndex: 0 })).toBe(tag)
    expect(detailTagAt({ object: mesh, faceIndex: 1 })).toBeNull()
    expect(unverifiedSurface(mesh)?.provenance).toBe('inferred')
    mesh.geometry.dispose()
    mesh.material.dispose()
  })
  it('reports contradictory observations in one period separately from a missing volume', () => {
    const reversed = { ...claim, chapter: 370, state: 'absent' as const }
    expect(claimIssues([claim, reversed], plan)).toEqual([
      'sources 359 / 370 ' + claim.itemId,
      'geometry 370 ' + claim.itemId,
    ])
    expect(claimIssues([claim, { ...reversed, epoch: 'later' }], plan)).toHaveLength(1)
    expect(claimIssues([claim], { ...plan, structures: [] })).toEqual([
      'geometry 359 ' + claim.itemId,
    ])
  })
  it('identifies impossible heights and misplaced camera or solid', () => {
    const at = [1e6, 1e6] as const
    const invalid = { ...plan, structures: [{ ...item, height: 5000, at }] }
    const view = {
      ...viewsForSpace(space.id)[0],
      spaceId: space.id,
      at,
      visibleSpaceIds: ['wrong'],
    }
    expect(geometryWarnings(space, invalid, [view]).map((w) => w.split(' ')[0])).toEqual([
      'footprint',
      'height',
      'camera',
      'unknown',
    ])
  })
  it('detects edits, withdrawals and fractional chapters independently', () => {
    expect(
      chapterChanges(
        { '359': 'a', '359.4': 'b', '360': 'c' },
        { '359': 'a', '359.4': 'z', '421': 'd' },
      ).sort(),
    ).toEqual(['359.4', '360', '421'])
    expect(references('Chap. 359.4, 359 et 359.4, suite 1008')).toEqual([359.4, 359])
  })
})
