import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import {
  activities,
  antokiba,
  button,
  genthru,
  motaricke,
  openBook,
  press,
  state,
} from './card-browser-island-scenes.mjs'

const scene = (page) => page.locator('.island-panel .exploration-view[aria-busy="false"]')
const closeActivities = async (page) => {
  const close = button(page, 'Fermer les actions de terrain')
  if (await close.isVisible()) await press(close)
}
const gap = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / 1.5)

async function selectWalkingDestination(page, site) {
  const panel = scene(page).locator('.map-panel')
  const toggle = button(page.getByRole('navigation', { name: 'Interface de jeu' }), /^Carte\b/)
  if ((await panel.getAttribute('open')) === null) await press(toggle)
  const island = button(panel, 'Carte de l’île')
  if (await island.isVisible()) await press(island)
  const places = panel.locator('.sector-list')
  if ((await places.getAttribute('open')) === null) await press(places.locator('summary'))
  await places.getByRole('combobox', { name: 'Lieu de l’atlas' }).selectOption(site)
  await press(button(places, 'Y aller à pied'))
  if ((await panel.getAttribute('open')) !== null) await press(toggle)
}

function hasReachedSite(current, site, distance) {
  return distance <= 0.4 && (current.site === site || current.entrance === site)
}

export async function walkToSite(page, site, target) {
  await closeActivities(page)
  const before = await state(page)
  assert.equal(before.sector, undefined, 'Le trajet doit partir de l’île.')
  const traceStart = await page.evaluate(() => window.cardAudit.walked())
  await selectWalkingDestination(page, site)
  const started = Date.now()
  let movedAt = started
  let last = before.position
  while (Date.now() - started < 480_000 && Date.now() - movedAt < 25_000) {
    const current = await state(page)
    assert.equal(current.sector, undefined, 'Le repère a ouvert un secteur à distance.')
    const step = gap(last, current.position)
    if (step > 0.001) {
      movedAt = Date.now()
      last = current.position
    }
    if (hasReachedSite(current, site, gap(last, target))) {
      const trace = await page.evaluate((offset) => window.cardAudit.walked(offset), traceStart)
      assert.ok(
        trace.every((point, index) => gap(point, trace[index - 1] ?? before.position) < 3),
        `Déplacement brusque dans la trace de marche vers ${site}.`,
      )
      if (gap(before.position, target) > 4)
        assert.ok(trace.length > 10, 'Le trajet doit parcourir des positions intermédiaires.')
      if (current.entrance === site && current.site !== site) {
        await press(button(scene(page), /^Entrer ·/))
        assert.equal((await state(page)).sector, site)
      }
      console.log(
        `À PIED · ${before.site ?? 'île'} → ${site} · ${trace.length} mises à jour de position, aucun saut.`,
      )
      return
    }
    await delay(250)
  }
  const lastState = await state(page)
  assert.fail(
    `Trajet ${site} interrompu à ${JSON.stringify(last)} vers ${JSON.stringify(target)} · lieu ${lastState.site} · ${lastState.notice}`,
  )
}

export async function walkNearby(page, point) {
  const survey = button(scene(page), 'Vue aérienne')
  if ((await survey.getAttribute('aria-pressed')) !== 'true') await press(survey)
  await scene(page).locator('canvas[tabindex="0"]').focus()
  const moveOnAxis = async ([axis, negative, positive, tolerance]) => {
    const current = (await state(page)).position[axis]
    if (Math.abs(current - point[axis]) <= tolerance) return
    const direction = Math.sign(point[axis] - current)
    const key = direction < 0 ? negative : positive
    await page.keyboard.down(key)
    try {
      await page.waitForFunction(
        ({ axis, direction, threshold }) =>
          direction * window.cardAudit.status().position[axis] >= threshold,
        { axis, direction, threshold: direction * point[axis] - tolerance },
        { polling: 'raf', timeout: 5000 },
      )
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error
    } finally {
      await page.keyboard.up(key)
    }
  }
  const axes = [
    ['x', 'a', 'd', 0.22],
    ['y', 'w', 's', 0.33],
  ]
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      if (gap((await state(page)).position, point) < 0.8) return
      for (const axis of attempt % 2 ? [...axes].reverse() : axes) await moveOnAxis(axis)
    }
    const here = (await state(page)).position
    assert.ok(
      gap(here, point) < 0.8,
      `Marche locale de ${JSON.stringify(here)} à ${JSON.stringify(point)}`,
    )
  } finally {
    await press(survey)
  }
}

export async function store(page, id, pocket) {
  const book = await openBook(page)
  const row = book
    .locator('.pending-row')
    .filter({ hasText: new RegExp(`^${id} ·`) })
    .first()
  while (await row.isVisible()) {
    await press(button(row, `Ranger en poche ${pocket}`))
  }
  await press(button(book, 'Fermer le classeur'))
}

async function catchRatAndGetRock(page) {
  assert.ok(!(await state(page)).props.some(({ source }) => source === 'rat-cachette'))
  await press(page.locator('.nen-options summary'))
  const gyo = button(page, /^Gyo /)
  await press(gyo)
  await page.waitForFunction(() => window.cardAudit.status().book.field.fields['rat:fil'] === 'Oui')
  await press(gyo)
  const rat = (await state(page)).props.find(({ source }) => source === 'rat-cachette')
  await walkNearby(page, rat.point)
  await press(button(page, /Surprendre le Rat télécommande/))
  await store(page, '711', 'libre')
  const saved = (await state(page)).book
  assert.ok(saved.free.some(({ id }) => id === '711'))
  assert.equal(saved.field.fields['biscuit:repere-gyo'], '1')
  console.log(
    'Rat télécommande · Gyô, marche jusqu’au rat, capture, rangement et leçon de Biscuit vérifiés.',
  )
  if ((await state(page)).site !== '16') await walkNearby(page, { x: 140.4, y: 374.85 })
  await press(button(await activities(page), 'Convertir un gros rocher'))
  await store(page, '25008', 'libre')
  assert.ok((await state(page)).book.free.some(({ id }) => id === '25008'))
  console.log('PRÉREQUIS · gros rocher converti dans la zone rocheuse et rangé.')
}

async function fundSpells(page, go) {
  const meals = 10
  await go('34')
  for (let meal = 0; meal < meals; meal++) {
    await press(button(await activities(page), 'Commander le plat'))
    for (let bite = 0; bite < 3; bite++)
      await press(button(await activities(page), 'Manger une portion'))
  }
  await store(page, '1217', 'libre')
  await go('39')
  for (let meal = 0; meal < meals; meal++)
    await press(button(await activities(page), 'Vendre un Galgaida · 30 000 J'))
  assert.ok((await state(page)).book.jenny >= meals * 30_000)
  console.log(`PRÉREQUIS · ${meals} Galgaidas obtenus et vendus.`)
}

async function buyTracking(page) {
  for (let pack = 1; pack <= 30; pack++) {
    await press(button(await activities(page), 'Acheter un paquet · 10 000 J'))
    const { book } = await state(page)
    if (book.pending.some(({ id }) => id === '1027')) {
      await store(page, '1027', 'libre')
      assert.ok((await state(page)).book.free.some(({ id }) => id === '1027'))
      console.log(`PRÉREQUIS · Pistage tiré dans le paquet ${pack} et rangé.`)
      return true
    }
    if (book.pending.length > 39) {
      await page.waitForFunction(
        () => window.cardAudit.status().book.pending.length <= 30,
        undefined,
        { polling: 300, timeout: 65_000 },
      )
    }
    if (book.jenny < 10_000) break
  }
  return false
}

export async function prepareRazor(page) {
  const court = (await activities(page)).getByRole('region', { name: 'Épreuve de Razor' })
  for (const label of [
    'Joueurs de Shiso · 6',
    'Goreinu et Hisoka · 2',
    'Équipe de Tsezguerra · 4',
    'Défier les pirates',
    'Bloquer son bras au corps à corps',
    'Corriger la trajectoire avec le Nen',
    'Stabiliser le ballon avant le tir',
    'Dévier sa charge',
    'Gon',
    'Killua',
    'Biscuit',
    'Hisoka',
    'Goreinu',
    'Tsezguerra',
    'Nina',
    'Lio',
  ])
    await press(button(court, label))
  await court.getByLabel('Joueur extérieur').selectOption('Lio')
  return court
}

export async function beatRazor(page, realtime = false) {
  const court = await prepareRazor(page)
  await press(button(court, 'Commandes tactiques'))
  if (realtime) {
    await beatLiveCourt(page, court)
    assert.ok((await state(page)).book.flags.includes('razor'))
    console.log(
      'Razor · lancer trop précoce, charge, réceptions synchronisées et rebond de Hisoka vérifiés.',
    )
    return
  }

  async function shot(target, attack, exchange) {
    await court.getByLabel('Cible').selectOption(target)
    await press(button(court, attack))
    if (exchange !== undefined) {
      await press(button(court, exchange % 3 === 2 ? 'Bloquer le tir' : 'Réception à trois'))
    }
  }
  await shot('Razor', 'Jajanken avec Killua', 0)
  for (let index = 1; index <= 6; index++) await shot(`Diable nº ${index}`, 'Tir direct', index)
  await shot('Razor', 'Jajanken avec Killua')
  await press(button(court, 'Renvoyer le rebond avec le Bungee Gum'))
  assert.ok((await state(page)).book.flags.includes('razor'))
  console.log('PRÉREQUIS · équipe de quinze recrutée, qualifications et match de Razor gagnés.')
}

async function beatLiveCourt(page, court) {
  await press(button(court, 'Jouer le ballon en temps réel'))
  async function timing(name, minimum) {
    await page.waitForFunction(
      ({ name, minimum }) =>
        document.querySelector(`meter[aria-label="${name}"]`)?.value >= minimum,
      { name, minimum },
      { polling: 50, timeout: 8000 },
    )
  }
  async function shot(target, attack, exchange) {
    await court.getByLabel('Cible').selectOption(target)
    await press(button(court, attack))
    if (exchange === 0) {
      await press(button(court, 'Lâcher le ballon'))
      await court.getByText('Le lancer part trop tôt.', { exact: false }).waitFor()
    }
    await timing('Puissance du lancer', 68)
    await press(button(court, 'Lâcher le ballon'))
    await timing('Trajectoire du ballon', 0.65)
    const defense =
      exchange === undefined
        ? 'Renvoyer avec le Bungee Gum'
        : exchange % 3 === 2
          ? 'Réceptionner le ballon'
          : 'Réception à trois'
    await press(button(court, defense))
  }
  await shot('Razor', 'Charger le Jajanken avec Killua', 0)
  for (let index = 1; index <= 6; index++)
    await shot(`Diable nº ${index}`, 'Charger un tir direct', index)
  await shot('Razor', 'Charger le Jajanken avec Killua')
}

export async function verifyFreshScenes(page) {
  const { points } = JSON.parse(readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8'))
  await page.getByRole('radio', { name: 'Gon Freecss', exact: true }).check()
  await press(button(page, /^Commencer l’exploration/))
  await scene(page).waitFor({ timeout: 75_000 })
  const { book } = await state(page)
  assert.equal(book.pending.length, 0)
  assert.equal(book.jenny, 0)
  assert.deepEqual(book.specified, [])
  assert.deepEqual(book.free, [])
  assert.deepEqual(book.flags, [])
  console.log('NOUVELLE PARTIE · Gon, classeur vide, 0 J, aucun prérequis.')
  const go = (site) => walkToSite(page, site, points[site])

  await go('32')
  await press(button(await activities(page), 'Écouter les règles d’Eta'))
  if ((await state(page)).sector) {
    await closeActivities(page)
    await press(button(page, 'Retour à l’île'))
    await scene(page).waitFor({ timeout: 75_000 })
  }
  await go('33')
  await antokiba(page)
  await fundSpells(page, go)
  await go('16')
  await catchRatAndGetRock(page)
  await go('50')
  if (!(await buyTracking(page))) {
    await fundSpells(page, go)
    await go('50')
    assert.ok(await buyTracking(page), 'Pistage absent après deux achats financés en jeu.')
  }
  await motaricke(page, () => go('57'), false)
  await scene(page).waitFor({ timeout: 75_000 })
  await go('67')
  await beatRazor(page)
  if ((await state(page)).sector) {
    await closeActivities(page)
    await press(button(page, 'Retour à l’île'))
    await scene(page).waitFor({ timeout: 75_000 })
  }
  await go('68')
  const cave = await activities(page)
  const tide = button(cave, 'Attendre la marée du matin')
  if (await tide.isVisible()) await press(tide)
  await press(button(cave, 'Convertir l’entrée · 002'))
  await store(page, '002', 'imposée')
  assert.ok((await state(page)).book.specified.some(({ id }) => id === '002'))
  console.log('PRÉREQUIS · Parcelle de littoral convertie à marée basse et rangée.')
  await go('80')
  await genthru(page, (point) => walkNearby(page, point))
  console.log(
    'NOUVELLE PARTIE · quatre scènes et leurs prérequis vérifiés dans la même expédition.',
  )
}
