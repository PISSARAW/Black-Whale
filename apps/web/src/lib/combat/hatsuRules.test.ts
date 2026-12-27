import { describe, expect, it } from 'vitest'
import { combatReducer as step, initialCombatState } from './reducer'
import type { CombatState } from './types'
import { needsPreparation } from './hatsuRules'
import { initialArenaMatchState } from '../arena/match'
import { ArenaRecorder } from '../arena/replay/recorder'
import { DEFAULT_REPLAY_MATCH } from '../arena/replay/types'
import { playReplay } from '../arena/replay/player'
import { parseReplay, serializeReplay } from '../arena/replay/codec'
import { hatsuFeedback } from '../arena/hatsu/feedback'

const setup = {
  playerAt: [0, 0] as const,
  opponentAt: [2, 0] as const,
  terrain: initialCombatState().terrain,
}
const match = {
  ...DEFAULT_REPLAY_MATCH,
  fighterId: 'kurapika',
  opponentFighterId: 'hisoka',
} as const
const base = initialArenaMatchState(setup, match)
const wall = { spaceId: 'test', start: [1, -2] as const, end: [1, 2] as const }
const blocked = { ...base, terrain: { ...base.terrain, walls: [wall] } }
const special = {
  type: 'FIGHTING_MOVE',
  side: 'player',
  fighterId: 'kurapika',
  slot: 'neutralSpecial',
  targetAt: base.opponent.position,
} as const
const observe = { type: 'PREPARE_HATSU', side: 'player', hatsuId: 'rihan-predator' } as const
function action(hatsuId: string) {
  return { type: 'HATSU', side: 'player', zone: 'torso', effect: 'bind', hatsuId } as const
}
function ready(s: CombatState) {
  return { ...s, player: { ...s.player, cooldown: 0 } }
}

describe('Individual Hatsu rules', () => {
  it('checks both sides and both input paths before spending aura', () => {
    expect(step(base, special)).toBe(base)
    expect(step(base, action('chain-jail'))).toBe(base)
    expect(step(base, { ...action('chain-jail'), side: 'opponent' })).toBe(base)
    expect(hatsuFeedback(base, special, base)?.[0]).toContain('Brigade')
    const valid: CombatState = {
      ...base,
      roster: { opponent: 'machi' },
      opponent: { ...base.opponent, ken: true, gyo: true, in: true },
    }
    expect(step(valid, special).opponent).toMatchObject({
      mode: 'zetsu',
      bound: 3.5,
      ken: false,
      gyo: false,
      in: false,
    })
  })
  it('keeps recordings made before the restriction playable', () => {
    const recorder = new ArenaRecorder({ setup, match, doctrine: 'binder', difficulty: 'fighter' })
    recorder.record(special)
    const old = step({ ...base, legacyHatsu: true }, special)
    const replay = parseReplay(serializeReplay(recorder.finish(old)))
    expect(playReplay(replay).state.opponent.bound).toBe(3.5)
    expect(recorder.finish(base).individualRules).toBe(true)
    expect(playReplay(recorder.finish(base)).state.opponent.bound).toBe(0)
  })
  it('applies line of sight to contact casts without charging a miss', () => {
    for (const id of [
      'steal-chain',
      'snake-arm',
      'nen-stitches',
      'illumi-needle-people',
      'silent-majority',
      'body-and-soul',
      'biohazard-hinrigh',
      'lsdf',
      'bloody-mary',
      'cross-game',
      'bungee-gum',
    ])
      expect(step(blocked, action(id)), id).toBe(blocked)
  })
  it('allows a solid anchor without bypassing walls in front of it', () => {
    const cast = { ...action('bungee-gum'), targetAt: setup.opponentAt, anchorId: 'crate' }
    const crate = { ...wall, structureId: 'crate' }
    const terrain = { ...base.terrain, walls: [crate] }
    expect(step({ ...base, terrain }, cast).tethers[0].subject).toBe('player')
    expect(step({ ...base, terrain: { ...terrain, walls: [wall, crate] } }, cast).tethers).toEqual(
      [],
    )
  })
  it('measures the actual distance and breaks a stretched or obstructed tether', () => {
    const far = { ...base.opponent, position: [11, 0] as const }
    const out = { ...base, opponent: far }
    const gum = action('bungee-gum')
    expect(step(out, gum)).toBe(out)
    const attached = step(base, gum)
    expect(attached.tethers[0].restLength).toBeCloseTo(1.2)
    for (const state of [
      { ...attached, opponent: far },
      { ...attached, terrain: blocked.terrain },
    ])
      expect(step(state, { type: 'TICK', dt: 0.01 }).tethers).toHaveLength(0)
  })
  it('uses the captured technique once and releases its owner only on success', () => {
    const dolphin = action('stealth-dolphin')
    expect(step(base, dolphin)).toBe(base)
    const stolen = ready(
      step(
        { ...base, lastHatsuBySide: { player: null, opponent: 'bungee-gum' } },
        action('steal-chain'),
      ),
    )
    const rival = { ...action('bungee-gum'), side: 'opponent' } as const
    const restored = step(stolen, { type: 'MODE', side: 'opponent', mode: 'ten' })
    expect(step(restored, rival)).toBe(restored)
    const obstructed = { ...stolen, terrain: blocked.terrain }
    expect(step(obstructed, dolphin)).toBe(obstructed)
    const used = ready(step(restored, dolphin))
    expect(used.tethers[0].owner).toBe('player')
    expect(step(used, dolphin)).toBe(used)
    expect(step(used, rival).tethers).toHaveLength(2)
  })
  it('rejects concealed analysis and starts over on a change or expiry', () => {
    const seen = { ...base, lastHatsuBySide: { player: null, opponent: 'snake-arm' } }
    const hidden = { ...seen, opponent: { ...seen.opponent, in: true } }
    expect(step(hidden, observe)).toBe(hidden)
    expect(
      step({ ...hidden, player: { ...hidden.player, gyo: true } }, observe).player.hatsuPreparation
        ?.observations,
    ).toBe(1)
    let s: CombatState = seen
    for (let i = 0; i < 3; i++) s = ready(step(s, observe))
    expect(needsPreparation(s, 'rihan-predator')).toBe(false)
    for (const invalid of [
      { ...s, clock: 21 },
      { ...s, lastHatsuBySide: { player: null, opponent: 'nen-stitches' } },
    ]) {
      expect(step(invalid, action('rihan-predator'))).toBe(invalid)
      expect(needsPreparation(invalid, 'rihan-predator')).toBe(true)
      expect(step(invalid, observe).player.hatsuPreparation?.observations).toBe(1)
    }
  })
  it('requires a new warning after four seconds', () => {
    const card = action('cross-game')
    const warning = ready(step(base, card))
    const warned = { ...warning, opponent: { ...warning.opponent, position: [1, 0] as const } }
    expect(step({ ...warned, clock: 4 }, card).opponent.bound).toBe(3)
    expect(step({ ...warned, clock: 4.01 }, card).opponent.bound).toBe(0)
  })
  it('does not turn a low aura balance into a post-mortem trigger', () => {
    const low = { ...base, player: { ...base.player, aura: 19 } }
    expect(step(low, action('cats-name'))).toBe(low)
  })
})
