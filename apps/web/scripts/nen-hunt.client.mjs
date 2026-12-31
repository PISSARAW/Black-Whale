import { mount, unmount, flushSync } from 'svelte'
import { HUNT_TERRAINS } from '$lib/hunt/arena'
import { initialHuntState, huntReducer, canLayEntrave, reachableEntrave } from '$lib/hunt/state'
import { canUseHuntAbility } from '$lib/hunt/useHatsu'
import Actions from '$lib/components/hunt/HuntActions.svelte'
const labels = {
  lay: 'Lay',
  take: 'Take',
  hint: 'Nen',
  hatsu: { 'parallel-future': 'Future', 'dowsing-chain': 'Chain' },
}
function press(game, command) {
  let result = game
  const run = (type) => (result = huntReducer(game, { type }))
  const props = {
    labels,
    canLay: canLayEntrave(game),
    canTake: !!reachableEntrave(game),
    hatsuDisabled: !canUseHuntAbility(game),
    hatsuId: game.hatsu.id,
    onLay: () => run('LAY'),
    onTake: () => run('TAKE'),
    onHatsu: () => run('HATSU'),
  }
  const app = mount(Actions, { target: document.body, props })
  flushSync()
  const button = document.querySelector(
    command === 'TAKE' ? 'button[aria-keyshortcuts~="B"]' : 'button[aria-keyshortcuts~="L"]',
  )
  if (!button) throw Error('Missing hunt command ' + command)
  button.click()
  unmount(app)
  if ((game === result) !== button.disabled)
    throw Error(game.hatsu.id + ' did not match enabled state')
  return result
}
function verifyForecast(result) {
  if (result.hatsu.window !== 10 || press(result, 'HATSU') !== result)
    throw Error('Forecast overlap')
}

function checkState(game) {
  const id = game.hatsu.id
  const result = press(game, id === 'bungee-gum' ? 'LAY' : 'HATSU')
  if (id === 'bungee-gum' && result !== game) {
    const taken = press(result, 'TAKE')
    if (taken.ledger.pool.available !== game.ledger.pool.available) throw Error('Aura not returned')
  }
  if (id === 'parallel-future' && result !== game) {
    verifyForecast(result)
  }
  if (id === 'dowsing-chain' && result.hatsu.probableBearing) throw Error('No trace to locate')
}
export function huntChecks() {
  let count = 0
  for (const { id: terrain } of HUNT_TERRAINS)
    for (const hatsu of Object.keys({ ...labels.hatsu, 'bungee-gum': 'Gum' })) {
      const base = initialHuntState({
        terrain,
        hatsu,
        playerAt: { position: [0, 0], spaceId: 'start' },
        hunterAt: { position: [4, 0], spaceId: 'other' },
        targetSpaceId: 'other',
      })
      for (const spaceId of ['start', null])
        for (const atRest of [false, true])
          for (const nen of ['ten', 'zetsu'])
            for (const held of [0, 10, 10.01]) {
              const player = { ...base.player, spaceId, atRest, nen }
              checkState({ ...base, player, hunter: { ...base.hunter, held } })
              count++
            }
    }
  return count
}
