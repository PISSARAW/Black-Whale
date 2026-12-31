import { expect, it } from 'vitest'
import { get } from 'svelte/store'
import { createFight } from '@black-whale/clash/engine'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { FIGHT_STAGES } from '@black-whale/clash/stages'
import type { FightState } from '@black-whale/clash/types'
import { selectVictory } from './catalogue'
import { LYNCH_DURATION } from './lynchTiming'
import { createVictoryPlayback } from './playback'

it.each(['lynch'] as const)(
  'replays %s’s thirty-nine-second scene after every eligible win and rematch',
  (winner) => {
    for (const target of FIGHTING_ROSTER)
      for (const side of ['player', 'opponent'] as const)
        for (const mode of ['versus-ai', 'versus-local'] as const) {
          const fresh = createFight(
            side === 'player' ? winner : target.id,
            side === 'player' ? target.id : winner,
            { mode },
          )
          for (const stage of FIGHT_STAGES) {
            const playback = createVictoryPlayback()
            playback.sceneReady()
            for (const finishReason of [
              'knockout',
              'time',
              'hits',
              'technical-knockout',
            ] as const) {
              playback.observe(fresh)
              const won: FightState = {
                ...fresh,
                environment: { ...fresh.environment, stageId: stage.id },
                phase: 'finished',
                winner: side,
                finishReason,
                frame: 600,
              }
              const selected = selectVictory(won)!
              expect(selected.fighter).toBe(winner)
              expect(won[selected.loser].id).toBe(target.id)
              playback.observe(won)
              expect(get(playback)).toMatchObject({
                fighter: winner,
                winner: side,
                active: true,
                elapsed: 0,
              })
              playback.advance(10)
              expect(get(playback)).toMatchObject({ active: true, elapsed: 10 })
              playback.advance(LYNCH_DURATION - 10)
              expect(get(playback)).toMatchObject({ active: false, elapsed: LYNCH_DURATION })
              playback.observe(won)
              expect(get(playback)?.active).toBe(false)
            }
          }
        }
  },
)
