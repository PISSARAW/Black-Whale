import assert from 'node:assert/strict'
import { pressControl } from './card-browser-acquisition.mjs'

export async function verifyRazorRoom(browser, base, fixture) {
  async function send(input, expected = 200) {
    const response = await fetch(new URL('/competition', base), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    })
    const state = await response.json()
    assert.equal(response.status, expected, state.message)
    return state
  }
  const created = await send({ action: 'create', name: 'Équipier 1', cards: 0 })
  const { code } = created
  const players = [created.player]
  for (let i = 2; i <= 16; i++) {
    const state = await send({ action: 'join', name: `Équipier ${i}`, code, cards: 0 })
    players.push(state.player)
  }
  const sessions = new Map()
  let round
  async function move(player, command, { options = {}, expected = 200 } = {}) {
    const result = await send(
      {
        ...options,
        action: 'razor',
        code,
        player,
        move: command,
        revision: options.revision ?? round?.revision,
      },
      expected,
    )
    round = result.round
    return round
  }
  for (const [index, player] of players.slice(0, 15).entries()) {
    if (index === 14) await move(players[0], 'start', { options: {}, expected: 409 })
    await move(player, 'recruit')
    sessions.set(round.self, player)
  }
  assert.equal(round.recruits.length, 15)
  assert.ok(!JSON.stringify(round).includes(players[0]))
  await move(players[15], 'recruit', { options: {}, expected: 409 })
  await move(players[1], 'start', { options: {}, expected: 409 })
  await move(players[0], 'start')
  for (const [index, value] of [1, 2, 0, 1].entries()) {
    await move(players[15], 'qualify', { options: { value }, expected: 409 })
    await move(players[index], 'qualify', { options: { value } })
  }
  assert.equal(round.wins, 4)
  for (const player of players.slice(0, 8)) {
    await move(player, 'volunteer', { options: { value: true } })
  }
  await move(players[8], 'volunteer', { options: { value: true }, expected: 409 })
  await move(players[0], 'begin', { options: {}, expected: 409 })
  await move(players[0], 'outside', { options: { target: round.lineup[7] } })
  await move(players[0], 'begin')
  assert.equal(round.match.challengers.inside.length, 7)
  assert.equal(round.match.challengers.outside.length, 1)
  assert.equal(round.match.pirates.inside.length + round.match.pirates.outside.length, 8)

  const bySeat = (seat) => sessions.get(seat)
  const { striker, support, redirect } = round.match.roles
  const outside = round.outside
  await move(players[8], 'back', { options: {}, expected: 409 })
  await move(bySeat(outside), 'back')
  assert.equal(round.match.challengers.back, false)
  await move(bySeat(support), 'throw', {
    options: { value: 'direct', target: 'Diable nº 1' },
    expected: 409,
  })
  await move(bySeat(striker), 'pass', { options: { target: support } })
  assert.equal(round.holder, support)
  await move(bySeat(support), 'pass', {
    options: { target: striker, revision: round.revision - 1 },
    expected: 409,
  })
  await move(bySeat(support), 'pass', { options: { target: striker } })
  await move(bySeat(striker), 'throw', {
    options: { value: 'charged', target: 'Razor' },
    expected: 409,
  })

  async function charged() {
    if (round.holder !== striker)
      await move(bySeat(round.holder), 'pass', { options: { target: striker } })
    await move(bySeat(support), 'charge')
    await move(bySeat(striker), 'throw', { options: { value: 'charged', target: 'Razor' } })
  }

  async function defend() {
    const { exchange, challengers } = round.match
    const target = challengers.inside[exchange % challengers.inside.length]
    if (exchange % 3 === 2) await move(bySeat(target), 'defend', { options: { value: 'catch' } })
    else {
      await move(bySeat(target), 'defend', { options: { value: 'together' }, expected: 409 })
      for (const partner of [striker, support, redirect].filter((seat) => seat !== target))
        await move(bySeat(partner), 'ready')
      await move(bySeat(target), 'defend', { options: { value: 'together' } })
    }
  }

  await charged()
  assert.equal(round.match.pirates.back, false)
  await defend()
  for (const target of round.match.pirates.inside.filter((name) => name !== 'Razor')) {
    await move(bySeat(round.holder), 'throw', { options: { value: 'direct', target } })
    await defend()
  }
  await charged()
  assert.equal(round.match.rebound, striker)
  await move(bySeat(striker), 'redirect', { options: {}, expected: 409 })

  // Finish from a real game client to verify the authenticated action, polling, and local cave unlock.
  const page = await browser.newPage({ viewport: { width: 900, height: 660 } })
  try {
    page.on('pageerror', (error) => console.error(`Razor · ${error.message}`))
    await page.addInitScript(
      ({ code, player }) => {
        window.requestAnimationFrame = (callback) =>
          setTimeout(() => callback(performance.now()), 125)
        window.cancelAnimationFrame = (frame) => clearTimeout(frame)
        sessionStorage.setItem('greed-island-competition', JSON.stringify({ code, player }))
      },
      { code, player: bySeat(redirect) },
    )
    await page.goto(base, { timeout: 35_000, waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => Boolean(window.cardAudit), undefined, {
      polling: 250,
      timeout: 75_000,
    })
    const draft = structuredClone(fixture)
    draft.book.flags = draft.book.flags.filter((flag) => flag !== 'razor')
    await page.evaluate((data) => {
      window.cardAudit.reset(data)
      window.cardAudit.enter('67')
    }, draft)
    await pressControl(page.getByRole('button', { name: 'Activités du lieu', exact: true }))
    const court = page.getByRole('region', { name: 'Razor en salon' })
    await pressControl(court.getByRole('button', { name: 'Renvoyer le rebond avec le Bungee Gum' }))
    await page.waitForFunction(
      () => window.cardAudit.status().book.flags.includes('razor'),
      undefined,
      { polling: 200, timeout: 15_000 },
    )
  } finally {
    await page.close()
  }

  for (const [index, player] of players.entries()) {
    const result = await move(player, 'status')
    assert.equal(result.match.winner, 'challengers')
    assert.equal(result.won, index < 15)
    const world = await send({ action: 'status', code, player })
    assert.equal(world.razorCleared, index < 15)
  }
  assert.equal((await send({ action: 'leave', code, player: players[14] })).razorCleared, true)
  assert.equal((await send({ action: 'leave', code, player: players[15] })).razorCleared, false)
  console.log(
    'Razor en salon · quinze recrues, huit titulaires, victoire commune et déblocage en jeu vérifiés.',
  )
}
