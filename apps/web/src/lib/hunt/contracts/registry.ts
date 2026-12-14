import { requireValidContract } from './validate'
import { HUNT_CONTRACT_SCHEMA_VERSION, type HuntContractV3 } from './types'
import { HUNT_TERRAINS } from '../arena'

// Annotated as `HuntContractV3[]` before `.map`, not after: without it the
// literals widen to a union of their own shapes and `requireValidContract`
// no longer accepts them, even though each entry is a valid contract.
const declared: HuntContractV3[] = [
  {
    schemaVersion: HUNT_CONTRACT_SCHEMA_VERSION,
    id: 'royal-apartments',
    title: { en: 'Royal apartments', fr: 'Appartements royaux' },
    description: {
      en: 'Observe Tserriednich’s bedroom in Zetsu, slip past the guard at Tubeppa’s kitchen, then take shelter in Woble’s bathroom before exiting through the bedroom.',
      fr: 'Observez la chambre de Tserriednich en Zetsu, passez la cuisine gardée chez Tubeppa, puis gagnez le refuge de Woble avant de sortir par sa chambre.',
    },
    terrainSequence: ['tserriednich', 'tubeppa', 'woble'],
    objectives: [
      {
        kind: 'reach',
        terrain: 'tserriednich',
        spaceId: 'tier-1-royal-residential-sector-room-1004-bedroom',
        holdSeconds: 5,
      },
      {
        kind: 'reach',
        terrain: 'tserriednich',
        spaceId: 'tier-1-royal-residential-sector-room-1004-kitchen',
      },
      {
        kind: 'reach',
        terrain: 'tubeppa',
        spaceId: 'tier-1-royal-residential-sector-room-1005-kitchen',
      },
      {
        kind: 'reach',
        terrain: 'woble',
        spaceId: 'tier-1-royal-residential-sector-room-1014-bathroom',
      },
      {
        kind: 'reach',
        terrain: 'woble',
        spaceId: 'tier-1-royal-residential-sector-room-1014-bedroom',
      },
    ],
    royalPatrol: true,
    allowedHatsu: ['bungee-gum', 'parallel-future', 'dowsing-chain'],
    hunterProfiles: ['methodical', 'aggressive', 'cautious'],
    environment: { lighting: 'normal', acoustics: 'clear', sealableExits: false },
    durationSeconds: 900,
    contactWarningSeconds: 2.4,
    seed: 0x5eed,
  },
  {
    schemaVersion: HUNT_CONTRACT_SCHEMA_VERSION,
    id: 'blackout-siege',
    title: { en: 'Blackout siege', fr: 'Siège dans le noir' },
    description: {
      en: 'Survive six minutes in the dark and lead the hunter down two false trails.',
      fr: 'Tenez six minutes dans le noir et entraînez le chasseur sur deux fausses pistes.',
    },
    terrainSequence: ['tubeppa'],
    objectives: [
      { kind: 'survive', seconds: 360 },
      { kind: 'misdirect', falseTrails: 2 },
    ],
    allowedHatsu: ['parallel-future', 'dowsing-chain'],
    hunterProfiles: ['aggressive'],
    environment: { lighting: 'blackout', acoustics: 'reverberant', sealableExits: false },
    durationSeconds: 420,
    seed: 0xb1ac,
  },
]

const contracts: HuntContractV3[] = declared.map(requireValidContract)
const practice: HuntContractV3[] = HUNT_TERRAINS.map(({ id, name }) => ({
  ...contracts[0],
  id: 'practice-' + id,
  title: name,
  description: { en: 'Practice without a campaign record.', fr: 'Entraînez-vous hors classement.' },
  terrainSequence: [id],
  objectives: [{ kind: 'survive', seconds: 60 }],
  durationSeconds: 180,
  contactWarningSeconds: undefined,
  royalPatrol: undefined,
}))

export function listHuntContracts(): HuntContractV3[] {
  return [...contracts]
}

export function huntContractById(id: string): HuntContractV3 | null {
  return (
    contracts.find((contract) => contract.id === id) ??
    practice.find((contract) => contract.id === id) ??
    null
  )
}

export function listHuntPractice(): HuntContractV3[] {
  return [...practice]
}
