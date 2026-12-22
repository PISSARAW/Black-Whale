import { render } from 'svelte/server'
import { it, expect, vi } from 'vitest'
import Hud from '../components/infiltration/InfiltrationHud.svelte'
import { MISSIONS, selectMission } from './missions/definitions'
import { groundForMission, missionSetup } from './missions/setup'
import {
  infiltrationReducer as send,
  initialInfiltrationState,
  type InfiltrationState,
  type Witness,
} from './state'
import { INFILTRATION_HATSU, planHatsu } from './hatsu'
import { filamentTargets } from './hatsuFilament'
vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  return {
    page: readable({
      url: new URL('https://example.test/fr/infiltration'),
      data: { localizedContent: {} },
    }),
  }
})
const layouts = Object.values(MISSIONS).flatMap((m) =>
  m.variants.map((v) => selectMission(m.id, 42, v.id)),
)
const noop = () => {}
function check(game: InfiltrationState) {
  const html = render(Hud, {
    props: {
      game,
      location: 'room',
      destination: 'door',
      extraction: 'locked',
      lockdownRemaining: 0,
      scoutRooms: [],
      spaceName: (id) => id,
      send: noop,
      moveScout: noop,
      act: noop,
      openHelp: noop,
    },
  }).body
  const button = html.match(/<button[^>]+aria-keyshortcuts="L H"[^>]*>/)?.[0]
  expect(button).toBeDefined()
  const enabled = !button!.includes('disabled')
  expect(enabled).toBe(planHatsu(game).available)
  const next = send(game, { type: 'CAST_HATSU' })
  expect(next !== game).toBe(enabled)
  if (!enabled) expect(next.hatsu.aura).toBe(game.hatsu.aura)
  return { next, html, enabled }
}
function near(game: InfiltrationState, w: Witness) {
  return send(
    send(game, { type: 'WALKED', position: w.position, spaceId: w.spaceId, moving: false }),
    { type: 'TARGET_HATSU', witnessId: w.id },
  )
}
function witnessCases(game: InfiltrationState) {
  for (const w of game.witnesses) {
    const local = near(game, w)
    const { next, html, enabled } = check(local)
    expect(enabled).toBe(true)
    expect(html).toMatch(/aria-pressed="true"/)
    expect(next.hatsu.effect?.witnessId).toBe(w.id)
    expect(
      check(
        send(local, {
          type: 'WALKED',
          spaceId: w.spaceId,
          position: [w.position[0] + 50, w.position[1]],
          moving: false,
        }),
      ).enabled,
    ).toBe(false)
    expect(
      check(
        send(local, { type: 'WALKED', spaceId: 'elsewhere', position: w.position, moving: false }),
      ).enabled,
    ).toBe(false)
  }
}
function theftCases(game: InfiltrationState) {
  for (const w of game.witnesses) {
    let current = send(near(game, w), { type: 'TARGET_HATSU', abilityId: 'secret-window' })
    const book = game.hatsu.id === 'skill-hunter'
    const eligible = w.usesEn && (!book || w.social)
    expect(planHatsu(current).available).toBe(eligible)
    if (!eligible) {
      check(current)
      continue
    }
    for (let step = 0; step < (book ? 4 : 3); step++) current = check(current).next
    expect(current.social?.borrowed?.abilityId).toBe('secret-window')
    const cast = check(current).next
    expect(cast.hatsu.effect?.kind).toBe('attached-owl')
    expect(check(cast).enabled).toBe(book)
  }
}
it.each(layouts)('$variant.id renders and applies the mission commands', (layout) => {
  const start = initialInfiltrationState(missionSetup(groundForMission(layout)))
  for (const { id, role } of INFILTRATION_HATSU) {
    const game = send(start, { type: 'SELECT_HATSU', id })
    check(game)
    expect(check(send(game, { type: 'ZETSU' })).enabled).toBe(false)
    if (['surveillance', 'tracker', 'interrogate'].includes(role)) witnessCases(game)
    if (role === 'theft') theftCases(game)
    if (role === 'mobility')
      for (const door of filamentTargets(game)) {
        const atDoor = send(game, {
          type: 'WALKED',
          position: door.at,
          spaceId: game.player.spaceId,
          moving: false,
        })
        const placed = check(send(atDoor, { type: 'TARGET_HATSU', spaceId: door.spaceId })).next
        expect(placed.social?.filament?.to).toBe(door.spaceId)
        expect(check(placed).enabled).toBe(false)
      }
  }
})
