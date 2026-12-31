import { describe, expect, it } from 'vitest'
import { beginFight, createFight, performAuraAttack, tickFight } from '@black-whale/clash/engine'
import { performArsenalCommand, arsenalOptions } from '@black-whale/clash/retrospectiveArsenal'
import { advanceBlackVoice } from '@black-whale/clash/blackVoiceFrame'
import { chrolloHatsu } from '@black-whale/clash/hatsu/chrollo'
import { canAct } from '@black-whale/clash/fightActorState'
import { forceZetsu } from '@black-whale/clash/nen'
import { EMPTY_INPUT, type FightSide, type FightState } from '@black-whale/clash/types'
import type { ArsenalActionId } from '@black-whale/clash/retrospectiveTypes'

function ready(): FightState {
  const state = beginFight(
    createFight('chrollo', 'illumi', {
      mode: 'training',
      environment: { preparation: { mode: 'scenario', resources: [], cohorts: ['player'] } },
    }),
  )
  return {
    ...state,
    player: {
      ...state.player,
      x: 44,
      aura: 100,
      chrolloBook: { ...state.player.chrolloBook!, page: 1 },
    },
    opponent: { ...state.opponent, x: 49, aura: 100 },
  }
}
function command(
  state: FightState,
  action: ArsenalActionId,
  { target, side = 'player' }: { target?: string; side?: FightSide } = {},
): FightState {
  return performArsenalCommand(state, side, { action, target })
}
function planted(): FightState {
  return command(command(ready(), 'voice-arm'), 'voice-implant', { target: 'opponent' })
}
function controlled(): FightState {
  return command(command(planted(), 'voice-phone'), 'voice-retreat', { target: 'opponent' })
}

describe('Black Voice original phone and two physical antennas', () => {
  it('does not conjure replacement gear from a page or ordinary needles', () => {
    const state = ready(),
      original = state.player.blackVoiceGear!
    expect(original.antennas).toHaveLength(2)
    expect(original.antennas.every((pin) => pin.pairId === original.phone!.pairId)).toBe(true)
    const without: FightState = {
      ...state,
      player: {
        ...state.player,
        blackVoiceGear: undefined,
        equipment: ['book', 'needles'],
      },
    }
    expect(command(without, 'voice-arm')).toBe(without)
    expect(
      performAuraAttack({
        state: without,
        side: 'player',
        kind: 'special',
        moveId: 'chrollo:neutralSpecial',
        auraCharged: false,
      }),
    ).toBe(without)
  })
  it('never resolves a nonexistent member reference to the active body', () => {
    const state = command(ready(), 'voice-arm')
    expect(command(state, 'voice-implant', { target: 'body:player:2' })).toBe(state)
    expect(command(state, 'voice-implant', { target: 'body:opponent:2' })).toBe(state)
    expect(state.player.blackVoiceControl).toBeUndefined()
    expect(state.opponent.blackVoiceControl).toBeUndefined()
  })
  it('reserves the actual hands for the book, phone and pin', () => {
    const phone = command(ready(), 'voice-phone')
    expect(phone.player.blackVoiceGear?.phone?.hand).toBe('left')
    expect(command(phone, 'voice-arm')).toBe(phone)
    const armed = command(command(phone, 'voice-pocket'), 'voice-arm')
    expect(armed.player.blackVoiceGear?.armed?.hand).toBe('left')
    expect(command(armed, 'voice-phone')).toBe(armed)
    const pin = command(armed, 'voice-implant', { target: 'opponent' })
    expect(pin.player.blackVoiceGear?.armed).toBeUndefined()
    expect(command(pin, 'voice-phone').player.blackVoiceGear?.phone?.hand).toBe('left')
  })
  it('requires the paired phone to give an order, then maintains it beyond 90 frames', () => {
    const state = planted()
    expect(state.opponent.blackVoiceControl).toMatchObject({ active: false })
    expect(command(state, 'voice-retreat', { target: 'opponent' })).toBe(state)
    const ordered = controlled()
    let next = ordered
    for (let index = 0; index < 160; index++) next = advanceBlackVoice(next)
    expect(next.opponent.x).toBeGreaterThan(ordered.opponent.x)
    expect(next.opponent.blackVoiceControl).toMatchObject({ active: true, order: 'retreat' })
    expect(canAct(next.opponent)).toBe(false)
    expect(command(next, 'voice-remove', { target: 'opponent', side: 'opponent' })).toBe(next)
    const pocketed = command(ordered, 'voice-pocket')
    expect(advanceBlackVoice(pocketed).opponent.blackVoiceControl?.active).toBe(true)
    expect(command(pocketed, 'voice-stay', { target: 'opponent' })).toBe(pocketed)
  })
  it('keeps the pin physical when a lost page ends the Nen, and frees autonomy on removal', () => {
    const state = controlled()
    const lost = chrolloHatsu.onFrame({ ...state, player: forceZetsu(state.player) })
    expect(lost.opponent.blackVoiceControl).toMatchObject({ active: false })
    expect(lost.opponent.hatsuEffects.manipulatedFrames).toBe(0)
    const freeHand = command(command(controlled(), 'voice-pocket'), 'voice-approach', {
      target: 'opponent',
    })
    const near = { ...freeHand, player: { ...freeHand.player, x: 47 } }
    const released = command(near, 'voice-remove', { target: 'opponent' })
    expect(released.opponent.blackVoiceControl).toBeUndefined()
    expect(
      released.battlefield?.entities.find((e) => e.blackVoicePiece?.part === 'antenna'),
    ).toMatchObject({ present: true, material: 'real' })
    expect(canAct(released.opponent)).toBe(true)
  })
  it('consumes the two original pins across separate living people and never creates a third', () => {
    let state = ready()
    const ids = state.battlefield!.entities.filter((e) => e.kind === 'supporter').map((e) => e.id)
    state = {
      ...state,
      battlefield: {
        ...state.battlefield!,
        entities: state.battlefield!.entities.map((entry) => ({ ...entry, x: 46 })),
      },
    }
    for (const id of ids.slice(0, 2))
      state = command(command(state, 'voice-arm'), 'voice-implant', { target: id })
    expect(state.player.blackVoiceGear?.antennas).toHaveLength(0)
    expect(command(state, 'voice-arm')).toBe(state)
    expect(command(state, 'voice-implant', { target: ids[2] })).toBe(state)
    state = command(state, 'voice-phone')
    for (const id of ids.slice(0, 2)) state = command(state, 'voice-attack', { target: id })
    expect(state.battlefield!.entities.filter((e) => e.blackVoiceControl?.active)).toHaveLength(2)
  })
  it('rejects a corpse, clone, already manipulated person and distant implantation', () => {
    const state = command(ready(), 'voice-arm')
    for (const opponent of [
      { ...state.opponent, health: 0 },
      { ...state.opponent, x: 80 },
      {
        ...state.opponent,
        needlePuppet: { owner: 'player' as const, order: 'stay' as const, needleEmbedded: true },
      },
    ]) {
      const blocked = { ...state, opponent }
      expect(command(blocked, 'voice-implant', { target: 'opponent' })).toBe(blocked)
    }
  })
  it('drops and recovers original objects without giving Gallery Fake copies their binding', () => {
    const state = command(ready(), 'voice-drop', { target: 'phone' })
    expect(state.player.blackVoiceGear?.phone).toBeUndefined()
    const phone = state.battlefield!.entities.find((e) => e.blackVoicePiece?.part === 'phone')!
    const taken = command(state, 'voice-pickup', { target: phone.id })
    expect(taken.player.blackVoiceGear?.phone?.id).toBe(phone.id)
    expect(taken.battlefield!.entities.find((e) => e.id === phone.id)?.present).toBe(false)
    expect(command(taken, 'voice-pickup', { target: phone.id })).toBe(taken)
    const copy = {
      ...phone,
      id: 'fake-phone',
      material: 'nen' as const,
      copy: { owner: 'player' as const, originalId: phone.id, createdAt: 0, headAttached: true },
    }
    const fake = { ...state, battlefield: { ...state.battlefield!, entities: [copy] } }
    expect(command(fake, 'voice-pickup', { target: copy.id })).toBe(fake)
  })
  it('admits a real combat implantation and exposes the phone command in the arsenal', () => {
    let state = performAuraAttack({
      state: ready(),
      side: 'player',
      kind: 'special',
      moveId: 'chrollo:neutralSpecial',
      auraCharged: false,
    })
    expect(state.player.blackVoiceGear?.armed).toBeDefined()
    for (let index = 0; index < 55; index++)
      state = tickFight(state, EMPTY_INPUT, { dt: 1 / 60, opponentInput: EMPTY_INPUT })
    expect(state.opponent.blackVoiceControl).toBeDefined()
    const option = arsenalOptions(state, 'player').find(
      (entry) => entry.command.action === 'voice-phone',
    )!
    expect(option.ready).toBe(true)
    state = performArsenalCommand(state, 'player', option.command)
    state = command(state, 'voice-stay', { target: 'opponent' })
    expect(state.opponent.blackVoiceControl?.active).toBe(true)
  })
})
