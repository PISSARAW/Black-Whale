import assert from 'node:assert/strict'

export async function verifyRivalCircuit(load) {
  const { createBook } = await load('book')
  const { restoreBook } = await load('restore')
  const { rivalStops, roamingRivals } = await load('rivalCircuit')
  const { rivalTravelTime, nextStop } = await load('rivalWalking')
  const { settleRivalLife } = await load('rivalLife')
  const { faceOffBetweenRivals } = await load('rivalEncounters')
  const book = createBook()
  settleRivalLife(book, Date.now())
  const phases = ['walk', 'trade', 'duel', 'rest']

  for (const [stop, from] of rivalStops.entries()) {
    const to = rivalStops[nextStop(stop)]
    assert.ok(rivalTravelTime(stop), `Trajet impossible · ${from.name} → ${to.name}.`)
    for (const phase of phases) {
      settleRivalLife(book, book.rivalLife.until)
      assert.equal(book.rivalLife.phase, phase)
      const copies = Object.values(book.rivals)
        .flat()
        .map(({ key }) => key)
      assert.equal(new Set(copies).size, copies.length)
    }
    assert.equal(book.rivalLife.stop, nextStop(stop))
    assert.ok(book.field.moments.some(({ label }) => label.endsWith(`arrivent à ${to.name}.`)))
  }

  const saved = restoreBook(JSON.parse(JSON.stringify(book)))
  assert.deepEqual(saved.rivalLife, book.rivalLife)
  assert.deepEqual(saved.met, [])
  for (const { id } of roamingRivals) {
    assert.equal(saved.rivals[id].length, book.rivals[id].length)
    saved.rivals[id] = saved.rivals[id].filter(({ id }) => !['1006', '1007'].includes(id))
  }
  assert.match(faceOffBetweenRivals(saved, 1), /pierre-feuille-ciseaux/)
  console.log(
    'RIVAUX · circuit complet, reprises, exemplaires uniques et duel sans sorts vérifiés.',
  )
}

export async function verifyRoadParley(load) {
  const { allocate, createBook } = await load('book')
  const { settleRivalLife } = await load('rivalLife')
  const { rivalWalkPose } = await load('rivalWalking')
  const { barterWithSoren, joinNara, roadGoods, sellToNara, settleRoadAttack } =
    await load('rivalRoad')
  const { resolveAttack } = await load('spellAttacks')
  const book = createBook()
  const now = Date.now()
  settleRivalLife(book, now)
  const nara = rivalWalkPose(book, 'nara').point
  const soren = rivalWalkPose(book, 'soren').point
  const donated = book.rivals.nara.find(({ id }) => id === '1027')
  assert.match(joinNara(book, { x: 0, y: 0 }), /Approche/)
  assert.match(joinNara(book, nara), /Pistage/)
  assert.ok(book.pending.some(({ key }) => key === donated.key))
  assert.ok(!book.rivals.nara.some(({ key }) => key === donated.key))
  assert.match(joinNara(book, nara), /plus de sort/)
  const offered = book.rivals.soren.find(roadGoods)
  const sold = allocate(book, book.rivals.nara.find(roadGoods).id)
  const swapped = allocate(book, sold.id)
  book.free.push(sold, swapped)
  assert.match(sellToNara(book, nara, sold.key), /10 000 J/)
  assert.equal(book.jenny, 10_000)
  assert.ok(!book.rivals.nara.some(({ id }) => id === '607'))
  assert.ok(book.rivals.nara.some(({ key }) => key === sold.key))
  assert.match(
    barterWithSoren(book, soren, { give: swapped.key, take: offered.key }),
    /Soren échange/,
  )
  assert.ok(book.free.some(({ key }) => key === offered.key))
  assert.ok(book.rivals.soren.some(({ key }) => key === swapped.key))
  await verifyAmbush(load, { now, settleRivalLife, rivalWalkPose, settleRoadAttack, resolveAttack })
}

async function verifyAmbush(
  load,
  { now, settleRivalLife, rivalWalkPose, settleRoadAttack, resolveAttack },
) {
  const { allocate, createBook } = await load('book')
  const book = createBook()
  settleRivalLife(book, now - 20_000)
  settleRivalLife(book, now - 5_000)
  const position = rivalWalkPose(book, 'soren', now).point
  const nara = rivalWalkPose(book, 'nara', now + 15_000).point
  const detour = rivalWalkPose(book, 'soren', now + 15_000).point
  assert.ok(Math.hypot(nara.x - detour.x, nara.y - detour.y) > 5)
  const target = allocate(book, '15979')
  book.free.push(target)
  const spell = book.rivals.soren.find(({ id }) => id === '1006')
  const context = { book, position, now }
  assert.match(settleRoadAttack(context), /15 secondes/)
  assert.equal(book.hex.rival, 'soren')
  assert.ok(!book.rivals.soren.some(({ key }) => key === spell.key))
  assert.match(resolveAttack(book, true), /renvoyé/)
  assert.deepEqual(book.free, [target])
  assert.equal(settleRoadAttack(context), '')
  console.log('RIVAUX · détour, recrutement, vente, troc, embuscade et Réflexion vérifiés.')
}
