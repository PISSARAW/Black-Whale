import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { acquireInBrowser, pressControl } from './card-browser-acquisition.mjs'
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

const selected = new Set(process.argv.slice(2))
const page = await browser.newPage({ viewport: { width: 900, height: 660 } })
// Preserve real WebGL frames while limiting software-rendering load in headless CI.
await page.addInitScript(() => {
  window.requestAnimationFrame = (callback) => setTimeout(() => callback(performance.now()), 125)
  window.cancelAnimationFrame = (frame) => clearTimeout(frame)
})
page.setDefaultTimeout(5500)
await page.goto(base, { timeout: 35_000, waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => Boolean(window.cardAudit), undefined, { timeout: 35_000 })
const failures = []
try {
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
      console.error(
        `ÉCHEC\t${spec.id}\t${error.message.split('\n').filter(Boolean).slice(0, 5).join(' ')} · ${current.message} · ${current.sector ?? current.site ?? 'île'}`,
      )
    }
  }
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
}
