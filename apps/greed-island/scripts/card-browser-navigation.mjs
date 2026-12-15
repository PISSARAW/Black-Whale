import assert from 'node:assert/strict'
const status = (page) => page.evaluate(() => window.cardAudit.status())
const drawer = (page) => page.getByRole('dialog', { name: 'Classeur' })
const activities = (page) => page.getByRole('region', { name: 'Activités liées aux cartes' })
const exactButton = (scope, name) => scope.getByRole('button', { name, exact: true })
const questTitle = (id) => new RegExp(`^${id} ·`)

async function activate(control) {
  await control.waitFor({ state: 'visible' })
  if (process.env.GREED_QUEST_POINTER) {
    await control.click()
  } else {
    await control.evaluate((element) => {
      if (
        !(element instanceof HTMLElement) ||
        !element.getClientRects().length ||
        (element instanceof HTMLButtonElement && element.disabled)
      )
        throw new Error('Contrôle indisponible')
      element.click()
    })
  }
}

async function closeActivities(page) {
  const close = exactButton(page, 'Fermer les actions de terrain')
  if (await close.isVisible()) await activate(close)
}

async function openBook(page) {
  await closeActivities(page)
  await activate(page.getByRole('button', { name: /^Classeur\b/ }))
  await drawer(page).waitFor({ state: 'visible' })
  return drawer(page)
}

async function closeBook(page) {
  const book = drawer(page)
  if (await book.isVisible()) await activate(exactButton(book, 'Fermer le classeur'))
  await book.waitFor({ state: 'hidden' })
}

async function navigate(page, id, { site, onFoot = false }) {
  if ((await status(page)).site === site) return
  const book = await openBook(page)
  await activate(exactButton(book, 'Carnet de terrain'))
  const summary = book.locator('summary').filter({ hasText: /^Quêtes des cartes/ })
  if (!(await summary.evaluate((node) => node.parentElement.open))) await activate(summary)
  await book.getByRole('checkbox', { name: 'En cours uniquement' }).uncheck()
  await book.getByRole('searchbox', { name: 'Rechercher une carte' }).fill(id)
  const entry = book.getByRole('listitem').filter({ hasText: questTitle(id) })
  await activate(entry.getByRole('button'))
  await book.waitFor({ state: 'hidden' })
  if (onFoot) {
    const reached = await waitForArrival(page, site)
    if (reached.entrance !== site || reached.site === site) return false
    await enterFromIsland(page, site)
    return true
  }
  await page.evaluate(() => window.cardAudit.arriveAtWaypoint())
  if ((await status(page)).entrance === site) await enterFromIsland(page, site)
  const after = await status(page)
  assert.equal(
    after.site,
    site,
    `L’indication du carnet n’ouvre pas le lieu ${site} (détecté : ${after.site ?? 'aucun'})`,
  )
}

async function enterFromIsland(page, site) {
  const outside = await status(page)
  assert.equal(
    outside.sector,
    undefined,
    `Le carnet doit laisser le joueur sur l’île devant ${site}.`,
  )
  assert.equal(outside.entrance, site)
  await activate(page.locator('.island-panel').getByRole('button', { name: /^Entrer ·/ }))
  const inside = await status(page)
  assert.equal(inside.sector, site)
  assert.equal(inside.entrance, site, 'Le point de retour doit rester au seuil sur l’île.')
}

async function waitForArrival(page, site) {
  const started = Date.now()
  let last = await status(page)
  let lastMotion = started
  while (true) {
    assert.equal(
      last.sector,
      undefined,
      `Le carnet a ouvert directement le secteur ${last.sector}.`,
    )
    if (last.site === site || last.entrance === site) return last
    if (Date.now() - started > 480_000 || Date.now() - lastMotion > 30_000) {
      throw new Error(
        `Trajet vers ${site} interrompu à ${last.position.x.toFixed(2)}, ${last.position.y.toFixed(2)} · ${last.notice || last.site || 'aucun lieu'}`,
      )
    }
    await new Promise((resolve) => setTimeout(resolve, 300))
    const next = await status(page)
    if (Math.hypot(next.position.x - last.position.x, next.position.y - last.position.y) > 0.001)
      lastMotion = Date.now()
    last = next
  }
}

async function openActivities(page) {
  if (!(await activities(page).isVisible())) {
    await activate(exactButton(page, 'Activités du lieu'))
    await activities(page).waitFor({ state: 'visible' })
  }
  return activities(page)
}

async function openQuest(page, id) {
  const area = await openActivities(page)
  const summary = area
    .getByRole('region', { name: 'Quêtes du lieu' })
    .locator('summary')
    .filter({ hasText: questTitle(id) })
  const details = summary.locator('..')
  if (!(await details.evaluate((node) => node.open))) await activate(summary)
  return details
}

async function selectFreeCard(page, id) {
  const book = await openBook(page)
  await activate(exactButton(book, 'Poches libres'))
  await activate(
    book
      .getByRole('region', { name: 'Liste des cartes' })
      .getByRole('button', { name: new RegExp(`^${id}\\s*`) }),
  )
  return book
}

async function materialize(page, id, { equip = false, roll = false } = {}) {
  const book = await selectFreeCard(page, id)
  await activate(exactButton(book, 'Gain · Matérialiser'))
  if (equip) await activate(exactButton(book, 'Équiper'))
  if (roll) {
    await page.evaluate(() => {
      window.cardAudit.originalRandom = Math.random
      Math.random = () => 0.5
    })
    try {
      await activate(book.getByRole('button', { name: /Lancer le dé/ }))
    } finally {
      await page.evaluate(() => {
        Math.random = window.cardAudit.originalRandom
      })
    }
    assert.equal(
      (await status(page)).book.luck,
      'star',
      'Le Dé du risque doit affecter le prochain tirage',
    )
  }
  await closeBook(page)
}

async function fly(page, id, { destination, name }) {
  const book = await selectFreeCard(page, id)
  const actions = book.getByRole('region', { name: 'Actions sur la carte' })
  await actions.getByRole('combobox').selectOption(destination)
  await activate(exactButton(book, `Lancer ${name}`))
  assert.ok(
    !(await status(page)).book.free.some((copy) => copy.id === id),
    `Le sort ${id} doit être consommé`,
  )
  await closeBook(page)
}

export {
  status,
  activities,
  exactButton,
  questTitle,
  activate,
  openBook,
  closeBook,
  navigate,
  openActivities,
  openQuest,
  materialize,
  fly,
}
