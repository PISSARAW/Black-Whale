import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { acquireInBrowser, pressControl } from './card-browser-acquisition.mjs'
import { verifyFreshQuestExpedition, verifyQuestsInBrowser } from './card-browser-quests.mjs'
import { verifyRazorRoom } from './card-browser-razor-room.mjs'
import { verifyFreshRazorGym } from './card-browser-razor-gym.mjs'
import { verifyExpansion, verifyExpansionControls } from './card-browser-expansion.mjs'
import { verifyFreshScenes } from './card-browser-fresh-scenes.mjs'
import { verifyFreshRivals } from './card-browser-rivals.mjs'
import { verifyIslandScenes } from './card-browser-island-scenes.mjs'
import { verifyOutcome } from './card-play-fixtures.mjs'

const fixtures = JSON.parse(
  readFileSync(process.env.GREED_CARD_FIXTURES ?? '/tmp/greed-browser-cards.json', 'utf8'),
)
const base = process.env.GREED_CARD_URL ?? 'http://127.0.0.1:3161'
const browser = await chromium.launch({
  executablePath: process.env.GREED_CHROMIUM,
  args: [
    '--enable-webgl',
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})

async function status(page) {
  return page.evaluate(() => window.cardAudit.status())
}

async function focus(page, key) {
  await page.evaluate((value) => window.cardAudit.focus(value), key)
}

async function render(page) {
  await page.waitForFunction(
    () => {
      const canvas = document.querySelector('.exploration-view canvas, .sector-view canvas')
      return canvas?.getContext('webgl2')?.drawingBufferWidth > 0
    },
    undefined,
    { timeout: 8000 },
  )
}

function panel(page) {
  return page.getByRole('region', { name: 'Actions sur le terrain', exact: true })
}

async function selectPocket(page, key) {
  if (!(await panel(page).isVisible()))
    await pressControl(page.getByRole('button', { name: /^Cartes en main/ }))
  await panel(page).getByLabel('Carte ou objet').selectOption(String(key))
}

async function closePanel(page) {
  if (await panel(page).isVisible())
    await pressControl(panel(page).getByRole('button', { name: 'Fermer les actions de terrain' }))
}

async function useNearby(page, prop) {
  assert.ok(prop, 'Objet absent de la scène')
  await focus(page, prop.key)
  await pressControl(page.locator('.field-buttons .field-object').first())
}

async function gain(page, spec) {
  await selectPocket(page, spec.key)
  await pressControl(panel(page).getByRole('button', { name: /^Gain · Matérialiser/ }))
  await closePanel(page)
  const { book } = await status(page)
  assert.ok(
    book.material.some(({ key, id }) => key === spec.key && id === spec.id),
    'Gain en interface',
  )
}

async function present(page, spec) {
  for (const key of spec.present ?? []) {
    await selectPocket(page, key)
    await pressControl(
      panel(page).getByRole('button', { name: /Présenter.*carte|Montrer.*carte/i }),
    )
    await closePanel(page)
  }
}

async function applyForm(page, spec) {
  const form = page.locator('.field-controls form')
  if (!(await form.isVisible())) return
  const values = [spec.target, spec.detail]
  for (const [index, value] of values.entries()) {
    const control = form.locator(`[name="${index}"]`)
    if (value === undefined || !(await control.count())) continue
    const type = await control.evaluate((element) => element.tagName)
    if (type === 'SELECT') await control.selectOption(value)
    else await control.fill(value)
  }
  await pressControl(form.getByRole('button', { name: 'Appliquer', exact: true }))
}

function materialInScene(props, spec) {
  return props.find((prop) => prop.key === spec.key || prop.materialKey === spec.key)
}

async function selectMaterialTargets(page, spec) {
  if (spec.targetKeys)
    for (const key of spec.targetKeys) {
      const live = (await status(page)).props
      await useNearby(
        page,
        live.find((item) => item.key === key || item.copyKey === key),
      )
    }
  const choice = (await status(page)).props.find((prop) => prop.choice?.value === spec.target)
  if (choice?.choice) await useNearby(page, choice)
}

async function useMaterial(page, spec) {
  if (spec.id === '003') await page.evaluate(() => window.cardAudit.readyForWater())
  let { props } = await status(page)
  const source = materialInScene(props, spec)
  if (spec.site && !['002', '057'].includes(spec.id) && source) {
    await useNearby(page, source)
    await page.waitForFunction((site) => window.cardAudit.status().sector === site, spec.site)
    await render(page)
    ;({ props } = await status(page))
  }
  const object = materialInScene(props, spec)
  if (spec.equip) {
    await useNearby(page, object)
    assert.ok((await status(page)).book.equipped.includes(spec.id), 'Équipement non porté')
    if (spec.equipOnly) return
  }
  if (spec.id === '097') {
    await focus(page, object.key)
    await pressControl(page.getByRole('button', { name: /Échelle de la photo/ }))
  }
  await useNearby(page, object)
  await applyForm(page, spec)
  await selectMaterialTargets(page, spec)
}

async function verify(page, spec) {
  const live = await status(page)
  const { book, cue, message, site } = live
  const item = book.material.find(({ key }) => key === spec.key)
  assert.ok(cue && !['book', 'gain'].includes(cue.kind), `Aucun effet appliqué · ${message}`)
  if (spec.id === '027') assert.equal(site, spec.target, 'La visite débloquée doit s’ouvrir')
  else if (spec.id === '002')
    assert.ok(book.field.fields['grotte-mer'], 'La grotte doit changer de configuration')
  else verifyOutcome({ book, context: { site }, cues: [cue] }, spec.id, item)
  const firstJob = book.field.jobs.find(({ key }) => key === spec.key)
  if (spec.finish && firstJob) {
    await useNearby(page, materialInScene(live.props, spec))
    assert.ok(
      !(await status(page)).book.field.jobs.some(
        ({ key, event }) => key === firstJob.key && event === firstJob.event,
      ),
      'Échéance non réglée',
    )
  }
}

async function lottery(page, spec) {
  const draft = structuredClone(spec)
  const copy = draft.book.free.find(({ key }) => key === spec.key)
  copy.id = '1032'
  delete draft.book.luck
  await page.evaluate((fixture) => window.cardAudit.reset(fixture), draft)
  await render(page)
  await selectPocket(page, spec.key)
  await page.evaluate((roll) => {
    window.cardAudit.random = Math.random
    Math.random = () => roll
  }, spec.roll)
  try {
    await pressControl(panel(page).getByRole('button', { name: /Lancer Loterie/ }))
  } finally {
    await page.evaluate(() => {
      Math.random = window.cardAudit.random
    })
  }
  assert.ok(
    (await status(page)).book.free.some(({ key, id }) => key === spec.key && id === spec.id),
    'La Loterie doit remplacer le sort par la carte',
  )
  await page.evaluate((luck) => window.cardAudit.setLuck(luck), spec.book.luck)
}

async function verifySalon() {
  async function send(input) {
    const response = await fetch(new URL('/competition', base), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    })
    return { status: response.status, state: await response.json() }
  }
  const created = await send({ action: 'create', name: 'Alice', cards: 98 })
  assert.equal(created.status, 200, created.state.message)
  const { code, player } = created.state
  const joined = await send({ action: 'join', name: 'Basile', code, cards: 25 })
  assert.equal(joined.status, 200, joined.state.message)
  assert.notEqual(joined.state.player, player)
  const announced = await send({ action: 'status', code, player, cards: 99 })
  const spectator = await send({ action: 'status', code, player: joined.state.player, cards: 25 })
  assert.equal(spectator.state.startsAt, announced.state.startsAt)
  assert.ok(announced.state.startsAt - announced.state.now >= 599_000)
  assert.equal(spectator.state.ranking.find(({ self }) => self).name, 'Basile')
  assert.equal(spectator.state.ranking[0].cards, 99)
  assert.equal((await send({ action: 'answer', code, player, index: 0, option: 0 })).status, 409)
  console.log('Salon · deux sessions, classement partagé et annonce simultanée vérifiés.')
}

async function verifyQuestSites(page) {
  const spec = structuredClone(fixtures.find(({ id }) => id === '001'))
  spec.book.free = []
  spec.book.specified = []
  spec.book.pending = []
  spec.book.quests = {}
  spec.book.shopPurchases = { 39: 49 }
  spec.book.jenny = 20_000
  await page.evaluate((fixture) => window.cardAudit.reset(fixture), spec)

  const activities = page.getByRole('region', { name: 'Activités liées aux cartes' })
  async function visit(site) {
    await closePanel(page)
    await page.evaluate((entry) => window.cardAudit.enter(entry), site)
    await pressControl(page.getByRole('button', { name: 'Activités du lieu' }))
  }
  async function click(name) {
    await pressControl(activities.getByRole('button', { name, exact: true }))
  }
  async function quest(id) {
    await pressControl(activities.locator('summary').filter({ hasText: new RegExp(`^${id} ·`) }))
  }
  await visit('94')
  await quest('001')
  await click('Commencer')
  await click('Consigner l’indice de l’ancien')
  await visit('93')
  await quest('001')
  await click('Examiner les repères sur le terrain')
  await useNearby(
    page,
    (await status(page)).props.find(({ key }) => key === -40_011),
  )
  await pressControl(page.getByRole('button', { name: 'Activités du lieu' }))
  if (!(await activities.getByRole('button', { name: 'Convertir le seuil du Jardin' }).isVisible()))
    await quest('001')
  await click('Convertir le seuil du Jardin')
  await click('Convertir la récompense')
  assert.ok((await status(page)).book.pending.some(({ id }) => id === '001'))

  await visit('39')
  await pressControl(activities.locator('summary').filter({ hasText: /^Boutique d’échange$/ }))
  await click('Une ration · 100 J')
  await activities.getByLabel('Cartes imposées de rang B').selectOption('021')
  await pressControl(activities.getByRole('button', { name: /Acheter · 5/ }))
  assert.ok((await status(page)).book.pending.some(({ id }) => id === '021'))

  await visit('57')
  await page.evaluate(() => window.cardAudit.setLuck('star'))
  await click('Jouer · 079 · Diamant arc-en-ciel · 50 J')
  assert.ok((await status(page)).book.pending.some(({ id }) => id === '079'))
  console.log(
    'Interface · quête 001 avec repère 3D, achat de rang B et machine du diamant vérifiés.',
  )
}

const selected = new Set(process.argv.slice(2))
const islandScenes = ['island-scenes', 'antokiba-spells', 'motaricke-agenda', 'genthru-duel'].some(
  (tag) => selected.has(tag),
)
try {
  if (!selected.size || selected.has('110')) await verifySalon()
  if (!selected.size || selected.has('002') || selected.has('razor-room'))
    await verifyRazorRoom(
      browser,
      base,
      fixtures.find(({ id }) => id === '002'),
    )
  if (!(selected.size === 1 && selected.has('razor-room'))) {
    const storageState = selected.has('quests-fresh') ? process.env.GREED_QUEST_SAVE : undefined
    const page = await browser.newPage({ viewport: { width: 900, height: 660 }, storageState })
    // Preserve real WebGL frames while limiting software-rendering load in headless CI.
    if (
      !['quests-fresh', 'scenes-fresh', 'rivals-fresh', 'expansion-fresh', 'razor-gym-fresh'].some(
        (tag) => selected.has(tag),
      ) &&
      !islandScenes
    )
      await page.addInitScript(() => {
        window.requestAnimationFrame = (callback) =>
          setTimeout(() => callback(performance.now()), 125)
        window.cancelAnimationFrame = (frame) => clearTimeout(frame)
      })
    page.on('pageerror', (error) => console.error(`Erreur navigateur · ${error.message}`))
    page.setDefaultTimeout(8500)
    await page.goto(base, { timeout: 35_000, waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => Boolean(window.cardAudit), undefined, {
      polling: 250,
      timeout: 75_000,
    })
    if (!selected.size || selected.has('quests')) await verifyQuestSites(page)
    if (selected.has('razor-gym-fresh')) await verifyFreshRazorGym(page)
    else if (selected.has('expansion-controls')) await verifyExpansionControls(page)
    else if (selected.has('expansion-fresh')) await verifyExpansion(page)
    else if (selected.has('rivals-fresh')) await verifyFreshRivals(page)
    else if (selected.has('scenes-fresh')) await verifyFreshScenes(page)
    else if (selected.has('quests-fresh')) await verifyFreshQuestExpedition(page)
    else if (islandScenes) {
      if (selected.has('711')) await verifyCards(page, new Set(['711']))
      await verifyIslandScenes(
        page,
        JSON.parse(readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8')),
        selected,
      )
    } else if (selected.has('quests-all')) await verifyQuestsInBrowser(page, selected)
    else await verifyCards(page, selected)
  }
} finally {
  await browser.close()
}

async function verifyCards(page, selected) {
  const failures = []
  for (const data of fixtures.filter(({ id }) => !selected.size || selected.has(id))) {
    const spec = { ...data }
    try {
      if (spec.route !== 'lottery' && !process.env.GREED_ONLY_USE)
        spec.key = await acquireInBrowser(page, spec, { status, render, useNearby })
      else if (spec.route === 'lottery' && !process.env.GREED_ONLY_USE) await lottery(page, spec)
      else {
        await page.evaluate((fixture) => window.cardAudit.reset(fixture), spec)
        await render(page)
      }
      await gain(page, spec)
      if (spec.id === '102') await page.evaluate(() => window.cardAudit.openVoucherSlot())
      await present(page, spec)
      await useMaterial(page, spec)
      await verify(page, spec)
      console.log(`OK\t${spec.id}\t${spec.name}`)
    } catch (error) {
      const current = await status(page)
      failures.push(spec.id)
      const ui = await page.evaluate(() => ({
        dialogs: [...document.querySelectorAll('dialog[open]')].map((dialog) =>
          dialog.getAttribute('aria-labelledby'),
        ),
        controls: [...document.querySelectorAll('.field-toggle')].map((button) => ({
          label: button.textContent.trim(),
          visible: Boolean(button.getClientRects().length),
        })),
      }))
      console.error(JSON.stringify(ui))
      console.error(
        `ÉCHEC\t${spec.id}\t${error.message.split('\n').filter(Boolean).slice(0, 5).join(' ')} · ${current.message} · ${current.sector ?? current.site ?? 'île'}`,
      )
    }
  }
  assert.deepEqual(failures, [])
}
