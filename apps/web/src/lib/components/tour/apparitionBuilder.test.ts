import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import type { Apparition } from '$lib/tour/apparitions'
import { BIRD_TETHER } from '@black-whale/scene-kit/tour/apparitionBasicView'
import { theShip } from '$lib/tour/blueprint'
import { apparitionBuilder } from './apparitionBuilder'
import { apparitionMaterials } from './apparitionMaterials'
import { flockOrbit } from './flockOrbit'

const seen: Apparition = {
  id: 'visitor',
  kind: 'bird',
  spaceId: 'heilly-hideout',
  tierId: 'tier-2',
  at: [0, 0],
  y: 1,
  size: 0.3,
  colour: 0xeedad1,
  stage: 0,
  hidden: false,
}

function setup() {
  const renderer = { capabilities: { getMaxAnisotropy: () => 1 } }
  const materials = apparitionMaterials(THREE, renderer, false)
  const material = vi.fn(() => new THREE.ShaderMaterial())
  const build = apparitionBuilder(THREE, materials, {
    ship: theShip(),
    portals: { material },
    sight: 'sight',
  })
  return { build, material, materials }
}

describe('tour scene assembly', () => {
  it('reuses materials within a scene and keeps different opacity levels separate', () => {
    const { materials } = setup()
    expect(materials.glass).toBeUndefined()
    const glow = materials.glow(seen.colour, 1)
    expect(materials.glow(seen.colour, 1)).toBe(glow)
    expect(materials.glow(seen.colour, 0.5)).not.toBe(glow)
    expect(setup().materials.glow(seen.colour, 1)).not.toBe(glow)
  })
  it('reads Gyo and the camera position again on each frame', () => {
    const bird = setup().build(seen)
    const camera = new THREE.PerspectiveCamera()
    let gyo = false
    const fly = flockOrbit(THREE, camera, () => gyo)
    fly(bird, 0)
    const thread = bird.root.getObjectByName(BIRD_TETHER)
    expect(thread?.visible).toBe(false)
    const previous = bird.root.position.clone()
    camera.position.set(1, 2, 3)
    gyo = true
    fly(bird, 0)
    expect(thread?.visible).toBe(true)
    expect(bird.root.position.toArray()).toEqual(previous.add(camera.position).toArray())
  })
  it('requests a destination texture only after a tunnel has its second endpoint', () => {
    const { build, material } = setup()
    const portal = { ...seen, kind: 'portal' as const, size: 1.15 }
    expect(build(portal).pane).toBeInstanceOf(THREE.Mesh)
    expect(material).not.toHaveBeenCalled()
    const linked = build({
      ...portal,
      pair: { spaceId: 'exit', tierId: 'tier-3', at: [2, 3], y: 1 },
    })
    expect(material).toHaveBeenCalledWith(portal.id)
    expect(linked.pane?.material).toBe(material.mock.results[0].value)
  })
})
