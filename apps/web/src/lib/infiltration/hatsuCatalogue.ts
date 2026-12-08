import { hatsuById, type HatsuProfile } from '../nen/hatsuRegistry'
import { arenaDefinition } from '../arena/hatsu/contract'

export type InfiltrationHatsuId =
  | 'little-eye'
  | 'texture-surprise'
  | 'illumi-needle-people'
  | 'secret-window'
  | 'biohazard-hinrigh'
  | 'surveillance-paper-dolls'
  | 'bloody-mary'
  | 'body-and-soul'
  | 'dowsing-chain'
  | 'blinky'
  | 'bungee-gum'
  | 'skill-hunter'
  | 'stealth-dolphin'
export type HatsuRole =
  | 'scout'
  | 'forge'
  | 'disguise'
  | 'surveillance'
  | 'tracker'
  | 'interrogate'
  | 'analyse'
  | 'cleanup'
  | 'mobility'
  | 'theft'
export type ForgerySurface = 'work-order' | 'door-sign' | 'register-copy'

export interface InfiltrationHatsu {
  id: InfiltrationHatsuId
  name: string
  actionId: string
  cost: number
  uses: number
  role: HatsuRole
  rule: string
  canonicalCost: string
  activationCondition: string
  risk: string
  contractSource: 'ability-module' | 'infiltration-adapter'
}

export interface HatsuPlan {
  available: boolean
  conditions: {
    id: 'ten' | 'conscious' | 'aura' | 'uses' | 'uninterrupted' | 'target' | 'borrowable' | 'anchor'
    met: boolean
  }[]
  projected: ('knowledge' | 'perception-mask' | 'aura-trace')[]
}

export const INFILTRATION_HATSU: InfiltrationHatsu[] = [
  fromProfile(hatsuById('little-eye')!, { actionId: 'film', cost: 18, uses: 2, role: 'scout' }),
  fromProfile(hatsuById('texture-surprise')!, {
    actionId: 'forge-document',
    cost: 22,
    uses: 1,
    role: 'forge',
  }),
  fromProfile(hatsuById('illumi-needle-people')!, {
    actionId: 'reshape',
    cost: 35,
    uses: 1,
    role: 'disguise',
  }),
  fromProfile(hatsuById('secret-window')!, {
    actionId: 'attach-owl',
    cost: 20,
    uses: 1,
    role: 'surveillance',
  }),
  fromProfile(hatsuById('biohazard-hinrigh')!, {
    actionId: 'animate-camera',
    cost: 24,
    uses: 2,
    role: 'scout',
  }),
  fromProfile(hatsuById('surveillance-paper-dolls')!, {
    actionId: 'paper-spy',
    cost: 12,
    uses: 3,
    role: 'surveillance',
  }),
  fromProfile(hatsuById('bloody-mary')!, {
    actionId: 'blood-search',
    cost: 16,
    uses: 2,
    role: 'tracker',
  }),
  fromProfile(hatsuById('body-and-soul')!, {
    actionId: 'truth-punch',
    cost: 28,
    uses: 1,
    role: 'interrogate',
  }),
  fromProfile(hatsuById('dowsing-chain')!, {
    actionId: 'dowsing',
    cost: 14,
    uses: 2,
    role: 'analyse',
  }),
  fromProfile(hatsuById('blinky')!, { actionId: 'vacuum', cost: 25, uses: 2, role: 'cleanup' }),
  fromProfile(hatsuById('bungee-gum')!, {
    actionId: 'set-trap',
    cost: 15,
    uses: 2,
    role: 'mobility',
  }),
  fromProfile(hatsuById('skill-hunter')!, { actionId: 'borrow', cost: 32, uses: 1, role: 'theft' }),
  fromProfile(hatsuById('stealth-dolphin')!, {
    actionId: 'loan',
    cost: 30,
    uses: 1,
    role: 'theft',
  }),
]

function fromProfile(
  profile: HatsuProfile,
  config: Omit<
    InfiltrationHatsu,
    'id' | 'name' | 'rule' | 'canonicalCost' | 'activationCondition' | 'risk' | 'contractSource'
  >,
): InfiltrationHatsu {
  const moduleContract = arenaDefinition(profile)
  return {
    id: profile.id as InfiltrationHatsuId,
    name: profile.name,
    rule: profile.rule,
    ...config,
    cost: moduleContract?.cost ?? config.cost,
    canonicalCost: profile.cost,
    activationCondition: moduleContract?.condition ?? profile.rule,
    risk: moduleContract?.risk ?? profile.cost,
    contractSource: moduleContract ? 'ability-module' : 'infiltration-adapter',
  }
}
