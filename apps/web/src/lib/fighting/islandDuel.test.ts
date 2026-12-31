import { describe, expect, it } from 'vitest'
import { islandDuelReturn, readIslandDuel } from './islandDuel'
import { beginFight, performAttack, performMove } from '@black-whale/clash/engine'
import { moveForSlot } from '@black-whale/clash/movesets'
import { projectileProfile } from '@black-whale/clash/projectiles'
import { fighterDefinition } from '@black-whale/clash/roster'
import { createFightState, nextFightRound } from '@black-whale/clash/fightState'
import { finishByTime } from '@black-whale/clash/fightTimeout'
import { PICKABLE_FIGHT_FORMATS } from '@black-whale/clash/formats'
import { FIGHT_STAGES, fightStage } from '@black-whale/clash/stages'

function launchUrl(origin = 'http://localhost:3004') {
  const url = new URL('http://localhost:3000/fr/fighting/island-duel')
  url.search = new URLSearchParams({
    origin,
    fighter: 'biscuit',
    ticket: '15d419d0-e6f6-4001-9200-1abc29fa33a7',
  }).toString()
  return url
}

describe('the Shiso duel', () => {
  it('only returns to the local island or the configured island origin', () => {
    const remote = 'https://island.example.com'
    expect(readIslandDuel(launchUrl(remote))).toBeNull()
    expect(readIslandDuel(launchUrl(`${remote}/other`), remote)).toBeNull()
    expect(readIslandDuel(launchUrl(`${remote}/other`), `${remote}/other`)).toBeNull()
    expect(readIslandDuel(launchUrl(remote), remote)?.returnTo).toBe(
      `${remote}/?hanzo-duel=15d419d0-e6f6-4001-9200-1abc29fa33a7`,
    )
    const unsupported = launchUrl()
    unsupported.searchParams.set('fighter', 'killua')
    expect(readIslandDuel(unsupported)).toBeNull()
  })

  it('launches Gon with the normal Clash combat system and his own attacks', () => {
    const url = launchUrl()
    url.searchParams.set('fighter', 'gon')
    const duel = readIslandDuel(url)!
    expect(fighterDefinition(duel.player).modelId).toBe('gon-freecss')
    const state = beginFight(createFightState(duel.player, 'hanzo', { formatId: 'shiso-sparring' }))
    const jab = performMove({ state, side: 'player', action: 'light' })
    expect(jab.player.attack?.moveId).toBe('gon:standingLight')
    const rock = performMove({ state, side: 'player', action: 'special' })
    expect(rock.player.attack?.moveId).toBe('gon:neutralSpecial')
    expect(rock.player.aura).toBeLessThan(state.player.aura)
    expect(moveForSlot('gon', 'forwardSpecial')?.nameFr).toBe('Jajanken · Ciseaux')
    expect(projectileProfile('gon')).toMatchObject({ labelFr: 'Jajanken · Papier', matter: 'nen' })
    expect(performAttack(state, 'player', 'ranged').player.attack?.kind).toBe('ranged')
  })

  it('ends after one timed bout and returns the verdict, including a draw', () => {
    const duel = readIslandDuel(launchUrl())!
    const fight = createFightState(duel.player, 'hanzo', { formatId: 'shiso-sparring' })
    expect(fight.time).toBe(60)
    expect(fight.player.health).toBe(100)
    const draw = finishByTime(fight)
    expect(nextFightRound(draw)).toBe(draw)
    expect(new URL(islandDuelReturn(duel, draw)).searchParams.get('clash-result')).toBe('draw')
    const win = finishByTime({ ...fight, opponent: { ...fight.opponent, health: 50 } })
    expect(win.matchWinner).toBe('player')
    expect(new URL(islandDuelReturn(duel, win)).searchParams.get('clash-result')).toBe('player')
    expect(new URL(islandDuelReturn(duel, fight)).searchParams.get('clash-result')).toBe('left')
  })

  it('keeps the scenario out of free-duel selection', () => {
    expect(PICKABLE_FIGHT_FORMATS.some(({ id }) => id === 'shiso-sparring')).toBe(false)
    expect(FIGHT_STAGES.map(({ id }) => id)).not.toContain('shiso-prairie')
    expect(fightStage('shiso-prairie').kind).toBe('prairie')
  })
})
