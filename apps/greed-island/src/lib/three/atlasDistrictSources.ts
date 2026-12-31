import type { Group } from 'three'
import { build as buildAntokiba } from '@black-whale/island-kit/three/atlasPlaces/antokiba'
import { build as buildAiai } from '@black-whale/island-kit/three/atlasPlaces/aiai'
import { build as buildApproach } from './atlasPlaces/berge-masadora'
import { build as buildBunzen } from '@black-whale/island-kit/three/atlasPlaces/bunzen'
import { build as buildDorias } from '@black-whale/island-kit/three/atlasPlaces/dorias'
import { build as buildLimeiro } from '@black-whale/island-kit/three/atlasPlaces/limeiro'
import { build as buildMasadora } from '@black-whale/island-kit/three/atlasPlaces/masadora'
import { build as buildSoufrabi } from '@black-whale/island-kit/three/atlasPlaces/soufrabi'

export const atlasDistrictSources: Record<string, (onTerrain?: boolean) => Group> = {
  '12': (onTerrain) => buildAntokiba(false, onTerrain),
  '18': buildMasadora,
  '20': buildBunzen,
  '21': buildDorias,
  '22': buildSoufrabi,
  '23': buildAiai,
  '24': buildLimeiro,
  '48': buildApproach,
}
