const ineffective = new Set()
import { mount, unmount, flushSync } from 'svelte'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { createFight, beginFight, performAuraAttack } from '@black-whale/clash/engine'
import { performArsenalAction } from '@black-whale/clash/arsenalExecution'
import { arsenalOptions, validArsenalCommand } from '@black-whale/clash/retrospectiveArsenal'
import Panel from '$lib/components/fighting/FightRetrospectiveArsenal.svelte'
const resources =
  'cameras hostages corpses animals birds plants objects flutes needles rooms devices writing spirits people musse-history paper documents maps'.split(
    ' ',
  )
function run(state, side, command) {
  if (!validArsenalCommand(command)) throw Error('Invalid command ' + JSON.stringify(command))
  const next = performArsenalAction({ state, side, command }, performAuraAttack)
  if (command.action === 'guardian-answer') {
    const inReach = Math.abs(state.player.x - state.opponent.x) <= 6
    const warned = command.target === 'lie' && inReach && state[side].id !== 'benjamin'
    if (!!next[side].guardianWarnings !== warned)
      throw Error('Incorrect guardian warning for ' + state[side].id)
  } else if (next === state) ineffective.add(state[side].id + ' ' + command.action)
  if (!Number.isFinite(next[side].aura) || next[side].aura < 0)
    throw Error('Invalid aura ' + command.action)
  return next
}
function validateSelection(selected, side, command) {
  if (selected?.side !== side || JSON.stringify(selected.command) !== JSON.stringify(command))
    throw Error('Wrong command ' + command.action)
}

function exercise(state, paused) {
  let count = 0
  const log = []
  const app = mount(Panel, {
    target: document.body,
    props: { state, language: 'fr', paused, onUse: (side, command) => log.push({ side, command }) },
  })
  flushSync()
  for (const section of document.querySelectorAll('section.arsenal')) {
    const side = section.querySelector('strong').textContent.trim().startsWith('P1')
      ? 'player'
      : 'opponent'
    const choices = arsenalOptions(state, side)
    const buttons = [...section.querySelectorAll(':scope > button[title]')]
    if (buttons.length !== choices.length) throw Error(state[side].id + ' missing command')
    for (const [index, button] of buttons.entries()) {
      const { command, ready } = choices[index]
      if (button.disabled !== (paused || !ready)) throw Error(command.action + ' gate')
      button.click()
      flushSync()
      const selected = log.pop()
      if (button.disabled && selected) throw Error('Disabled command')
      if (!button.disabled) {
        validateSelection(selected, side, command)
        run(state, side, selected.command)
      }
      count++
    }
  }
  unmount(app)
  return count
}
export function fightChecks() {
  let count = 0
  for (const [i, { id }] of FIGHTING_ROSTER.entries())
    for (const mode of ['duel', 'scenario']) {
      const preparation = {
        mode,
        resources: mode === 'duel' ? [] : resources,
        cohorts: mode === 'duel' ? [] : ['player', 'opponent'],
      }
      const base = beginFight(
        createFight(id, FIGHTING_ROSTER[(i + 1) % FIGHTING_ROSTER.length].id, {
          mode: 'versus-local',
          environment: { preparation },
        }),
      )
      for (const x of [25, 49]) {
        const state = {
          ...base,
          player: { ...base.player, x, aura: 100 },
          opponent: { ...base.opponent, x: 100 - x, aura: 100 },
        }
        count += exercise(state, false) + exercise(state, true)
      }
    }
  if (ineffective.size) throw Error([...ineffective].join('|'))
  if (!count) throw Error('Missing arsenal')
  return count
}
