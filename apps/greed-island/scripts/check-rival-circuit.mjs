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
      const copies = Object.values(book.rivals).flat().map(({ key }) => key)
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
  console.log('RIVAUX · circuit complet, reprises, exemplaires uniques et duel sans sorts vérifiés.')
}
