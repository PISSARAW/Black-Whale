import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { button, openBook, press, state } from './card-browser-island-scenes.mjs'
import { walkToSite } from './card-browser-fresh-scenes.mjs'

const ids = ['nara', 'soren']
const keys = (book, id) => book.rivals[id].map(({ key }) => key).sort((a, b) => a - b)
const transferred = (before, after) => before.filter((key) => !after.includes(key))

function emptyPlayer(book) {
  assert.deepEqual(book.met, [])
  assert.deepEqual(book.quests, {})
  assert.deepEqual(book.free, [])
  assert.deepEqual(book.specified, [])
  assert.deepEqual(book.pending, [])
  assert.equal(book.jenny, 0)
  assert.equal(book.hex, undefined)
}

async function phase(page, name) {
  await page.waitForFunction(
    (name) => window.cardAudit.status().book.rivalLife?.phase === name,
    name,
    { polling: 100, timeout: 90_000 },
  )
  return state(page)
}

export async function verifyFreshRivals(page) {
  const { points } = JSON.parse(readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8'))
  const initial = await state(page)
  emptyPlayer(initial.book)
  assert.equal(initial.book.serial, 0)
  assert.deepEqual(initial.book.rivals, {})
  await press(button(page, /^Commencer l’exploration/))
  await page
    .locator('.island-panel .exploration-view[aria-busy="false"]')
    .waitFor({ timeout: 75_000 })

  const departure = await phase(page, 'walk')
  assert.equal(departure.book.rivalLife.round, 1)
  assert.equal(departure.site, '11')
  const walkers = departure.props.filter(({ actor }) => ids.includes(actor))
  assert.equal(walkers.length, 2)
  await page.waitForFunction(
    (original) => {
      const { props, book } = window.cardAudit.status()
      return (
        book.rivalLife.phase === 'walk' &&
        original.every(({ actor, point }) =>
          props.some(
            (prop) =>
              prop.actor === actor &&
              Math.hypot(prop.point.x - point.x, prop.point.y - point.y) > 0.6,
          ),
        )
      )
    },
    walkers,
    { polling: 100, timeout: 25_000 },
  )
  console.log(
    'NOUVELLE PARTIE · Shiso, classeur du joueur vide, les deux rivaux progressent à pied.',
  )

  const walk = walkToSite(page, '33', points['33'])
  const exchange = await phase(page, 'trade')
  const [a, b] = ids
  for (const [giver, receiver] of [
    [a, b],
    [b, a],
  ]) {
    const outgoing = transferred(keys(departure.book, giver), keys(exchange.book, giver))
    assert.equal(outgoing.length, 1)
    assert.ok(keys(exchange.book, receiver).includes(outgoing[0]))
  }
  assert.ok(exchange.props.some(({ source }) => source === 'rivaux:trade'))
  console.log('ÉCHANGE · un exemplaire exact passe dans chaque classeur adverse.')

  const duel = await phase(page, 'duel')
  const cast = transferred(keys(exchange.book, a), keys(duel.book, a))
  const stolen = transferred(keys(exchange.book, b), keys(duel.book, b))
  assert.equal(cast.length, 1)
  assert.equal(exchange.book.rivals[a].find(({ key }) => key === cast[0]).id, '1006')
  assert.equal(stolen.length, 1)
  assert.ok(keys(duel.book, a).includes(stolen[0]))
  assert.ok(duel.props.some(({ source }) => source === 'rivaux:duel'))
  emptyPlayer(duel.book)
  console.log('DUEL · Vol à la tire consommé, carte transférée, aucun sort sur le joueur.')

  await walk
  const journal = await openBook(page)
  await press(button(journal, 'Carnet de terrain'))
  await journal.getByText(/^Nara échange /).waitFor()
  await journal.getByText(/^Nara lance Vol à la tire sur Soren/).waitFor()
  await press(button(journal, 'Fermer le classeur'))
  await page.reload({ waitUntil: 'domcontentloaded' })
  await press(button(page, /^Reprendre l’exploration/))
  const saved = await state(page)
  emptyPlayer(saved.book)
  assert.ok(keys(saved.book, a).includes(stolen[0]))
  assert.ok(!keys(saved.book, b).includes(stolen[0]))
  assert.ok(saved.book.field.moments.some(({ label }) => /^Nara lance Vol à la tire/.test(label)))
  console.log('REPRISE · journal et carte volée conservés, classeur du joueur intact.')
  await page.waitForFunction(
    () => {
      const { book } = window.cardAudit.status()
      return book.rivalLife?.phase === 'walk' && book.rivalLife.round === 2
    },
    undefined,
    { polling: 150, timeout: 30_000 },
  )
  console.log('CIRCUIT · départ pour Masadora après la reprise, sans interaction du joueur.')
}
