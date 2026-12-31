import { render } from 'svelte/server'
import { expect, it, vi } from 'vitest'
import FightNenReadout from '../components/fighting/FightNenReadout.svelte'
import { createFightState } from '@black-whale/clash/fightState'
import { focusNenZone } from '@black-whale/clash/nenAdvanced'

vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  return { page: readable({ url: new URL('http://localhost/fr/fighting'), data: {} }) }
})

it('only renders the transfer destination to its owner, even with Gyo', () => {
  const state = createFightState('bill', 'gel')
  state.player = focusNenZone(focusNenZone(state.player, 'hands'), 'feet')
  state.opponent.nen.gyo = true
  const props = { state, side: 'player' as const, language: 'fr' as const }
  expect(render(FightNenReadout, { props }).body).toContain('Ryu · jambes')
  expect(render(FightNenReadout, { props: { ...props, viewer: 'opponent' } }).body).not.toContain(
    'Ryu · jambes',
  )
  expect(
    render(FightNenReadout, { props: { ...props, state: { ...state, spectatorView: true } } }).body,
  ).not.toContain('Ryu · jambes')
})
