import { expect, it } from 'vitest'
import { beginFight, createFight, performAuraAttack, tickFight } from '@black-whale/clash/engine'
import { applyAuraContext } from '@black-whale/clash/nen'
import { focusNenZone } from '@black-whale/clash/nenAdvanced'
import { nenComboDecision } from '@black-whale/clash/nenComboDecision'
import { focusCommand } from '@black-whale/clash/nenFocusCommand'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { EMPTY_INPUT, type FighterId, type MoveSlot } from '@black-whale/clash/types'
import { preparedNenDestinations } from '@black-whale/clash/nenPreparedBranches'
import { moveForSlot } from '@black-whale/clash/movesets'

const openingSlots: Partial<Record<FighterId, MoveSlot>> = {
  hisoka: 'standingHeavy',
  hanzo: 'lowLight',
  cluck: 'lowLight',
}

it.each(FIGHTING_ROSTER.map((f) => f.id))(
  '%s executes an actually earned branch after legal focus and a real contact',
  (id) => {
    let s = beginFight(createFight(id, 'beyond', { mode: 'versus-local' }))
    s = { ...s, player: { ...s.player, x: 44, aura: 100 }, opponent: { ...s.opponent, x: 49 } }
    const opening = moveForSlot(id, openingSlots[id] ?? 'standingLight')!
    s = { ...s, player: focusNenZone(s.player, opening.tuning.auraZone) }
    s = performAuraAttack({
      state: s,
      side: 'player',
      kind: opening.kind,
      variant: opening.variant,
      moveId: opening.id,
      auraCharged: false,
    })
    for (let i = 0; i < 50 && !s.player.nenOpening; i++)
      s = tickFight(s, EMPTY_INPUT, { dt: 1 / 60, ai: false, opponentInput: EMPTY_INPUT })
    expect(s.player.nenOpening).toBeDefined()
    const earned = new Set(preparedNenDestinations(s.player))
    for (let i = 0; i < 30 && !s.player.nenConversionCount; i++) {
      const d = nenComboDecision(s, 'player')
      if (d.move) {
        if (!earned.has(d.move.id)) break
        s = performAuraAttack({
          state: s,
          side: 'player',
          kind: d.move.kind,
          moveId: d.move.id,
          auraCharged: false,
        })
      }
      const input = d.focus ? focusCommand(d.focus) : EMPTY_INPUT
      if (d.focus) s = { ...s, player: applyAuraContext(s.player, input) }
      s = tickFight(s, input, { dt: 1 / 60, ai: false, opponentInput: EMPTY_INPUT })
    }
    expect(s.player.nenConversionCount, id).toBe(1)
    expect(s.player.nenBranchCount).toBe(1)
  },
)
