import assert from 'node:assert/strict'
export async function checkCompetitions(load, { activities, inventory, imposed, challenges }) {
  const quiz = await load('quiz')
  const online = await load('competition')
  const razor = await load('razor')
  const lineup = ['Gon', 'Killua', 'Biscuit', 'Goreinu', 'Hisoka', 'Kess', 'Barry', 'Nina']

  function winRazor(book) {
    assert.equal(razor.startDodgeball(lineup.slice(1), 'Nina'), undefined)
    const match = razor.startDodgeball(lineup, 'Nina')
    assert.equal(match.challengers.inside.length, 7)
    assert.equal(challenges.revealSeaCave(book, 15, match), '')
    assert.equal(razor.callBack(match, 'challengers', 'Nina'), true)
    assert.equal(razor.callBack(match, 'challengers', 'Nina'), false)
    const fire = (target, shot) =>
      assert.equal(razor.attackPirates(match, 'Gon', { target, shot }), true)
    const receive = () => {
      const incoming = razor.pirateThrow(match)
      assert.equal(razor.defendThrow(match, incoming.heavy ? 'together' : 'catch'), true)
    }
    fire('Razor', 'charged')
    assert.equal(match.pirates.back, false)
    receive()
    for (const target of match.pirates.inside.filter((name) => name !== 'Razor')) {
      fire(target, 'direct')
      receive()
    }
    fire('Razor', 'charged')
    assert.equal(match.rebound, 'Gon')
    assert.equal(razor.resolveRebound(match, true), true)
    assert.equal(challenges.revealSeaCave(book, 14, match), '')
    return challenges.revealSeaCave(book, 15, match)
  }

  function verifyCompetition() {
    const room = {
      players: new Map([
        ['first', { name: 'Première', cards: 0, entry: quiz.newEntry() }],
        ['second', { name: 'Second', cards: 0, entry: quiz.newEntry() }],
      ]),
    }
    online.updateCollection(room, 'first', { count: 98, now: 0 })
    assert.equal(room.startsAt, undefined)
    online.updateCollection(room, 'first', { count: 99, now: 1 })
    assert.equal(room.startsAt, 1 + quiz.announcementDelay)
    const begin = room.startsAt
    assert.equal(
      online.answerCompetition(room, 'second', { index: 0, option: 0, now: begin - 1 }),
      false,
    )
    for (let i = 0; i < quiz.quizSize; i++) {
      const { options, answer } = quiz.quizQuestion(i)
      assert.equal(new Set(options).size, 5)
      const now = begin + i * quiz.questionDuration
      const view = online.competitionView(room, 'TEST', { player: 'second', now })
      assert.equal(view.question.index, i)
      assert.ok(!('answer' in view.question))
      assert.ok(online.answerCompetition(room, 'second', { index: i, option: answer, now }))
      assert.equal(
        online.answerCompetition(room, 'second', { index: i, option: answer, now }),
        false,
      )
      assert.ok(
        online.answerCompetition(room, 'first', { index: i, option: (answer + 1) % 5, now }),
      )
    }
    const finish = begin + quiz.quizSize * quiz.questionDuration
    assert.equal(
      online.answerCompetition(room, 'second', { index: quiz.quizSize, option: 0, now: finish }),
      false,
    )
    assert.equal(online.competitionView(room, 'TEST', { player: 'first', now: finish }).won, false)
    assert.equal(online.competitionView(room, 'TEST', { player: 'second', now: finish }).won, true)
    const book = inventory.createBook()
    assert.match(challenges.rulerInvitation(book, false, finish), /vainqueur/)
    challenges.rulerInvitation(book, true, finish)
    inventory.putCopy(book, book.pending.pop(), 'free')
    activities.claimRuler(book, finish)
    inventory.putCopy(book, book.pending.pop(), 'specified')
    assert.equal(quiz.collectionCount(book), 0)
    return book
  }
  const earlyWinner = verifyCompetition()
  const { hasCleared } = await load('rewardCase')
  assert.equal(hasCleared(earlyWinner), false)
  earlyWinner.specified.push(
    ...imposed
      .filter(({ id }) => id !== '000')
      .map(({ id }) => inventory.allocate(earlyWinner, id)),
  )
  assert.equal(hasCleared(earlyWinner), true)
  return winRazor
}
