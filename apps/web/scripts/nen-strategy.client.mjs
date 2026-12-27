import { resolvePlayerOrders, StrategyInputError } from '$lib/strategy/playerOrders'
import {
  STRATEGY_ABILITY_IDS_BY_CHARACTER,
  BATON_PAGES,
  strategyHatsuResolution,
} from '$lib/strategy/hatsu'
function makeWorld(characterId, options) {
  const { body, member, certainty, fallen, local } = options
  const foe = member ? 'phinks' : 'hisoka'
  const entityId = body ? 'body' : foe
  const state = {
    entities: {
      room: { id: 'room' },
      [characterId]: { id: characterId },
      [entityId]: { id: entityId, kind: body ? 'BODY' : 'CHARACTER', originalCharacterId: foe },
      [fallen]: { id: fallen },
    },
    presences: { [characterId]: { locationId: local ? 'room' : 'other' } },
    abilitiesByOwner: { [foe]: ['bungee-gum'] },
    consciousnessByBody: {},
  }
  const playerFaction = { id: 'player', members: fallen ? [{ character: { id: fallen } }] : [] }
  return {
    state,
    playerFaction,
    allowedCharacters: new Set([characterId]),
    turn: 2,
    locale: 'fr',
    destinations: new Map([['room', { id: 'room', type: 'ROOM' }]]),
    unitConditions: { [fallen]: 'ELIMINATED' },
    hatsuCooldowns: {},
    abilityIdsForCharacter: (id) => STRATEGY_ABILITY_IDS_BY_CHARACTER[id],
    intel: { seen: { entityId, locationId: 'room', certainty } },
    factions: [{ id: 'phantom-troupe', members: [{ character: { id: 'phinks' } }] }],
  }
}
function order(characterId, abilityId, options) {
  const world = makeWorld(characterId, options)
  const confirmed = options.certainty === 'CONFIRMED'
  const expected = strategyHatsuResolution({
    abilityId,
    targetLocationId: 'room',
    sourceLocationId: options.local ? 'room' : 'other',
    confirmedHostilesAtTarget: Number(confirmed),
    targetHasSpider: confirmed && options.member,
    targetUsesNen: confirmed,
    eliminatedAllies: Number(!!options.fallen),
    inheritedAbility: BATON_PAGES[options.fallen],
  })
  try {
    const plan = resolvePlayerOrders(
      [{ type: 'HATSU', characterId, abilityId, locationId: 'room' }],
      world,
    )
    if (!expected.accepted || plan.cues[0]?.abilityId !== abilityId)
      throw Error(abilityId + ' unexpected result')
  } catch (e) {
    if (!(e instanceof StrategyInputError) || expected.accepted)
      throw Error(abilityId + JSON.stringify(options) + ' ' + e.message)
  }
}
export function strategyChecks() {
  let count = 0
  for (const [actor, ids] of Object.entries(STRATEGY_ABILITY_IDS_BY_CHARACTER))
    for (const id of ids) {
      const losses = id === 'benjamin-baton' ? ['', ...Object.keys(BATON_PAGES)] : ['']
      for (const fallen of losses)
        for (const certainty of ['CONFIRMED', 'PROBABLE', 'LAST_KNOWN'])
          for (let i = 0; i < 8; i++) {
            order(actor, id, {
              fallen,
              certainty,
              member: !!(i & 1),
              body: !!(i & 2),
              local: !!(i & 4),
            })
            count++
          }
    }
  return count
}
