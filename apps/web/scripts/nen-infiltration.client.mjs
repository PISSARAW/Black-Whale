import { mount, flushSync, unmount } from 'svelte'
import { page } from '$app/stores'
import Hud from '$lib/components/infiltration/InfiltrationHud.svelte'
import { groundForMission, missionSetup } from '$lib/infiltration/missions/setup'
import { MISSIONS, selectMission } from '$lib/infiltration/missions/definitions'
import { initialInfiltrationState, infiltrationReducer as send } from '$lib/infiltration/state'
import { INFILTRATION_HATSU, planHatsu, borrowableHatsu } from '$lib/infiltration/hatsu'
import { filamentTargets } from '$lib/infiltration/hatsuFilament'
const noop = () => {}
function click(game, selector) {
  let next = game
  const dispatch = (action) => (next = send(next, action))
  const powerOptions = borrowableHatsu(game).map(({ id, name }) => ({
    id,
    name,
    select: () => dispatch({ type: 'TARGET_HATSU', abilityId: id }),
  }))
  const anchorRooms = filamentTargets(game).map((d) => ({
    id: d.spaceId,
    name: d.spaceId,
    nameFr: d.spaceId,
  }))
  const app = mount(Hud, {
    target: document.body,
    props: {
      game,
      location: 'room',
      destination: 'door',
      extraction: 'locked',
      lockdownRemaining: 0,
      scoutRooms: [],
      anchorRooms,
      powerOptions,
      spaceName: (id) => id,
      send: dispatch,
      moveScout: noop,
      act: noop,
      openHelp: noop,
    },
  })
  flushSync()
  const button = document.querySelector(selector)
  if (!button) throw Error(game.hatsu.id + ' missing ' + selector)
  button.click()
  flushSync()
  unmount(app)
  return next
}
function cast(game) {
  const next = click(game, 'button[aria-keyshortcuts="L H"]')
  if ((next !== game) !== planHatsu(game).available) throw Error(game.hatsu.id + ' cast mismatch')
  return next
}
function configurations(role) {
  if (role === 'forge')
    return ['door-sign', 'work-order', 'register-copy'].map((forgerySurface) => ({
      forgerySurface,
    }))
  if (role === 'disguise')
    return ['maintenance', 'security', 'service', 'messenger'].map((disguiseIdentity) => ({
      disguiseIdentity,
    }))
  return [{}]
}
function selectTarget(game, role) {
  const guard = game.witnesses.find((w) => w.id === 'nenGuard')
  const door = filamentTargets(game)[0]
  if (role === 'mobility' && !door) return game
  const spaceId = role === 'analyse' ? game.objectiveSpaceId : guard.spaceId
  if (role === 'mobility') {
    const local = send(game, {
      type: 'WALKED',
      spaceId: game.player.spaceId,
      position: door.at,
      moving: false,
    })
    return click(local, '.infiltration-secondary button')
  }
  const local = send(game, { type: 'WALKED', spaceId, position: guard.position, moving: false })
  if (!['theft', 'surveillance', 'tracker', 'interrogate'].includes(role)) return local
  const index = local.witnesses
    .filter((w) => w.spaceId === spaceId)
    .findIndex((w) => w.id === guard.id)
  const chosen = click(local, '.infiltration-secondary button:nth-of-type(' + (index + 1) + ')')
  if (chosen.hatsu.targetWitnessId !== guard.id) throw Error('Wrong witness')
  if (role !== 'theft') return chosen
  const buttons =
    chosen.witnesses.filter((w) => w.spaceId === spaceId).length + filamentTargets(chosen).length
  return click(chosen, '.infiltration-secondary button:nth-of-type(' + (buttons + 1) + ')')
}
function verify(start, ability, config) {
  const equipped = send(start, { type: 'SELECT_HATSU', id: ability.id })
  const game = send(equipped, { type: 'CONFIGURE_HATSU', ...config })
  let current = selectTarget(game, ability.role)
  if (ability.role === 'theft')
    for (let i = 0; i < (ability.id === 'skill-hunter' ? 4 : 3); i++) current = cast(current)
  const result = cast(current)
  if (result.hatsu.aura >= current.hatsu.aura)
    throw Error(ability.id + ' no effect on ' + start.mission.id)
  if (ability.id === 'stealth-dolphin' && cast(result) !== result) throw Error('Loan reused')
  const hidden = click(game, 'button[aria-keyshortcuts="X"]')
  if (cast(hidden) !== hidden) throw Error('Cast in Zetsu')
}
export function infiltrationChecks() {
  page.set({ url: new URL('/fr/infiltration', location.href), data: { localizedContent: {} } })
  let count = 0
  for (const m of Object.values(MISSIONS))
    for (const v of m.variants) {
      const start = initialInfiltrationState(
        missionSetup(groundForMission(selectMission(m.id, 42, v.id))),
      )
      for (const a of INFILTRATION_HATSU)
        for (const config of configurations(a.role)) {
          verify(start, a, config)
          count++
        }
    }
  return count
}
