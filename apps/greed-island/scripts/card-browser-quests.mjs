import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { saveQuestCheckpoint } from './card-browser-checkpoint.mjs'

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

async function navigate(page, id, site, onFoot = false) {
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

async function materialize(page, id, equip = false, roll = false) {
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

async function fly(page, id, destination, name) {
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

async function specialQuest(page, quest, onFoot = false) {
  const site = quest.steps[0].site
  await navigate(page, quest.id, site, onFoot)
  if (quest.id === '079') {
    await materialize(page, '025', false, true)
    const area = await openActivities(page)
    await activate(exactButton(area, 'Jouer · 079 · Diamant arc-en-ciel · 50 J'))
  } else {
    const area = await openActivities(page)
    await activate(area.getByRole('button', { name: /^Concours de septembre/ }))
    for (const sign of ['Feuille', 'Pierre', 'Ciseaux', 'Ciseaux', 'Pierre', 'Feuille'])
      await activate(exactButton(area, sign))
    await activate(exactButton(area, 'Recevoir l’Épée de vérité'))
  }
}

async function runSteps(page, quest) {
  await navigate(page, quest.id, quest.steps[0].site)
  const initial = await openQuest(page, quest.id)
  await activate(exactButton(initial, 'Commencer'))

  for (const [index, step] of quest.steps.entries()) {
    try {
      await navigate(page, quest.id, step.site)
      let details = await openQuest(page, quest.id)
      await details.getByText(`Étape ${index + 1}/${quest.steps.length}`, { exact: true }).waitFor()
      if (step.kind === 'choice') {
        const name = step.options.find(({ correct }) => correct).label
        if (quest.id === '001') {
          await activate(exactButton(details, 'Examiner les repères sur le terrain'))
          const option = step.options.findIndex(({ correct }) => correct)
          const key = -40_000 - Number(quest.id) * 10 - option
          assert.ok((await status(page)).props.some((prop) => prop.key === key))
          await page.evaluate((value) => window.cardAudit.focus(value), key)
          await activate(page.getByRole('button', { name: /^Interagir · Suivre à pas lents/ }))
          await page.evaluate(() => window.cardAudit.focus())
        } else await activate(exactButton(details, name))
        if (quest.id === '041' && index === 1) {
          await activate(exactButton(activities(page), 'Rencontrer Latarza'))
          await fly(page, '1039', '18', 'Accompagnement')
          assert.equal((await status(page)).book.rivalMoves.lat, '18')
        }
      } else if (step.kind === 'wait') {
        await activate(
          details.getByRole('button', { name: /^(Attendre ·|Constater le résultat$)/ }),
        )
      } else if (step.kind === 'action') {
        if (step.proof?.id) {
          await materialize(page, step.proof.id, step.proof.form === 'equipped')
          details = await openQuest(page, quest.id)
        }
        const wait = exactButton(details, 'Attendre le lever du soleil')
        if (await wait.isVisible()) await activate(wait)
        await activate(exactButton(details, step.label))
        if (quest.id === '041' && index === 2) await fly(page, '1009', '13', 'Retour')
      } else assert.fail(`Étape non prise en charge : ${step.kind}`)
      const result = await status(page)
      assert.equal(
        result.book.quests[quest.id]?.index,
        index + 1,
        result.message || 'Étape non validée',
      )
    } catch (error) {
      throw new Error(`étape ${index + 1}, lieu ${step.site} · ${error.message}`, { cause: error })
    }
  }

  const details = await openQuest(page, quest.id)
  await activate(exactButton(details, 'Convertir la récompense'))
}

async function storeReward(page, id) {
  const current = await status(page)
  const pending = current.book.pending.find((copy) => copy.id === id)
  assert.ok(pending, `Récompense absente des cartes en main · ${current.message}`)
  assert.equal(pending.key, current.book.quests[id]?.rewardKey)
  assert.ok(
    current.props.some((prop) => prop.key === pending.key),
    'La récompense ne figure pas dans le décor',
  )
  const book = await openBook(page)
  const row = book.locator('.pending-row').filter({ hasText: questTitle(id) })
  await activate(exactButton(row, 'Ranger en poche imposée'))
  await activate(exactButton(book, 'Poches imposées'))
  const filled = book.getByRole('button', { name: questTitle(id) })
  await filled.waitFor({ state: 'visible' })
  assert.doesNotMatch(await filled.getAttribute('aria-label'), /poche vide/)
  const after = await status(page)
  assert.ok(
    after.book.specified.some(
      (copy) => copy.id === id && copy.key === pending.key && !copy.original,
    ),
    'La poche imposée doit contenir l’exemplaire authentique gagné',
  )
  assert.ok(!after.book.pending.some((copy) => copy.key === pending.key))
  await closeBook(page)
}

function initialBook(base, quest) {
  const book = structuredClone(base)
  book.jenny = 20_000
  const cards = quest.steps.flatMap((step) => (step.proof?.id ? [step.proof.id] : []))
  if (quest.id === '079') cards.push('025')
  if (quest.id === '041') {
    cards.push('1039', '1009')
    book.visited = ['13', '18']
  }
  for (const id of new Set(cards)) book.free.push({ id, key: ++book.serial })
  return book
}

export async function verifyQuestsInBrowser(page, selection) {
  const { book, quests } = JSON.parse(readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8'))
  assert.equal(quests.length, 91)
  const only = [...selection].filter((id) => /^\d{3}$/.test(id))
  const selected = only.length ? quests.filter(({ id }) => only.includes(id)) : quests
  if (only.length) assert.equal(selected.length, only.length)
  const failures = []
  for (const quest of selected) {
    try {
      await closeBook(page)
      await page.evaluate((fixture) => window.cardAudit.reset(fixture), {
        id: quest.id,
        key: 0,
        book: initialBook(book, quest),
      })
      if (['slots', 'contest'].includes(quest.steps[0].kind)) await specialQuest(page, quest)
      else await runSteps(page, quest)
      await storeReward(page, quest.id)
      console.log(`QUÊTE OK\t${quest.id}\t${quest.steps.length} étape(s) · poche imposée`)
    } catch (error) {
      failures.push(quest.id)
      const current = await status(page)
      console.error(
        `QUÊTE ÉCHEC\t${quest.id}\t${error.message.split('\n').filter(Boolean).slice(0, 18).join(' ')} · ${current.message} · lieu ${current.site ?? 'aucun'}`,
      )
    }
  }
  console.log(
    `Quêtes rangées dans le classeur : ${selected.length - failures.length}/${selected.length}`,
  )
  assert.deepEqual(failures, [], 'Quêtes bloquées en jeu')
}

async function storePendingInBook(page, pocket, wanted) {
  const book = await openBook(page)
  const pending = (await status(page)).book.pending.filter(({ id }) => wanted.has(id))
  for (const { id } of pending) {
    const row = book
      .locator('.pending-row')
      .filter({ hasText: questTitle(id) })
      .first()
    await activate(exactButton(row, `Ranger en poche ${pocket}`))
  }
  await closeBook(page)
}

async function earnAndSellGalgaida(page, meals, go) {
  await go('015', '34')
  for (let count = 0; count < meals; count++) {
    await activate(exactButton(await openActivities(page), 'Commander le plat'))
    for (let portion = 0; portion < 3; portion++)
      await activate(exactButton(activities(page), 'Manger une portion'))
  }
  await storePendingInBook(page, 'libre', new Set(['1217']))
  await go('011', '39')
  for (let count = 0; count < meals; count++)
    await activate(exactButton(await openActivities(page), 'Vendre un Galgaida · 30 000 J'))
  console.log(`PROGRESSION · ${meals} Galgaida vendus, ${(await status(page)).book.jenny} J.`)
}

async function earnCollar(page, go) {
  await go('083', '33')
  const area = await openActivities(page)
  await activate(area.getByRole('button', { name: /^Concours de janvier/ }))
  await activate(exactButton(area, 'Observer avec le Gyô'))
  await activate(area.getByRole('button', { name: /aura repérée/ }))
  await storePendingInBook(page, 'libre', new Set(['084']))
  await materialize(page, '084', true)
  assert.ok((await status(page)).book.equipped.includes('084'))
  console.log('PRÉREQUIS · Collier du Paladin gagné à Antokiba et équipé.')
}

async function movePrizeToFree(page, id) {
  const book = await openBook(page)
  await activate(exactButton(book, 'Poches imposées'))
  await activate(book.getByRole('button', { name: questTitle(id) }))
  await activate(exactButton(book, 'Déplacer en poche libre'))
  await closeBook(page)
}

async function freshCasino(page) {
  await movePrizeToFree(page, '025')
  await materialize(page, '025')
  for (let attempt = 0; attempt < 8; attempt++) {
    const book = await openBook(page)
    await activate(exactButton(book, 'Objets'))
    await activate(
      book.getByRole('region', { name: 'Liste des cartes' }).getByRole('button', { name: /^025/ }),
    )
    await activate(book.getByRole('button', { name: /Lancer le dé/ }))
    await closeBook(page)
    await activate(
      exactButton(await openActivities(page), 'Jouer · 079 · Diamant arc-en-ciel · 50 J'),
    )
    if ((await status(page)).book.pending.some(({ id }) => id === '079')) return
  }
  assert.fail('Le diamant n’est pas tombé après huit lancers réellement joués.')
}

async function buyPilotSpells(page, go) {
  const spells = new Set(['1009', '1039'])
  let count = 0
  while (true) {
    let { book } = await status(page)
    const missing = new Set([...spells].filter((id) => !book.free.some((card) => card.id === id)))
    if (!missing.size) break
    if (book.jenny < 12_000) await earnAndSellGalgaida(page, 8, go)
    await go('021', '50')
    ;({ book } = await status(page))
    if (book.pending.length > 40) {
      await page.waitForFunction(
        () => window.cardAudit.status().book.pending.length <= 34,
        undefined,
        { timeout: 65_000 },
      )
    }
    await activate(exactButton(await openActivities(page), 'Acheter un paquet · 10 000 J'))
    count++
    if (count % 10 === 0)
      console.log(
        `MASADORA · ${count} paquets achetés, ${missing.size} sort(s) encore recherché(s).`,
      )
    if ((await status(page)).book.pending.some(({ id }) => missing.has(id)))
      await storePendingInBook(page, 'libre', missing)
  }
  console.log(
    `PRÉREQUIS · Retour et Accompagnement tirés à Masadora après ${count} paquets achetés.`,
  )
}

async function freshQuestStep(page, quest, index) {
  const step = quest.steps[index]
  let details = await openQuest(page, quest.id)
  if (index === 0 && !(await status(page)).book.quests[quest.id])
    await activate(exactButton(details, 'Commencer'))
  if (step.kind === 'choice') {
    await activate(exactButton(details, step.options.find(({ correct }) => correct).label))
    if (quest.id === '041' && index === 1) {
      const area = await openActivities(page)
      const meet = exactButton(area, 'Rencontrer Latarza')
      if (await meet.isVisible()) await activate(meet)
      await fly(page, '1039', '18', 'Accompagnement')
      assert.equal((await status(page)).book.rivalMoves.lat, '18')
    }
  } else if (step.kind === 'wait') {
    await activate(details.getByRole('button', { name: /^(Attendre ·|Constater le résultat$)/ }))
  } else if (step.kind === 'action') {
    const sunshine = exactButton(details, 'Attendre le lever du soleil')
    if (await sunshine.isVisible()) await activate(sunshine)
    await activate(exactButton(details, step.label))
    if (quest.id === '041' && index === 2) await fly(page, '1009', '13', 'Retour')
  } else {
    assert.fail(`Étape non prise en charge : ${step.kind}`)
  }
  const outcome = await status(page)
  if (step.deadline && outcome.book.quests[quest.id]?.index === step.deadline.restart) return false
  assert.equal(outcome.book.quests[quest.id]?.index, index + 1, outcome.message)
  if (index + 1 === quest.steps.length) {
    details = await openQuest(page, quest.id)
    await activate(exactButton(details, 'Convertir la récompense'))
  }
  return true
}

export async function verifyFreshQuestExpedition(page) {
  const { quests, points, entrances } = JSON.parse(
    readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8'),
  )
  assert.equal(quests.length, 91)
  assert.equal(entrances.length, 18)
  for (const { steps } of quests) {
    for (const { site } of steps)
      assert.ok(points[site], `Aucun trajet terrestre défini vers ${site}.`)
  }
  const resuming = Boolean(process.env.GREED_QUEST_SAVE)
  const menuAction = resuming ? /^Reprendre l’exploration/ : /^Commencer l’exploration/
  await activate(page.getByRole('button', { name: menuAction }))
  await page
    .locator('.island-panel .exploration-view[aria-busy="false"], .island-panel .map-stage')
    .waitFor({ state: 'visible', timeout: 75_000 })
  let current = await status(page)

  const walkedEntrances = new Set()
  async function go(id, site) {
    const before = await status(page)
    if (before.site === site) return
    const start = Date.now()
    const enteredOnFoot = await navigate(page, id, site, true)
    if (enteredOnFoot) walkedEntrances.add(site)
    console.log(
      `TRAJET · ${before.site ?? 'île'} → ${site} · ${((Date.now() - start) / 1000).toFixed(1)} s${enteredOnFoot ? ' · seuil atteint à pied' : ' · marche'}`,
    )
  }

  const done = new Set()
  if (resuming) {
    assert.ok(
      current.book.equipped.includes('084'),
      'La sauvegarde doit contenir le Collier gagné et équipé.',
    )
    for (const { id } of quests) {
      const key = current.book.quests[id]?.rewardKey
      if (key === undefined) continue
      const { specified, material } = current.book
      if (
        specified.some((card) => card.id === id && card.key === key && !card.original) ||
        (['021', '025'].includes(id) && material.some((item) => item.key === key))
      )
        done.add(id)
    }
    console.log(
      `REPRISE DE LA PARTIE · ${done.size}/${quests.length} récompenses obtenues avant la reprise.`,
    )
  } else {
    assert.equal(current.book.jenny, 0)
    assert.deepEqual(current.book.quests, {})
    assert.deepEqual(current.book.free, [])
    assert.deepEqual(current.book.specified, [])
    assert.equal(current.book.serial, 0)
    console.log('NOUVELLE PARTIE · départ à Shiso avec un classeur vide et 0 J.')
    await earnAndSellGalgaida(page, 10, go)
    await earnCollar(page, go)
    await buyPilotSpells(page, go)
  }

  await saveQuestCheckpoint(page)
  const failed = new Map()
  const restarted = new Set()
  while (done.size < quests.length) {
    current = await status(page)
    const work = quests
      .flatMap((quest) => {
        if (done.has(quest.id) || failed.has(quest.id)) return []
        const index = current.book.quests[quest.id]?.index ?? 0
        const step = quest.steps[index]
        if (!step) return []
        const materialized = (id) =>
          current.book.material.some((item) => item.id === id && !item.expired && !item.used)
        if (quest.id === '079' && !done.has('025')) return []
        if (step.proof?.id && !materialized(step.proof.id)) return []
        if (quest.id === '041' && !current.book.visited.includes('13')) return []
        const point = points[step.site]
        const distance =
          current.site === step.site
            ? -1
            : point
              ? Math.hypot(point.x - current.position.x, (point.y - current.position.y) / 1.5)
              : 0
        const deadline = step.deadline ? current.book.quests[quest.id]?.due : undefined
        return [{ quest, index, step, distance, deadline: deadline ?? Infinity }]
      })
      .sort((a, b) =>
        a.deadline === b.deadline ? a.distance - b.distance : a.deadline - b.deadline,
      )
    if (!work.length) break

    const { quest, index, step } = work[0]
    try {
      await go(quest.id, step.site)
      if (step.kind === 'slots') await freshCasino(page)
      else if (step.kind === 'contest') await specialQuest(page, quest, true)
      else if (!(await freshQuestStep(page, quest, index))) {
        assert.ok(
          !restarted.has(quest.id),
          `Le délai de la quête ${quest.id} a expiré après une nouvelle tentative.`,
        )
        restarted.add(quest.id)
        console.log(`REPRISE DE L’ÉPREUVE · ${quest.id} · délai expiré, retour au départ.`)
        continue
      }

      if (index + 1 === quest.steps.length) {
        await storeReward(page, quest.id)
        done.add(quest.id)
        console.log(`NOUVELLE PARTIE OK\t${quest.id}\t${done.size}/${quests.length}`)
        if (quest.id === '021') {
          await movePrizeToFree(page, '021')
          await materialize(page, '021')
          console.log('PRÉREQUIS · Lunettes remportées à Masadora puis matérialisées.')
        }
        await saveQuestCheckpoint(page)
      }
    } catch (error) {
      failed.set(quest.id, error.message)
      console.error(
        `NOUVELLE PARTIE ÉCHEC\t${quest.id}\t${step.site}\t${error.message.split('\n').filter(Boolean).slice(0, 7).join(' ')}`,
      )
      await closeBook(page)
    }
  }
  const remaining = quests.filter(({ id }) => !done.has(id)).map(({ id }) => id)
  console.log(`Nouvelle partie · ${done.size}/${quests.length} quêtes terminées en jeu`)
  assert.deepEqual(remaining, [], 'Quêtes incomplètes')
  if (!resuming) {
    assert.deepEqual([...walkedEntrances].sort(), [...entrances].sort())
    console.log(`Accès aux secteurs · ${walkedEntrances.size} seuils franchis à pied depuis l’île.`)
  }
}
