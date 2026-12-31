import { describe, expect, it, vi } from 'vitest'

describe('live Nen admission across AI and replay imports', () => {
  it.each([
    ['engine', () => import('@black-whale/clash/engine')],
    ['opponentHabits', () => import('@black-whale/clash/opponentHabits')],
    ['fightReplayPanels', () => import('@black-whale/clash/fightReplayPanels')],
  ])('keeps Rihan’s finisher available after importing %s first', async (_name, loadEntry) => {
    vi.resetModules()
    await loadEntry()
    const engine = await import('@black-whale/clash/engine')
    const { investigatePredator } = await import('./predatorFixtures')
    let state = engine.beginFight(
      engine.createFight('rihan', 'hisoka', { mode: 'versus-local', formatId: 'knockout' }),
    )
    state = {
      ...state,
      player: { ...state.player, aura: 100 },
      opponent: { ...state.opponent, aura: 100 },
    }
    const launched = investigatePredator({
      state,
      side: 'player',
      manifest: (s) => ({
        ...s,
        bungeeGum: { owner: 'opponent', target: 'player', hidden: false, retracting: false },
      }),
    })
    expect(launched.player.predator?.hunt?.preyId).toBe('bungee-gum')
  })
})
