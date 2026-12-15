import assert from 'node:assert/strict'
import { pressControl } from './card-browser-acquisition.mjs'

export const state = (page) => page.evaluate(() => window.cardAudit.status())
export const button = (scope, name) =>
  scope.getByRole('button', { name, exact: typeof name === 'string' })
export const press = async (control) => {
  await control.waitFor({ state: 'visible', timeout: 15_000 })
  await pressControl(control)
}

async function reset(page, fixture) {
  await page.evaluate((data) => window.cardAudit.reset({ id: '', key: 0, ...data }), fixture)
  await page.locator('.exploration-view[aria-busy="false"]').waitFor({ timeout: 35_000 })
}

export async function activities(page) {
  const region = page.getByRole('region', { name: 'Activités liées aux cartes' })
  if (!(await region.isVisible())) await press(button(page, 'Activités du lieu'))
  return region
}

export async function openBook(page) {
  const close = button(page, 'Fermer les actions de terrain')
  if (await close.isVisible()) await press(close)
  await press(button(page, /^Classeur\b/))
  return page.getByRole('dialog', { name: 'Classeur' })
}

async function storeSword(page) {
  const book = await openBook(page)
  await press(
    button(book.locator('.pending-row').filter({ hasText: /^083 ·/ }), 'Ranger en poche imposée'),
  )
  await press(button(book, 'Fermer le classeur'))
}

async function arrive(page, point) {
  await page.evaluate((point) => window.cardAudit.walk(point), point)
  await page.waitForFunction(
    ({ x, y }) => {
      const here = window.cardAudit.status().position
      return Math.hypot(x - here.x, (y - here.y) / 1.5) <= 0.3
    },
    point,
    { polling: 150, timeout: 180_000 },
  )
}

async function waitForTheft(page, id) {
  const { book, message, position } = await state(page)
  assert.equal(book.hex?.id, id, `${message} · ${JSON.stringify(position)}`)
  await page.waitForFunction(() => !window.cardAudit.status().book.hex, undefined, {
    polling: 150,
    timeout: 30_000,
  })
}

export async function antokiba(page) {
  let area = await activities(page)
  await press(button(area, /^Concours de septembre/))
  for (const sign of ['Feuille', 'Pierre', 'Ciseaux', 'Ciseaux', 'Pierre', 'Feuille'])
    await press(button(area, sign))
  await press(button(area, 'Recevoir l’Épée de vérité'))
  const key = (await state(page)).book.quests['083'].rewardKey
  await storeSword(page)
  const book = await openBook(page)
  await press(button(book, 'Poches imposées'))
  await press(button(book, /^083 ·/))
  await press(button(book, 'Déplacer en poche libre'))
  await press(button(book, 'Fermer le classeur'))

  area = await activities(page)
  await press(area.getByText('Les concurrents du concours', { exact: true }))
  await press(button(area, 'Observer les concurrents près de la place'))
  await press(button(area, 'Faire face au Larcin de Motaricke'))
  await waitForTheft(page, '1007')
  assert.ok((await state(page)).book.free.some((card) => card.key === key))

  area = await activities(page)
  const summary = area.getByText('Les concurrents du concours', { exact: true })
  if (!(await summary.evaluate((node) => node.parentElement.open))) await press(summary)
  await press(button(area, 'Faire face au Vol à la tire'))
  await waitForTheft(page, '1006')
  let saved = (await state(page)).book
  assert.ok(!saved.free.some((card) => card.key === key))
  assert.ok(
    saved.rivals['antokiba-voleur'].some((card) => card.key === key && card.rivalPocket === 'free'),
  )
  area = await activities(page)
  const panel = area.getByText('Les concurrents du concours', { exact: true })
  if (!(await panel.evaluate((node) => node.parentElement.open))) await press(panel)
  await press(button(area, 'Réclamer l’Épée de vérité'))
  await storeSword(page)
  saved = (await state(page)).book
  assert.ok(saved.specified.some((card) => card.key === key))
  assert.ok(!saved.rivals['antokiba-voleur'].some((card) => card.key === key))
  console.log(
    'Antokiba · concours, Larcin, Vol à la tire et restitution du même exemplaire vérifiés.',
  )
}

export async function motaricke(page, goToCasino, meet = true) {
  let area = await activities(page)
  if (meet) await press(button(area, 'Rencontrer Motaricke'))
  await press(button(area, 'Demander à Motaricke où il compte jouer'))
  const before = (await state(page)).book.rivals.mot
  const binder = await openBook(page)
  await press(button(binder, 'Poches libres'))
  await press(button(binder.getByRole('region', { name: 'Liste des cartes' }), /^1027/))
  await binder
    .getByRole('region', { name: 'Actions sur la carte' })
    .getByRole('combobox')
    .selectOption('mot')
  await press(button(binder, 'Lancer Pistage'))
  await binder.waitFor({ state: 'hidden' })
  await goToCasino()
  area = await activities(page)
  await press(button(area, 'Parler du Dé du risque avec Motaricke'))
  const after = await state(page)
  assert.equal(after.book.rivalMoves.mot, '21')
  assert.ok(after.book.tracked.includes('mot'))
  assert.deepEqual(after.book.rivals.mot, before)
  assert.ok(after.props.some(({ actor }) => actor === 'mot'))
  await page.reload({ waitUntil: 'domcontentloaded' })
  await press(button(page, /^Reprendre l’exploration/))
  assert.equal((await state(page)).book.rivalMoves.mot, '21')
  console.log('Motaricke · rencontre, Pistage, trajet à Dorias et reprise de sauvegarde vérifiés.')
}

export async function genthru(page, walk) {
  let area = await activities(page)
  await press(button(area, 'Affronter Genthru dans la clairière'))
  const fight = page.getByRole('region', { name: 'Duel contre Genthru' })
  await walk({ x: 153, y: 296 })
  await page.waitForFunction(
    () => document.querySelector('#player-health')?.value < 100,
    undefined,
    { polling: 150, timeout: 30_000 },
  )
  await press(button(fight, 'Quitter le duel'))
  assert.ok(!(await state(page)).book.flags.includes('histoire:genthru'))
  area = await activities(page)
  await press(button(area, 'Affronter Genthru dans la clairière'))
  await walk({ x: 148, y: 296 })
  await page.waitForFunction(
    () => window.cardAudit.status().book.field.fields['genthru:combat'] === 'fosse',
    undefined,
    { polling: 150, timeout: 30_000 },
  )
  const binder = await openBook(page)
  await press(button(binder, 'Poches libres'))
  await press(button(binder.getByRole('region', { name: 'Liste des cartes' }), /^25008/))
  await press(button(binder, 'Gain · Matérialiser'))
  await press(button(binder, 'Fermer le classeur'))
  await press(button(page, /Actionner la corde · Faire tomber le gros rocher/))
  await page.waitForFunction(
    () => window.cardAudit.status().book.flags.includes('histoire:genthru'),
    undefined,
    { polling: 150 },
  )
  assert.match(await fight.getByRole('status').textContent(), /Genthru est vaincu/)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await press(button(page, /^Reprendre l’exploration/))
  assert.equal(
    (await state(page)).book.flags.filter((flag) => flag === 'histoire:genthru').length,
    1,
  )
  console.log(
    'Genthru · abandon, reprise, poursuite, chute du rocher et victoire persistée vérifiés.',
  )
}

export async function verifyIslandScenes(page, { book, points }, selection) {
  if (selection.has('island-scenes') || selection.has('antokiba-spells')) {
    await reset(page, { site: '33', book: structuredClone(book) })
    await antokiba(page)
  }
  if (selection.has('island-scenes') || selection.has('motaricke-agenda')) {
    const draft = structuredClone(book)
    draft.free.push({ id: '1027', key: ++draft.serial })
    await reset(page, { site: '50', book: draft })
    await motaricke(page, () => arrive(page, points['57']))
  }
  if (selection.has('island-scenes') || selection.has('genthru-duel')) {
    const draft = structuredClone(book)
    draft.flags.push('histoire:littoral')
    draft.free.push({ id: '25008', key: ++draft.serial })
    await reset(page, { site: '80', book: draft })
    await genthru(page, (point) => arrive(page, point))
  }
}
