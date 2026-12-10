import type { Group } from 'three'
import { build as buildAntokiba } from './atlasPlaces/antokiba'
import { build as buildAiai } from './atlasPlaces/aiai'
import { build as buildApproach } from './atlasPlaces/berge-masadora'
import { build as buildBunzen } from './atlasPlaces/bunzen'
import { build as buildDorias } from './atlasPlaces/dorias'
import { build as buildLimeiro } from './atlasPlaces/limeiro'
import { build as buildMasadora } from './atlasPlaces/masadora'
import { build as buildSoufrabi } from './atlasPlaces/soufrabi'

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
