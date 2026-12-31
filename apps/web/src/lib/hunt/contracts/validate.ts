import { buildArena, HUNT_TERRAINS } from '../arena'
import { HUNTER_PROFILES } from '../hunter/profiles'
import {
  HUNT_CONTRACT_SCHEMA_VERSION,
  type ContractObjective,
  type ContractValidationIssue,
  type HuntContractV3,
} from './types'

const hatsu = new Set(['bungee-gum', 'parallel-future', 'dowsing-chain'])
const terrains = new Set(HUNT_TERRAINS.map(({ id }) => id))
const hunters = new Set(HUNTER_PROFILES.map(({ id }) => id))
const rooms = new Map<string, Set<string>>()
type AddIssue = (path: string, message: string) => void

function bilingual(value: HuntContractV3['title']): boolean {
  return (
    typeof value?.en === 'string' &&
    typeof value?.fr === 'string' &&
    Boolean(value.en.trim() && value.fr.trim())
  )
}

export function validateContract(contract: HuntContractV3): ContractValidationIssue[] {
  const issues: ContractValidationIssue[] = []
  const add: AddIssue = (path, message) => issues.push({ path, message })

  validateDetails(contract, add)
  validateRoute(contract, add)
  validateOptions(contract?.allowedHatsu, { path: 'allowedHatsu', allowed: hatsu }, add)
  validateOptions(contract?.hunterProfiles, { path: 'hunterProfiles', allowed: hunters }, add)
  if (contract?.royalPatrol !== undefined && contract.royalPatrol !== true)
    add('royalPatrol', 'must be true when present')
  validateRules(contract, add)
  return issues
}

function validateOptions(
  values: string[],
  { path, allowed }: { path: string; allowed: ReadonlySet<string> },
  add: AddIssue,
) {
  if (!Array.isArray(values) || !values.length) return add(path, 'cannot be empty')
  if (new Set(values).size !== values.length) add(path, 'cannot contain duplicates')
  values.forEach((value, index) => {
    if (!allowed.has(value)) add(path + '.' + index, 'unknown option')
  })
}

function validateRules(contract: HuntContractV3, add: AddIssue) {
  validateDuration(contract, add)
  validateEnvironment(contract, add)
  if (!Array.isArray(contract?.objectives) || !contract.objectives.length)
    return add('objectives', 'cannot be empty')
  contract.objectives.forEach((objective, index) => {
    const path = 'objectives.' + index
    const issue = objectiveIssue(objective, contract)
    if (issue) add(path + issue.field, issue.message)
  })
}

function objectiveIssue(objective: ContractObjective, contract: HuntContractV3) {
  switch (objective?.kind) {
    case 'reach':
      return reachIssue(objective, contract)
    case 'survive':
      return invalidDuration(objective.seconds, contract.durationSeconds)
        ? {
            field: '.seconds',
            message: 'requires positive whole seconds within the contract duration',
          }
        : null
    case 'misdirect':
      return !Number.isInteger(objective.falseTrails) || objective.falseTrails < 1
        ? { field: '.falseTrails', message: 'must be a positive integer' }
        : null
    case 'exhaust-hunter':
      return null
    default:
      return { field: '.kind', message: 'unknown objective' }
  }
}

function reachIssue(
  objective: Extract<ContractObjective, { kind: 'reach' }>,
  contract: HuntContractV3,
) {
  const hold = objective.holdSeconds
  if (hold !== undefined && (!objective.spaceId || invalidDuration(hold, contract.durationSeconds)))
    return {
      field: '.holdSeconds',
      message: 'requires a room and positive whole seconds within the contract duration',
    }
  const sequence = contract.terrainSequence
  if (
    !Array.isArray(sequence) ||
    !terrains.has(objective.terrain) ||
    !sequence.includes(objective.terrain)
  )
    return { field: '.terrain', message: 'must occur in the route' }
  if (
    objective.stage !== undefined &&
    (!Number.isInteger(objective.stage) || sequence[objective.stage] !== objective.terrain)
  )
    return { field: '.stage', message: 'must refer to an occurrence of this terrain' }
  return roomIssue(objective)
}

function roomIssue(objective: Extract<ContractObjective, { kind: 'reach' }>) {
  if (objective.spaceId === undefined) return null
  let terrainRooms = rooms.get(objective.terrain)
  if (!terrainRooms) {
    terrainRooms = new Set(buildArena(objective.terrain).spaces.map(({ id }) => id))
    rooms.set(objective.terrain, terrainRooms)
  }
  return terrainRooms.has(objective.spaceId)
    ? null
    : { field: '.spaceId', message: 'room is outside this terrain' }
}

export function requireValidContract(contract: HuntContractV3): HuntContractV3 {
  const issues = validateContract(contract)
  if (issues.length > 0) {
    throw new Error(
      'Invalid Hunt contract ' +
        contract.id +
        ': ' +
        issues.map((issue) => issue.path + ' ' + issue.message).join('; '),
    )
  }
  return contract
}

function validateDetails(contract: HuntContractV3, add: AddIssue) {
  if (contract?.schemaVersion !== HUNT_CONTRACT_SCHEMA_VERSION) add('schemaVersion', 'must be 3')
  if (typeof contract?.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(contract.id))
    add('id', 'must be a stable slug')
  if (!bilingual(contract?.title)) add('title', 'requires en and fr')
  if (!bilingual(contract?.description)) add('description', 'requires en and fr')
}

function validateRoute(contract: HuntContractV3, add: AddIssue) {
  if (!Array.isArray(contract?.terrainSequence) || !contract.terrainSequence.length)
    add('terrainSequence', 'cannot be empty')
  else
    contract.terrainSequence.forEach((id, index) => {
      if (!terrains.has(id)) add('terrainSequence.' + index, 'unknown terrain')
    })
}

function validateDuration(contract: HuntContractV3, add: AddIssue) {
  const duration = contract?.durationSeconds
  const warning = contract?.contactWarningSeconds
  if (warning !== undefined && (!Number.isFinite(warning) || warning < 0 || warning > 10))
    add('contactWarningSeconds', 'requires a duration between 0 and 10 seconds')
  if (!Number.isInteger(duration) || duration < 60 || duration > 1800)
    add('durationSeconds', 'requires whole seconds between 60 and 1800')
}

function validateEnvironment(contract: HuntContractV3, add: AddIssue) {
  if (!Number.isInteger(contract?.seed) || contract.seed < 0 || contract.seed > 0xffffffff)
    add('seed', 'requires an unsigned 32-bit integer')
  const { lighting, acoustics, sealableExits } = contract?.environment ?? {}
  if (
    !['normal', 'low', 'blackout'].includes(lighting) ||
    !['clear', 'reverberant', 'masked'].includes(acoustics) ||
    typeof sealableExits !== 'boolean'
  )
    add('environment', 'invalid environment')
}

function invalidDuration(seconds: number, limit: number) {
  return !Number.isInteger(seconds) || seconds <= 0 || seconds > limit
}
