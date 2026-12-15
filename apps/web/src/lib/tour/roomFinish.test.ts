import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { theShip } from './blueprint'
import { roomLightMap } from './roomLightMap'
import { finishRoomDetails } from './roomFinish'
import { WOBLE_LIVING, buildWobleDetails } from './wobleView'
import { disposeBanquetDetails } from './banquetDetailBuilder'
import { TierView } from './TierView'
import { EMPTY_WORLD } from './hatsu'
import { createDeckMaterials } from './deckMaterials'
import { qualityProfile } from './quality'

const ship = theShip()
const plan = ship.plans.get('interior-room-1014')!
const space = ship.spaces.get(WOBLE_LIVING)!
const opt = { THREE, plan, spaceId: space.id, reveal: false }

function peak(texture: THREE.DataTexture, channel: number) {
  const pixels = texture.image.data
  if (!pixels) throw new Error('Missing room light pixels')
  let value = 0
  for (let i = channel; i < pixels.length; i += 4) value = Math.max(value, pixels[i])
  return value
}

describe('room lighting and finishes', () => {
  it('bakes ceiling pools and removes occlusion when furniture disappears', () => {
    const full = roomLightMap(THREE, plan, { space, zone: 'suite' })
    const empty = roomLightMap(THREE, { ...plan, structures: [] }, { space, zone: 'suite' })
    expect(peak(full.texture, 0)).toBeGreaterThan(200)
    expect(peak(full.texture, 1)).toBe(0)
    expect(peak(full.texture, 2)).toBeGreaterThan(150)
    expect(peak(empty.texture, 2)).toBe(0)
    full.texture.dispose()
    empty.texture.dispose()
  })
  it('keeps the light map bounded and separates wall lamps from ceiling pools', () => {
    const corridor = ship.spaces.get('tier-1-royal-residential-corridor-starboard')!
    const { texture } = roomLightMap(THREE, ship.plans.get(corridor.tierId)!, {
      space: corridor,
      zone: 'passage',
    })
    expect(peak(texture, 1)).toBeGreaterThan(185)
    expect(peak(texture, 2)).toBe(0)
    expect(texture.image.data?.length).toBeLessThanOrEqual(256 * 256 * 4)
    texture.dispose()
  })
  it('leaves reveal mode unchanged', () => {
    const root = buildWobleDetails(opt)!
    const count = root.children.length
    finishRoomDetails(root, { ...opt, reveal: true })
    expect(root.children.length).toBe(count)
    expect(
      (
        root.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>
      ).material.customProgramCacheKey(),
    ).not.toContain('room-finish')
    disposeBanquetDetails(root)
  })
  it.each(['low', 'high'] as const)(
    'compiles with the standard Lambert chunks and releases the shared texture on %s',
    (tier) => {
      const materials = createDeckMaterials(THREE, qualityProfile({ tier, coarse: false }))
      const view = new TierView(THREE, materials)
      const built = view.build({ ship, world: EMPTY_WORLD, tierId: plan.tier.id, reveal: false })
      const root = built.rooms.find((r) => r.spaceId === space.id)!.details!
      const wash = root.getObjectByName('suite-floor-contact') as THREE.Mesh<
        THREE.BufferGeometry,
        THREE.ShaderMaterial
      >
      const texture = wash.material.uniforms.uRoomLighting.value as THREE.DataTexture
      const release = vi.fn()
      texture.addEventListener('dispose', release)
      const material = (
        root.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>
      ).material
      const shader = { ...THREE.ShaderLib.lambert, uniforms: {} } as Parameters<
        typeof material.onBeforeCompile
      >[0]
      material.onBeforeCompile(shader, {} as THREE.WebGLRenderer)
      expect(shader.uniforms.uRoomLighting.value).toBe(texture)
      expect(shader.fragmentShader).toContain('localLight(p)')
      expect(shader.fragmentShader).toContain('#include <fog_fragment>')
      expect(materials.surface.customProgramCacheKey()).not.toContain('room-finish')
      view.dispose(built)
      expect(release).toHaveBeenCalledTimes(1)
    },
  )
})
