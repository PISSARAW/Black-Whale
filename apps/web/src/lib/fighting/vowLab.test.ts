import { expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import { practiceReplay } from './fightReplayPractice'
import { get } from 'svelte/store'
import FightVowLab from '../components/fighting/FightVowLab.svelte'
import { createFight, beginFight, tickFight } from '@black-whale/clash/engine'
import { EMPTY_INPUT } from '@black-whale/clash/types'
import { signLabVow, type VowChoice } from './vowLab'
import {
  activeReward,
  seiyakuHatsuPowerFactor,
  seiyakuSpeedActive,
  finishLabVow,
} from '@black-whale/clash/seiyaku'
import { attackAuraCost } from '@black-whale/clash/fightAttackCost'
import { resetTraining } from '@black-whale/clash/trainingSession'
import { createFightMatchRuntime } from './fightMatchRuntime'
import { createReplayPlayer } from './fightReplayPlayer'
import { decodeFightReplay } from './fightReplayCodec'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'
import { SENSE_BITS } from '@black-whale/clash/saiyuSenses'

vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  return { page: readable({ url: new URL('http://localhost/fr/fighting'), data: {} }) }
})
function ready() {
  return createFight('bill', 'gel', { mode: 'training' })
}
const choice: VowChoice = { kind: 'speed', reward: 'hatsu-discount' }
const step = { dt: 1 / 60, ai: false, opponentInput: EMPTY_INPUT }

for (const kind of ['speed', 'aggression', 'blind'] as const) {
  for (const reward of ['transfer-speed', 'hatsu-power', 'hatsu-discount'] as const) {
    it(`applies only ${reward} with ${kind} and keeps the original timer`, () => {
      const state = ready()
      const signed = signLabVow(state, { kind, reward })
      const fighter = signed.player
      expect(state.player.seiyaku).toBeUndefined()
      expect(signed.opponent).toBe(state.opponent)
      expect(fighter.seiyaku?.remainingFrames).toBe(
        { speed: 600, aggression: 480, blind: null }[kind],
      )
      expect(seiyakuSpeedActive(fighter)).toBe(reward === 'transfer-speed')
      expect(seiyakuHatsuPowerFactor(fighter)).toBe(reward === 'hatsu-power' ? 1.25 : 1)
      expect(attackAuraCost({ fighter, kind: 'special' })).toBe(
        reward === 'hatsu-discount' ? 30 : 40,
      )
      expect(signLabVow(signed, choice)).toBe(signed)
      expect(resetTraining(signed).player.seiyaku).toBeUndefined()
    })
  }
}
it('refuses non-training modes, hidden seats, silence, invalid options and active restrictions', () => {
  const state = ready()
  for (const rejected of [
    createFight('bill', 'gel'),
    createFight('bill', 'gel', { mode: 'versus-local' }),
    { ...state, spectatorView: true },
    { ...state, pvpSeat: 'player' as const },
    { ...state, forecastSimulation: true },
  ]) {
    expect(signLabVow(rejected, choice)).toBe(rejected)
  }
  expect(signLabVow(state, { ...choice, reward: 'unknown' as never })).toBe(state)
  state.player.hatsuEffects.senseSeals = SENSE_BITS.speech
  expect(signLabVow(state, choice)).toBe(state)
  state.player.hatsuEffects.senseSeals = 0
  state.player.nen.ken = true
  expect(signLabVow(state, choice)).toBe(state)
})
it('enforces Ken on the same tick, even on the last frame', () => {
  const state = signLabVow(beginFight(ready()), choice)
  state.player.seiyaku!.remainingFrames = 1
  const next = tickFight(state, { ...EMPTY_INPUT, aura: true, guard: true }, step)
  expect(next.player.seiyaku?.breached).toBe(true)
  expect(next.player.aura).toBe(0)
  expect(activeReward(next.player)).toBeUndefined()
  expect(tickFight(state, EMPTY_INPUT, step).player.seiyaku).toBeUndefined()
})
it('breaks after eleven consecutive retreat frames and seals On', () => {
  let state = signLabVow(beginFight(ready()), { kind: 'aggression', reward: 'transfer-speed' })
  for (let i = 0; i < 10; i++) state = tickFight(state, { ...EMPTY_INPUT, left: true }, step)
  expect(state.player.seiyaku?.backHoldFrames).toBe(10)
  state = tickFight(state, { ...EMPTY_INPUT, left: true }, step)
  expect(state.player.seiyaku?.breached).toBe(true)
  expect(state.player.on?.sealFrames).toBeGreaterThan(0)
  expect(seiyakuSpeedActive(state.player)).toBe(false)
})
it('counts body Gyo as a violation and removes the selected power boost', () => {
  const state = signLabVow(beginFight(ready()), { kind: 'blind', reward: 'hatsu-power' })
  state.player.gyoFocus = 'hands'
  const result = finishLabVow(state)
  expect(result.player.zetsuReleaseThreshold).toBe(36)
  expect(seiyakuHatsuPowerFactor(result.player)).toBe(1)
})
it('journals a ready-screen choice before start and replays its exact result', async () => {
  const runtime = createFightMatchRuntime()
  const state = ready()
  runtime.begin(state)
  const started = runtime.apply(signLabVow(state, choice), { kind: 'start' })
  const result = runtime.advance(started, EMPTY_INPUT, { dt: 1 / 60 })
  await runtime.replays.save()
  const replay = get(runtime.replays).library[0].replay
  const player = createReplayPlayer(decodeFightReplay(JSON.stringify(replay)))
  for (let i = 0; i < 10 && !player.done; i++) player.advance(0.05, 2)
  expect(player.error).toBe('')
  expect(fightReplayHash(player.state)).toBe(fightReplayHash(result))
})
it('explains the terms before signing and only appears in training', () => {
  const props = { state: ready(), language: 'fr' as const }
  expect(render(FightVowLab, { props }).body).toContain('Prêter serment')
  expect(
    render(FightVowLab, {
      props: { ...props, state: signLabVow(props.state, choice), language: 'en' },
    }).body,
  ).toContain('Hatsu cost')
  expect(
    render(FightVowLab, { props: { ...props, state: createFight('bill', 'gel') } }).body,
  ).not.toContain('Serment expérimental')
})

it('keeps the experimental bonus out of local replay practice', () => {
  const signed = signLabVow(beginFight(ready()), choice)
  const practice = practiceReplay(signed, 'lab', 0)
  expect(practice?.mode).toBe('versus-local')
  expect(practice?.player.seiyaku).toBeUndefined()
  expect(signed.player.seiyaku?.labReward).toBe(choice.reward)
})
