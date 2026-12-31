import { describe, expect, it } from 'vitest'
import { Box3, Mesh, Vector3, type Object3D } from 'three'
import { NEN_ARCHIVE_ENTRIES } from '$lib/nen/archive'
import { CANONICAL_MODELS } from '@black-whale/scene-kit/nen/archive-models'
import { canonicalModel, disposeModel, views } from '$lib/nen/archive-figure'
import { catalogue, commandFor, initialEntry, pageSize, search } from './catalogue'

function geometry(root: Object3D) {
  const shape: number[] = []
  root.traverse((part) => {
    if (part instanceof Mesh) shape.push(part.geometry.attributes.position.count)
  })
  return shape
}

describe('NenDex catalogue', () => {
  const options = { filter: 'all', locale: 'fr', query: '', sort: 'featured' } as const
  it('keeps every model and entry, including the three archive categories', () => {
    expect(catalogue).toHaveLength(36)
    expect(new Set(catalogue.map((e) => e.id)).size).toBe(36)
    expect(catalogue.map((e) => e.kind).sort()).toEqual(Object.keys(CANONICAL_MODELS).sort())
    expect(search({ ...options, filter: 'beast' })).toHaveLength(14)
    expect(search({ ...options, filter: 'object' })).toHaveLength(6)
    expect(search({ ...options, filter: 'construct' })).toHaveLength(16)
  })

  it.each(catalogue)('uses the original model for $id in the scene and reel', (entry) => {
    const { kind, id } = entry
    expect(initialEntry(id)).toBe(entry)
    expect(search({ ...options, query: entry.number })).toContain(entry)
    expect(search({ ...options, query: entry.name.en, locale: 'en' })).toContain(entry)
    const scene = canonicalModel(kind)
    const preview = canonicalModel(kind, true)
    try {
      const root = scene.specimen.children[0]
      expect(root.name).toBe('canonical-' + CANONICAL_MODELS[kind].apparitionKind)
      scene.pivot.updateMatrixWorld(true)
      const bounds = new Box3().setFromObject(root, true)
      expect(bounds.getCenter(new Vector3()).length()).toBeLessThan(0.001)
      expect(bounds.getSize(new Vector3()).distanceTo(scene.dimensions)).toBeLessThan(0.001)
      const meshes = geometry(root)
      expect(meshes.length).toBeGreaterThan(0)
      expect(geometry(preview.specimen.children[0])).toEqual(meshes)
      expect(scene.techniqueRig).toBeTruthy()
      expect(scene.extent).toBeGreaterThan(0)
      expect(Number.isFinite(scene.extent)).toBe(true)
      expect(views[kind].every(Number.isFinite)).toBe(true)
    } finally {
      disposeModel(scene)
      disposeModel(preview)
    }
  })
  it('respects chapter limits and invalid links', () => {
    expect(initialEntry(null).kind).toBe('cats-name')
    expect(initialEntry('cats-name', [NEN_ARCHIVE_ENTRIES[0]])).toBe(NEN_ARCHIVE_ENTRIES[0])
    expect(initialEntry('unknown')).toBe(NEN_ARCHIVE_ENTRIES[0])
  })
  it('filters by language and category, and accepts accented commands', () => {
    expect(search({ ...options, query: 'flute melody' }).map((e) => e.kind)).toEqual([
      'melody-flute',
    ])
    expect(search({ ...options, query: 'Blinky' }).map((e) => e.kind)).toEqual(['blinky'])
    expect(search({ ...options, query: 'Blinky', filter: 'beast' })).toEqual([])
    expect(commandFor('précédent')).toBe('previous')
    expect(commandFor('next')).toBe('next')
    expect(commandFor('fais son cri')).toBe('cry')
    expect(commandFor('activate its ability')).toBe('technique')
    expect(commandFor('Blinky')).toEqual(initialEntry('blinky'))
    expect(commandFor('???')).toBeNull()
  })
  it.each([
    ['Chaîne du jugement', 'judgment-chain'],
    ['Chaine de divination', 'dowsing-chain'],
    ['Judgment Chain', 'judgment-chain'],
  ])('finds %s by its displayed name or command', (query, id) => {
    const expected = initialEntry(id)
    expect(search({ ...options, query })).toContain(expected)
    expect(commandFor(query)).toBe(expected)
  })
  it('paginates both the grid and the reel on small screens', () => {
    expect(pageSize(320, false)).toBe(4)
    expect(pageSize(390, true)).toBe(6)
    expect(pageSize(1280, false)).toBe(6)
    expect(pageSize(1280, true)).toBe(12)
  })
})
