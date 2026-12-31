import type { Scene } from 'three'
import { rubicuta } from '@black-whale/island-kit/geography'
import { bunzenGateCenter, rubicutaScale, shelterSites } from '../terrainModels'
import { build as buildShelterTerrain, buildShelter } from './atlasPlaces/abris-coniques'
import { offset } from '@black-whale/island-kit/placeLayout'
import { buildGate } from './atlasPlaces/entree-bunzen'
import { build as buildRubicuta } from '@black-whale/island-kit/three/atlasPlaces/rubicuta'
import { clearInteriorSpace } from './clearInteriorSpace'
import { markAtlasModel } from './atlasPlacement'
import { buildRubicutaAscent } from './rubicutaAscent'
import { shelterFloorHeight, worldPoint } from './terrainSurface'

export function addTerrainArchitecture(scene: Scene) {
  const terrace = buildRubicuta(true)
  terrace.scale.setScalar(rubicutaScale)
  terrace.position.copy(worldPoint(rubicuta))
  terrace.position.y += 0.052
  clearInteriorSpace(terrace, '13')
  scene.add(markAtlasModel(buildRubicutaAscent(), '13'))

  const gate = buildGate(true)
  gate.scale.setScalar(2.7 / 3.35)
  gate.position.copy(worldPoint(bunzenGateCenter))
  const shelters = shelterSites.map((site) => {
    const root = buildShelter(site)
    root.name = `Abri conique ${site.index + 1}`
    root.position.copy(worldPoint(site.center, shelterFloorHeight(site)))
    return root
  })
  const shelterTerrain = buildShelterTerrain(true)
  shelterTerrain.scale.setScalar(0.35)
  shelterTerrain.position.copy(worldPoint(offset(shelterSites[0].center, 2.7, 0.35)))
  scene.add(
    markAtlasModel(terrace, '13'),
    markAtlasModel(gate, '55'),
    markAtlasModel(shelterTerrain, '42'),
    ...shelters.map((shelter) => markAtlasModel(shelter, '42')),
  )
}
