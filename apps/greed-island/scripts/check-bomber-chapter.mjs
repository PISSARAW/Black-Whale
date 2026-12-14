import assert from 'node:assert/strict'

export async function verifyBomberChapter(load) {
  const { createBook, allocate } = await load('book')
  const { hour } = await load('effects/state')
  const {
    bomberSideDuelsDone,
    bomberStage,
    countdownRemaining,
    hearAlliance,
    playBomberSideDuel,
    revealCountdown,
    settleBombers,
    sideDuelProgress,
    watchBombers,
  } = await load('bomberStory')
  const book = createBook()
  const now = Date.now()
  assert.equal(hearAlliance(book, '77'), '')
  assert.match(hearAlliance(book, '40'), /Nickes/)
  assert.match(revealCountdown(book, '40', now), /6 000/)
  assert.equal(countdownRemaining(book, now), 6000)
  assert.equal(countdownRemaining(book, now - 250), 6000)
  assert.equal(settleBombers(book, now + hour - 1), '')
  assert.match(settleBombers(book, now + hour), /charges/)
  assert.equal(bomberStage(book), 'trahison')
  assert.match(watchBombers(book, '77', 'tour'), /Parcelle de littoral/)
  book.flags.push('histoire:littoral')
  assert.match(watchBombers(book, '77', 'forêt'), /lisière/)
  assert.match(watchBombers(book, '77', 'tour'), /Goreinu/)
  assert.equal(bomberSideDuelsDone(book), false)

  const { prepareGenthru } = await load('../genthruDuel')
  book.specified.push(allocate(book, '002'))
  book.free.push(allocate(book, '25008'))
  assert.match(prepareGenthru(book), /Bara et Sub/)
  playBomberSideDuel(book, '82', 0)
  playBomberSideDuel(book, '82', 0)
  assert.equal(sideDuelProgress(book, '82'), 0)
  playBomberSideDuel(book, '82', 0)
  playBomberSideDuel(book, '82', 1)
  playBomberSideDuel(book, '83', 1)
  playBomberSideDuel(book, '83', 0)
  assert.equal(bomberSideDuelsDone(book), true)
  assert.equal(prepareGenthru(book), '')
  console.log(
    'BOMBERS · échéance, ordre après Soufrabi, erreurs de duel et accès à la fosse vérifiés.',
  )
}
