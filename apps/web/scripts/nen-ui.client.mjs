import { fightChecks } from './nen-fight.client.mjs'
import { strategyChecks } from './nen-strategy.client.mjs'
import { investigationChecks } from './nen-case.client.mjs'
import { huntChecks } from './nen-hunt.client.mjs'
import { infiltrationChecks } from './nen-infiltration.client.mjs'
import { siteChecks } from './nen-site.client.mjs'
import { mount, unmount, flushSync } from 'svelte'
import { page } from '$app/stores'
import Wheel from '$lib/nen/AbilityActionWheel.svelte'
import { ABILITY_PRESENTATIONS } from '$lib/nen/abilityPresentations.gen'
import {
  tourSupportsAbility,
  tourCommandFor,
  tourAbilitySurfaceAdapter,
} from '$lib/tour/abilitySurface'
const reasons = {
  unsupported: 'unsupported',
  targetRequired: 'target',
  inRequired: 'in',
  nothingHeld: 'empty',
}
const target = document.body
function canExecute(entry, surface) {
  return entry.visibility === 'available' && (surface?.availability(entry.id).executable ?? true)
}
function verifyWheel(presentation, surface) {
  const selected = [],
    sent = []
  const app = mount(Wheel, {
    target,
    props: {
      presentation,
      selected: null,
      onSelect: (id) => selected.push(id),
      onDispatch: (id) => sent.push(id),
      availability: surface?.availability,
    },
  })
  flushSync()
  const visible = presentation.actions.filter((a) => a.entry.visibility !== 'hidden')
  const buttons = target.querySelectorAll('button')
  if (buttons.length !== visible.length) throw Error(presentation.abilityId + ' missing commands')
  for (const [index, button] of buttons.entries()) {
    const { entry } = visible[index]
    const allowed = canExecute(entry, surface)
    if (button.dataset.actionId !== entry.id || button.ariaDisabled !== String(!allowed))
      throw Error(entry.id + ' incorrect state')
    button.click()
    flushSync()
    if (selected.pop() !== entry.id || sent.pop() !== (allowed ? entry.id : undefined))
      throw Error(entry.id + ' incorrect dispatch')
  }
  unmount(app)
  return buttons.length
}
function tour(presentation, mask) {
  const log = []
  const options = {
    presentation,
    reasons,
    name: 'test',
    owner: 'test',
    reducedMotion: true,
    targetId: mask & 1 ? 'room' : null,
    bodyTargetId: mask & 2 ? 'person' : null,
    bodyRefusal: mask & 4 ? 'refused' : null,
    concealed: !!(mask & 8),
    bodyHolds: mask & 16 ? 1 : 0,
    worldHolds: mask & 32 ? 1 : 0,
    execute: (cmd) => log.push(cmd),
  }
  const surface = tourAbilitySurfaceAdapter(options)
  const count = verifyWheel(presentation, surface)
  for (const { entry } of presentation.actions) {
    const command = tourCommandFor(presentation.abilityId, entry.id)
    const expected = surface.availability(entry.id).executable ? command : undefined
    surface.dispatch(entry.id)
    if (log.pop() !== expected) throw Error(entry.id + ' incorrect command')
  }
  return count
}
import Facts from '$lib/nen/ScenarioFacts.svelte'
const abilities = ABILITY_PRESENTATIONS.map((p) => ({ id: p.abilityId }))
function checkForm(input) {
  const url = new URL(input.url)
  page.set({ url, data: { localizedContent: {} } })
  const props = { ...input, abilities }
  const form = document.createElement('form')
  target.append(form)
  const editor = mount(Facts, { target: form, props })
  flushSync()
  const values = new FormData(form)
  if (!form.checkValidity()) throw Error(input.action + ' invalid form')
  unmount(editor)
  const confirm = mount(Facts, { target: form, props: { ...props, hidden: true } })
  flushSync()
  const hidden = new FormData(form)
  if ([...values].length !== [...hidden].length) throw Error('Missing fields')
  for (const [key, value] of hidden) {
    if (value !== values.get(key) || value !== (url.searchParams.get(key) ?? ''))
      throw Error(
        input.ability + '/' + input.action + ' ' + key + ' ' + value + ' vs ' + values.get(key),
      )
  }
  unmount(confirm)
  form.remove()
}
window.checkNen = (forms) => {
  if (ABILITY_PRESENTATIONS.length !== 85) throw Error('Missing ability')
  let catalogue = 0,
    visit = 0
  for (const lang of ['fr', 'en']) {
    page.set({
      url: new URL('https://example.test/' + lang + '/tour'),
      data: { localizedContent: {} },
    })
    for (const p of ABILITY_PRESENTATIONS) {
      catalogue += verifyWheel(p)
      if (tourSupportsAbility(p.abilityId))
        for (let mask = 0; mask < 64; mask++) visit += tour(p, mask)
    }
  }
  const errors = new Set()
  for (const input of forms)
    try {
      checkForm(input)
    } catch (e) {
      errors.add(e.message)
    }
  if (errors.size) throw Error([...errors].join('|'))
  return {
    fighting: fightChecks(),
    strategy: strategyChecks(),
    catalogue,
    visit,
    forms: forms.length,
    investigation: investigationChecks(),
    site: siteChecks(),
    hunt: huntChecks(),
    infiltration: infiltrationChecks(),
  }
}
