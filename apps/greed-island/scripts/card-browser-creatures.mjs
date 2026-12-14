import assert from 'node:assert/strict'
import { pressControl } from './card-browser-controls.mjs'

const status = (page) => page.evaluate(() => window.cardAudit.status())

async function push(control) {
  await control.waitFor({ state: 'visible', timeout: 15_000 })
  await pressControl(control)
}

async function reach(page, point) {
  await page.evaluate((point) => window.cardAudit.walk(point), point)
  await page.waitForFunction(
    ({ x, y }) => {
      const position = window.cardAudit.status().position
      return Math.hypot(position.x - x, (position.y - y) / 1.5) <= 0.4
    },
    point,
    { timeout: 35_000 },
  )
}

export async function catchFieldCreature(page, id, step = (point) => reach(page, point)) {
  async function approach(source, label) {
    const prop = (await status(page)).props.find(
      (item) => item.source === source || (item.wild && item.id === source),
    )
    assert.ok(prop, source)
    await step(prop.point)
    await push(page.getByRole('button', { name: new RegExp(label) }))
  }

  if (id === '585') {
    await approach('horse-white', 'Franchir les bulles blanches')
    assert.equal((await status(page)).book.field.fields['créature:585'], undefined)
    const techniques = page.locator('.nen-options')
    if ((await techniques.getAttribute('open')) === null) await push(techniques.locator('summary'))
    await push(techniques.getByRole('button', { name: /^Zetsu\b/ }))
    await approach('horse-white', 'Franchir les bulles blanches')
    assert.equal((await status(page)).book.field.fields['créature:585'], 'rouge')
    await push(techniques.getByRole('button', { name: /^Zetsu\b/ }))
    await approach('horse-red', 'Franchir les bulles rouges')
    await approach('585', 'Saisir le Cheval à bulles')
  } else {
    await approach('697', 'Observer les taches du Lézard mélanine')
    await approach('lizard-mole', 'Presser le grain de beauté')
  }
  assert.ok((await status(page)).book.pending.some((copy) => copy.id === id))
}
