import assert from 'node:assert/strict'

const activities = (page) => page.getByRole('region', { name: 'Activités liées aux cartes' })
export function pressControl(locator) {
  return locator.evaluate((element) => {
    if (!(element instanceof HTMLElement) || !element.getClientRects().length)
      throw new Error('Contrôle absent du décor')
    if (element instanceof HTMLButtonElement && element.disabled)
      throw new Error(`Action indisponible · ${element.textContent}`)
    element.click()
  })
}

async function openActivities(page) {
  if (!(await activities(page).isVisible()))
    await pressControl(page.getByRole('button', { name: 'Activités du lieu', exact: true }))
}

async function closeActivities(page) {
  if (await activities(page).isVisible())
    await pressControl(page.getByRole('button', { name: 'Fermer les actions de terrain' }))
}

const click = async (page, name) => {
  await openActivities(page)
  return pressControl(
    activities(page).getByRole('button', { name, exact: typeof name === 'string' }),
  )
}

async function enter(page, site) {
  await closeActivities(page)
  await page.evaluate((id) => window.cardAudit.enter(id), site)
}

const goBack = (page) => page.evaluate(() => window.cardAudit.back())
const sequence = async (page, labels) => {
  for (const label of labels) await click(page, label)
}

function questFixture(spec) {
  const draft = structuredClone(spec)
  const { book } = draft
  for (const pocket of ['free', 'specified', 'pending'])
    book[pocket] = book[pocket].filter(({ key }) => key !== spec.key)
  if (['017', '102'].includes(spec.id)) {
    book.jenny = 0
    book.free = Array.from({ length: 40 }, (_, i) => ({ key: ++book.serial, id: String(1001 + i) }))
  }
  if (spec.id === '027') book.free.push({ key: ++book.serial, id: '064' })
  if (['075', '163', '263'].includes(spec.id)) prepareVillage(draft)
  if (spec.id === '002') book.flags = book.flags.filter((flag) => flag !== 'razor')
  if (spec.id === '000') book.flags = book.flags.filter((flag) => flag !== 'souverain')
  return draft
}

function prepareVillage({ id, book }) {
  book.flags = book.flags.filter(
    (flag) => !['aide-village', 'retour-village', 'alexandrite'].includes(flag),
  )
  book.free = book.free.filter((copy) => copy.id !== '263' && copy.id !== '163')
  if (id !== '163') {
    book.flags.push('aide-village', 'retour-village')
    book.free.push({ key: ++book.serial, id: '163' })
    book.equipped.push('084')
  }
}

async function tide(page) {
  await enter(page, '67')
  await click(page, 'Rassembler les quinze participants')
  for (let i = 0; i < 3; i++) await sequence(page, ['Tirer', 'Réceptionner le retour'])
  await enter(page, '68')
  await openActivities(page)
  if (
    await activities(page).getByRole('button', { name: 'Attendre la marée du matin' }).isVisible()
  )
    await click(page, 'Attendre la marée du matin')
  await click(page, 'Convertir l’entrée · 002')
}

async function chooseContest(page, contest) {
  await click(page, contest)
  await click(page, 'Observer avec le Gyô')
  await click(page, /aura repérée/)
}

async function poker(page) {
  await openActivities(page)
  await pressControl(
    activities(page)
      .locator('summary')
      .filter({ hasText: /Poker avec le roi/ }),
  )
  // First five draws of the ordered deck form four twos. The second hand has four threes
  // if the zero roll is kept, so move the dealer’s hand away from that group.
  await page.evaluate(() => {
    window.cardAudit.random = Math.random
    const draw = [0, 0, 0, 0, 0, 0, 0.1, 0.2, 0.3, 0.4]
    Math.random = () => draw.shift() ?? window.cardAudit.random()
  })
  try {
    await click(page, 'Demander une donne')
  } finally {
    await page.evaluate(() => {
      Math.random = window.cardAudit.random
    })
  }
  await click(page, 'Abattre les cartes')
}

const mansion = (page) =>
  sequence(page, [
    'Entrer dans le manoir',
    'Repérer les pièges',
    'Descendre au quatrième sous-sol',
    'Ramener la jeune fille',
    'Neutraliser le gardien',
  ])
const cure = (page) => click(page, 'Dissiper la malédiction avec le collier')
const exchange = (page) => click(page, 'Échanger un exemplaire des 40 sorts')
const quests = {
  '000': ['85', (page) => click(page, 'Présenter ton invitation')],
  '002': ['67', tide],
  '017': ['50', exchange],
  '027': ['57', (page) => click(page, 'Échanger un philtre 064 contre un laissez-passer')],
  '043': ['57', poker],
  '046': ['60', mansion],
  '053': [
    '59',
    (page) =>
      sequence(page, ['Attendre le crépuscule', 'Frapper le tronc et capturer les lucanes']),
  ],
  '075': ['15', cure],
  '083': ['33', (page) => chooseContest(page, /Concours de septembre/)],
  '084': ['33', (page) => chooseContest(page, /Concours de janvier/)],
  102: ['50', exchange],
  110: [
    '84',
    (page) =>
      sequence(page, [
        'Commencer le quiz',
        'Les 40 sorts',
        'Réunir 15 joueurs',
        'Le Collier du Paladin',
      ]),
  ],
  163: [
    '15',
    async (page) => {
      await click(page, 'Offrir de l’argent et des vêtements · 80 000 J')
      await enter(page, '16')
      await enter(page, '15')
      await click(page, 'Convertir les villageois malades · 163')
    },
  ],
  263: ['15', cure],
  266: ['54', (page) => click(page, 'Obtenir le billet 266')],
  1217: [
    '34',
    (page) => sequence(page, ['Commander le plat', ...Array(3).fill('Manger une portion')]),
  ],
  10388: ['60', mansion],
}

export async function acquireInBrowser(page, spec, helpers) {
  const { status, render, useNearby } = helpers
  const draft = questFixture(spec)
  await page.evaluate((fixture) => window.cardAudit.reset(fixture), draft)
  await render(page)
  if (spec.route === 'quest') {
    const [site, play] = quests[spec.id]
    await enter(page, site)
    await play(page)
    await closeActivities(page)
  } else {
    const prop = (await status(page)).props.find(
      ({ id, station, wild }) => id === spec.id && (station === 'gather' || wild),
    )
    await useNearby(page, prop)
  }
  const { book, props } = await status(page)
  const pending = book.pending.find(({ id }) => id === spec.id)
  if (pending) {
    await useNearby(
      page,
      props.find(({ key }) => key === pending.key),
    )
  }
  const after = (await status(page)).book
  const copy = [...after.free, ...after.specified].find(({ id }) => id === spec.id)
  assert.ok(copy, 'La voie d’obtention n’a pas donné de carte à ranger')
  await goBack(page)
  await render(page)
  return copy.key
}
