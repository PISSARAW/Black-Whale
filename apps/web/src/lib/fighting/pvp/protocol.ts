import { SCENARIO_RESOURCE_IDS } from '../preparationResources'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { FIGHT_FORMATS } from '@black-whale/clash/formats'
import { FIGHT_STAGES } from '@black-whale/clash/stages'
import { createFightEnvironment } from '@black-whale/clash/fightEnvironment'
import { parseDoorFramePicks } from '@black-whale/clash/voconteDoorSites'
import { parseHinrighKit } from '@black-whale/clash/hinrighKit'
import { validInjuryPreparation } from '@black-whale/clash/injuryPreparation'
import { REPLAY_INPUT_MASK } from '@black-whale/clash/fightReplayInput'
import type { PvpInputPacket, PvpSetup } from './types'
import { kameoSetupField, parseKameoPicks } from '@black-whale/clash/kameos/pvp'
import { validArsenalCommand } from '@black-whale/clash/retrospectiveArsenal'
import { isMoonlightClause } from '@black-whale/clash/moonlightClauses'

export function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}
export function boundedInteger(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max
}
function member(value: unknown, list: readonly string[]): boolean {
  return typeof value === 'string' && list.includes(value)
}
function only(value: Record<string, unknown>, keys: string[]): boolean {
  return Object.keys(value).every((key) => keys.includes(key))
}
const ENUM_FIELDS: Record<string, [string, string[]]> = {
  'blinky-target': ['target', ['bullet', 'card', 'stone', 'needle']],
  'blinky-command': ['command', ['suction', 'eject', 'blood']],
  'paper-target': ['zone', ['head', 'torso', 'hands', 'feet']],
  'paper-command': ['command', ['plant', 'serpent', 'doll']],
  'paper-use': ['command', ['plant', 'serpent', 'doll']],
  mary: ['command', ['bleed', 'bind', 'slam', 'scout', 'scout-wall', 'recall', 'infuse']],
  question: ['question', ['identity', 'nen', 'in']],
}
function validCommand(value: Record<string, unknown>): boolean {
  const kind = String(value.kind)
  if (kind === 'arsenal')
    return only(value, ['kind', 'command']) && validArsenalCommand(value.command)
  const bare = bareCommand(kind, value)
  if (bare !== null) return bare
  if (kind === 'move') return validMove(value)
  if (kind === 'easter') return validEasterCommand(value)
  if (kind === 'respond')
    return only(value, ['kind', 'accept']) && typeof value.accept === 'boolean'
  const enumField = ENUM_FIELDS[kind]
  if (enumField)
    return only(value, ['kind', enumField[0]]) && member(value[enumField[0]], enumField[1])
  return textCommand(value)
}
/** Commands with no payload, or only the Moonlight contract chosen from the fixed catalogue. */
function bareCommand(kind: string, value: Record<string, unknown>): boolean | null {
  if (kind === 'emperor' || kind === 'call') return only(value, ['kind'])
  if (kind !== 'offer') return null
  return (
    only(value, ['kind', 'clause']) &&
    (value.clause === undefined || isMoonlightClause(value.clause))
  )
}
function textCommand(value: Record<string, unknown>): boolean {
  if (value.kind === 'poem') return validPoem(value)
  const fields: Record<string, [string, number]> = {
    battle: ['moveId', 100],
    talk: ['words', 160],
    poem: ['text', 240],
  }
  const field = fields[String(value.kind)]
  if (!field) return false
  const text = value[field[0]]
  return only(value, ['kind', field[0]]) && typeof text === 'string' && text.length <= field[1]
}
function validPoem(value: Record<string, unknown>): boolean {
  return (
    only(value, ['kind', 'text', 'loan']) &&
    typeof value.text === 'string' &&
    value.text.length <= 240 &&
    (value.loan === undefined || typeof value.loan === 'boolean')
  )
}

export function parsePvpPacket(value: unknown): PvpInputPacket | null {
  if (!record(value) || !only(value, ['sequence', 'input', 'commands'])) return null
  if (
    !boundedInteger(value.sequence, Number.MAX_SAFE_INTEGER) ||
    !boundedInteger(value.input, REPLAY_INPUT_MASK)
  )
    return null
  if (!Array.isArray(value.commands) || value.commands.length > 8) return null
  if (!value.commands.every((entry) => record(entry) && validCommand(entry))) return null
  return value as unknown as PvpInputPacket
}
export function parsePvpPackets(value: unknown): PvpInputPacket[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 8) return null
  const packets = value.map(parsePvpPacket)
  if (packets.some((packet) => !packet)) return null
  const valid = packets as PvpInputPacket[]
  if (valid.reduce((count, packet) => count + packet.commands.length, 0) > 8) return null
  return valid.every(
    (packet, index) => index === 0 || packet.sequence === valid[index - 1].sequence + 1,
  )
    ? valid
    : null
}
export function parsePvpSetup(value: unknown): PvpSetup | null {
  if (!record(value) || !only(value, ['player', 'opponent', 'formatId', 'environment', 'kameos']))
    return null
  const kameos = parseKameoPicks(value.kameos)
  if (!kameos) return null
  if (
    !member(
      value.player,
      FIGHTING_ROSTER.map(({ id }) => id),
    ) ||
    !member(
      value.opponent,
      FIGHTING_ROSTER.map(({ id }) => id),
    )
  )
    return null
  if (
    !member(
      value.formatId,
      FIGHT_FORMATS.map(({ id }) => id),
    )
  )
    return null
  const env = parseEnvironment(value.environment)
  return env
    ? ({
        player: value.player,
        opponent: value.opponent,
        formatId: value.formatId,
        environment: env,
        ...kameoSetupField(kameos),
      } as PvpSetup)
    : null
}
function parseEnvironment(value: unknown) {
  if (
    !record(value) ||
    !only(value, [
      'stageId',
      'arenaInteractions',
      'immersive',
      'doorFrames',
      'halkenburgRosterVariant',
      'morenaPresent',
      'unlawfulIntruders',
      'needleStock',
      'preparation',
    ])
  )
    return null
  if (
    !member(
      value.stageId,
      FIGHT_STAGES.map(({ id }) => id),
    ) ||
    typeof value.arenaInteractions !== 'boolean' ||
    typeof value.morenaPresent !== 'boolean'
  )
    return null
  if (!sideFlags(value.unlawfulIntruders, false) || !sideFlags(value.needleStock, true)) return null
  if (!validScenarioSettings(value)) return null
  return createFightEnvironment(value as unknown as Parameters<typeof createFightEnvironment>[0])
}
function validScenarioSettings(value: Record<string, unknown>): boolean {
  return (
    (value.immersive === undefined ||
      (typeof value.immersive === 'boolean' &&
        (!value.immersive || value.arenaInteractions === true))) &&
    validPreparation(value.preparation) &&
    parseDoorFramePicks(value.doorFrames) !== null &&
    (value.halkenburgRosterVariant === undefined ||
      typeof value.halkenburgRosterVariant === 'boolean')
  )
}
function sideFlags(value: unknown, optional: boolean): boolean {
  if (value === undefined) return optional
  if (!record(value) || !only(value, ['player', 'opponent'])) return false
  return ['player', 'opponent'].every(
    (key) => typeof value[key] === 'boolean' || (optional && value[key] === undefined),
  )
}
function validPreparation(value: unknown): boolean {
  if (value === undefined) return true
  if (!preparationHeader(value)) return false
  if (
    !member(value.mode, ['duel', 'scenario']) ||
    !Array.isArray(value.resources) ||
    !Array.isArray(value.cohorts)
  )
    return false
  return (
    value.resources.length <= SCENARIO_RESOURCE_IDS.length &&
    value.cohorts.length <= 2 &&
    value.resources.every((id) => member(id, SCENARIO_RESOURCE_IDS)) &&
    value.cohorts.every((side) => member(side, ['player', 'opponent'])) &&
    parseHinrighKit(value.hinrighKit) !== null
  )
}

function preparationHeader(value: unknown): value is Record<string, unknown> {
  return (
    record(value) &&
    only(value, ['mode', 'resources', 'cohorts', 'injuries', 'hinrighKit']) &&
    validInjuryPreparation(value.injuries, value.mode)
  )
}

function validMove(value: Record<string, unknown>): boolean {
  return (
    only(value, ['kind', 'action', 'input']) &&
    member(value.action, ['light', 'heavy', 'special', 'throw', 'finisher', 'ranged']) &&
    boundedInteger(value.input, REPLAY_INPUT_MASK)
  )
}

function validEasterCommand(value: Record<string, unknown>): boolean {
  return only(value, ['kind', 'slot']) && boundedInteger(value.slot, 4) && value.slot > 0
}
