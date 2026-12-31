import type { SimulationMode } from './engine.js'

export class SimulationInputError extends Error {}

export const SIMULATION_MODES: readonly SimulationMode[] = [
  'strict-canon',
  'rule-compatible',
  'sandbox',
]
export const SIMULATION_ACTION_TYPES = ['ACTIVATE_ABILITY', 'MOVE_ENTITY'] as const

export type SimulationActionType = (typeof SIMULATION_ACTION_TYPES)[number]

export interface CreateSimulationInput {
  parentEventId: string
  mode: SimulationMode
  ownerId?: string
}

export interface SimulationActionInput {
  actionType: SimulationActionType
  payload: Record<string, unknown>
}

// Branches are created and mutated by unauthenticated visitors of the public
// site, so every identifier is length-capped and the free-form action payload is
// bounded in both key count and serialised size.
const MAX_ID_LENGTH = 128
const MAX_PAYLOAD_KEYS = 32
const MAX_PAYLOAD_BYTES = 8 * 1024

export function boundedId(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new SimulationInputError(`${field} is required`)
  }
  if (value.length > MAX_ID_LENGTH) {
    throw new SimulationInputError(`${field} must be at most ${MAX_ID_LENGTH} characters`)
  }
  return value
}

export function parseCreateSimulationInput(raw: unknown): CreateSimulationInput {
  if (typeof raw !== 'object' || raw === null) {
    throw new SimulationInputError('A simulation payload object is required')
  }
  const input = raw as Record<string, unknown>
  const mode = input['mode']
  if (!SIMULATION_MODES.includes(mode as SimulationMode)) {
    throw new SimulationInputError(`mode must be one of ${SIMULATION_MODES.join(', ')}`)
  }
  const ownerId = input['ownerId']
  return {
    parentEventId: boundedId(input['parentEventId'], 'parentEventId'),
    mode: mode as SimulationMode,
    ownerId: ownerId === undefined || ownerId === null ? undefined : boundedId(ownerId, 'ownerId'),
  }
}

export function parseSimulationActionInput(raw: unknown): SimulationActionInput {
  if (typeof raw !== 'object' || raw === null) {
    throw new SimulationInputError('A simulation action object is required')
  }
  const input = raw as Record<string, unknown>
  const actionType = input['actionType']
  if (!SIMULATION_ACTION_TYPES.includes(actionType as SimulationActionType)) {
    throw new SimulationInputError(`Unsupported simulation action: ${String(actionType)}`)
  }

  const payload = input['payload']
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    throw new SimulationInputError('payload must be a plain object')
  }
  if (Object.keys(payload).length > MAX_PAYLOAD_KEYS) {
    throw new SimulationInputError(`payload must contain at most ${MAX_PAYLOAD_KEYS} keys`)
  }
  let serialised: string
  try {
    serialised = JSON.stringify(payload)
  } catch {
    throw new SimulationInputError('payload must be serialisable')
  }
  if (Buffer.byteLength(serialised) > MAX_PAYLOAD_BYTES) {
    throw new SimulationInputError(`payload must be at most ${MAX_PAYLOAD_BYTES} bytes`)
  }

  return {
    actionType: actionType as SimulationActionType,
    payload: payload as Record<string, unknown>,
  }
}
