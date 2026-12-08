import * as THREE from 'three'
import { theShip } from '../tour/blueprint'
import { buildGangwayView, ROYAL_BASIN_DEPTH } from '../tour/gangwayView'
import { voyageHull } from './hull'

/** The ocean-going hull and full royal liner used by La Traversée. */
export function traverseeHull(blueprint = theShip()) {
  const liner = buildGangwayView(THREE, blueprint, { linerOnly: true })!.root
  const linerScale = 0.105
  const basinLevel = blueprint.plans.get('tier-2')!.tier.elevation - ROYAL_BASIN_DEPTH
  liner.scale.setScalar(linerScale)
  liner.position.set(4.2, 41.55 - basinLevel * linerScale, 0)
  return voyageHull(liner)
}
