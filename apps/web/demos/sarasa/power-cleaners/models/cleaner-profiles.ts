import type { HumanFaceFeatures } from '@black-whale/scene-kit/tour/humanFaceFeatures'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'

type Profile = Partial<HumanProfile>
export interface Cleaner {
  id: string
  color: number
  light: number
  profile: Profile
  crest: number
}

export const cleaners: Cleaner[] = [
  {
    id: 'red',
    color: 0xbb3236,
    light: 0xeb6261,
    crest: 0.8,
    profile: {
      skin: 0xd89972,
      hair: 0x783520,
      hairStyle: 'wild',
      face: 'square',
      jacket: 0xa64032,
      trousers: 0x4c4853,
      shirt: 0xefe1c5,
      build: 'average',
      height: 1.03,
    },
  },
  {
    id: 'pink',
    color: 0xc53577,
    light: 0xf486b2,
    crest: -0.35,
    profile: {
      skin: 0xe6b189,
      hair: 0x211c29,
      hairStyle: 'ponytail',
      face: 'narrow',
      jacket: 0xbd628a,
      trousers: 0x513b51,
      shirt: 0xdfaaa8,
      build: 'slim',
      height: 0.93,
      shoulders: 0.91,
    },
  },
  {
    id: 'blue',
    color: 0x315aa8,
    light: 0x6199ef,
    crest: 0.5,
    profile: {
      skin: 0x92624f,
      hair: 0x27212d,
      hairStyle: 'curly',
      face: 'square',
      jacket: 0x314d83,
      trousers: 0x2d3e5b,
      shirt: 0x555568,
      build: 'average',
      height: 1.04,
    },
  },
  {
    id: 'yellow',
    color: 0xd49228,
    light: 0xf9cd6f,
    crest: -0.1,
    profile: {
      skin: 0xeab48a,
      hair: 0xc6903f,
      hairStyle: 'swept',
      face: 'round',
      jacket: 0x2e3448,
      trousers: 0x4b5772,
      shirt: 0xc18a30,
      build: 'slim',
      height: 0.99,
      shoulders: 0.96,
    },
  },
  {
    id: 'green',
    color: 0x248372,
    light: 0x58c6ac,
    crest: 0.1,
    profile: {
      skin: 0x9a654f,
      hair: 0x241e24,
      hairStyle: 'military',
      face: 'square',
      jacket: 0x32766c,
      trousers: 0x384259,
      shirt: 0x807d72,
      build: 'broad',
      height: 1.09,
      shoulders: 1.05,
    },
  },
  {
    id: 'purple',
    color: 0x623c96,
    light: 0xa581d1,
    crest: -0.65,
    profile: {
      skin: 0xaa745d,
      hair: 0x24202a,
      hairStyle: 'short',
      face: 'narrow',
      jacket: 0x7955a3,
      trousers: 0x313442,
      shirt: 0x6a556f,
      build: 'slim',
      height: 1.03,
      signatures: ['glasses-rectangular'],
    },
  },
  {
    id: 'orange',
    color: 0xd75c2a,
    light: 0xffaa55,
    crest: 1,
    profile: {
      skin: 0xad694a,
      hair: 0x9b4427,
      hairStyle: 'curly',
      face: 'round',
      jacket: 0xbc5f3d,
      trousers: 0x453747,
      shirt: 0xe9b58e,
      build: 'slim',
      height: 0.96,
      shoulders: 0.94,
    },
  },
]

export const faceFeatures: Record<string, Partial<HumanFaceFeatures>> = {
  red: { eyes: 'almond', cheek: 0.169, jaw: 0.116, chin: 0.211, nose: 1.12, mouth: 0.067 },
  pink: {
    eyes: 'almond',
    cheek: 0.154,
    jaw: 0.074,
    chin: 0.196,
    nose: 0.83,
    mouth: 0.052,
    brow: 0.69,
  },
  blue: {
    eyes: 'heavy',
    cheek: 0.173,
    jaw: 0.125,
    chin: 0.222,
    nose: 1.04,
    mouth: 0.062,
    brow: 1.13,
  },
  yellow: { eyes: 'round', cheek: 0.155, jaw: 0.084, chin: 0.197, nose: 0.84, mouth: 0.06 },
  green: { eyes: 'almond', cheek: 0.176, jaw: 0.143, chin: 0.215, nose: 1.19, mouth: 0.066 },
  purple: { eyes: 'narrow', cheek: 0.153, jaw: 0.082, chin: 0.219, nose: 1.13, mouth: 0.05 },
  orange: {
    eyes: 'round',
    cheek: 0.165,
    jaw: 0.094,
    chin: 0.195,
    nose: 0.9,
    mouth: 0.065,
    brow: 0.89,
  },
}
