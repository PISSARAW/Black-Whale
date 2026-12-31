import assert from 'node:assert/strict'

function verifyQuestJournal(progress, book) {
  book.quests = progress.restoreQuests({
    '019': { index: 1, due: 300, rewardKey: 10 },
    '041': { index: 2, due: 300, journeys: ['invalid'] },
    '079': { index: 2 },
    '083': { index: 1, rewardKey: 12, journeys: ['return'] },
    unknown: { index: 0 },
  })
  assert.deepEqual(book.quests, {
    '019': { index: 1, due: 300 },
    '041': { index: 2, journeys: [] },
    '083': { index: 1, rewardKey: 12 },
  })

  const outbound = { from: '12', target: '18' }
  progress.recordPilotJourney(book, '1039', outbound)
  assert.deepEqual(book.quests['041'].journeys, [])
  for (const followers of [1, 2])
    progress.recordPilotJourney(book, '1039', { ...outbound, followers })
  book.quests['041'].index = 3
  progress.recordPilotJourney(book, '1009', { from: '18', target: '13' })
  assert.deepEqual(book.quests['041'].journeys, ['accompanied', 'return'])

  book.pending.push({ id: '079', key: 13 }, { id: '079', key: 14 })
  progress.recordQuestPrize(book, '079', { kind: 'slots', key: 12 })
  progress.recordQuestPrize(book, '079', { kind: 'contest', key: 13 })
  assert.equal(book.quests['079'], undefined)
  for (const key of [13, 14]) progress.recordQuestPrize(book, '079', { kind: 'slots', key })
  assert.deepEqual(book.quests['079'], { index: 1, rewardKey: 13 })
}

export async function verifyCardQuests(load, server) {
  const { quests, questsById } = await load('quests/catalogue')
  const progress = await load('quests/progress')
  const shop = await load('quests/trade')
  const contest = await load('quests/september')
  const { createBook, allocate, storePending, expire, freeCapacity } = await load('book')
  const { restoreBook } = await load('restore')
  const { playSlots, meet } = await load('activities')
  const { exchangeRivals } = await load('locations')
  const { cast } = await load('spells')
  const { levy } = await load('spellAttacks')
  const { sectorEntries } = await server.ssrLoadModule('/src/lib/sectorAtlas.ts')
  const date = Date.UTC(2026, 11, 10, 12)

  verifyQuestJournal(progress, createBook())

  const excluded = new Set(['000', '002', '017', '027', '043', '046', '053', '075', '084'])
  assert.deepEqual(
    new Set(quests.map(({ id }) => id)),
    new Set(
      Array.from({ length: 100 }, (_, i) => String(i).padStart(3, '0')).filter(
        (id) => !excluded.has(id),
      ),
    ),
  )
  assert.equal(quests.length, 91)
  assert.equal(shop.regularCards.filter(({ id }) => questsById.has(id)).length, 32)

  function tournament(book) {
    const match = contest.newTournament()
    assert.equal(contest.claimSeptemberPrize(book, match, date), '')
    for (const sign of ['Feuille', 'Pierre', 'Ciseaux', 'Ciseaux', 'Pierre', 'Feuille'])
      contest.playSeptemberRound(match, sign)
    assert.equal(match.won, true)
    assert.match(contest.claimSeptemberPrize(book, match, date), /^083/)
  }

  function proveQuestAction(book, quest, index) {
    const step = quest.steps[index]
    if (step.proof?.journey) {
      assert.match(
        progress.doQuestAction(book, quest, { site: step.site, index, now: date }),
        /manifeste/,
      )
      const flight = step.proof.journey === 'accompanied'
      const copy = allocate(book, flight ? '1039' : '1009')
      book.free.push(copy)
      book.visited = ['12', '18', '13']
      if (flight) meet(book, 'lat')
      const spell = {
        book,
        copy,
        target: flight ? '18' : '13',
        city: flight ? '12' : '18',
        inSector: true,
        now: date,
        travel() {},
      }
      assert.match(cast(spell), flight ? /Accompagnement/ : /Arrivée/)
    } else if (step.proof) {
      assert.match(
        progress.doQuestAction(book, quest, { site: step.site, index, now: date }),
        /^Matérialise/,
      )
      book.material.push(allocate(book, step.proof.id))
      if (step.proof.form === 'equipped') book.equipped.push(step.proof.id)
    }
  }

  function verifyQuestAction(book, quest, index) {
    const step = quest.steps[index]
    proveQuestAction(book, quest, index)
    if (step.exercise === 'levitate') {
      assert.match(
        progress.doQuestAction(book, quest, {
          site: step.site,
          index,
          now: date + 12 * 3_600_000,
        }),
        /soleil/,
      )
    }
    const result = progress.doQuestAction(book, quest, { site: step.site, index, now: date })
    assert.match(result, /validée|terminée/, `${quest.id}/${index} · ${result}`)
  }

  function completeQuest(book, quest, site) {
    assert.equal(progress.beginQuest(book, quest, 'nonexistent'), '')
    progress.beginQuest(book, quest, site)
    for (const [index, step] of quest.steps.entries()) {
      assert.equal(book.quests[quest.id].index, index)
      book = restoreBook(JSON.parse(JSON.stringify(book)))
      if (step.kind === 'choice') {
        const wrong = step.options.findIndex(({ correct }) => !correct)
        const right = step.options.findIndex(({ correct }) => correct)
        assert.ok(wrong >= 0 && right >= 0, quest.id)
        assert.match(
          progress.solveQuestChoice(book, quest, {
            site: step.site,
            index,
            option: wrong,
            now: date,
          }),
          /reprendre/,
        )
        assert.equal(
          progress.solveQuestChoice(book, quest, {
            site: 'nonexistent',
            index,
            option: right,
            now: date,
          }),
          '',
        )
        progress.solveQuestChoice(book, quest, {
          site: step.site,
          index,
          option: right,
          now: date,
        })
      } else if (step.kind === 'action') {
        verifyQuestAction(book, quest, index)
      } else if (step.kind === 'wait') {
        const offset = book.field.offset
        assert.ok(book.quests[quest.id].due > date + offset)
        progress.waitForQuest(book, quest, { site: step.site, index, now: date })
        assert.equal(book.field.offset, offset + step.duration)
      }
      assert.equal(book.quests[quest.id].index, index + 1, `${quest.id}/${index}`)
    }
    const last = quest.steps.at(-1).site
    const crowded = restoreBook(book)
    crowded.pending = Array.from({ length: freeCapacity }, (_, i) => ({
      id: '607',
      key: i + 1,
      expires: date + 100_000,
    }))
    assert.match(
      progress.claimQuest(crowded, quest, { site: last, now: date }),
      /^Conversion impossible/,
    )
    assert.equal(crowded.quests[quest.id].rewardKey, undefined)
    assert.match(
      progress.claimQuest(book, quest, { site: last, now: date }),
      new RegExp(`^${quest.id}`),
    )
    assert.match(progress.claimQuest(book, quest, { site: last, now: date }), /déjà/)
    return book
  }

  for (const quest of quests) {
    let book = createBook()
    book.jenny = 10_000
    const site = quest.steps[0].site
    for (const step of quest.steps)
      assert.ok(sectorEntries[step.site], `${quest.id} · ${step.site}`)
    if (quest.id === '083') tournament(book)
    else if (quest.id === '079') {
      book.luck = 'star'
      assert.match(playSlots(book, date, 'rainbow'), /079/)
    } else {
      book = completeQuest(book, quest, site)
    }
    const key = book.quests[quest.id].rewardKey
    assert.equal(book.pending.find(({ id }) => id === quest.id)?.key, key)
    expire(book, date + 61_000)
    assert.match(
      progress.claimQuest(book, quest, { site: quest.steps.at(-1).site, now: Date.now() }),
      new RegExp(`^${quest.id}`),
    )
    assert.equal(book.pending.at(-1).key, key)
    storePending(book, key, 'specified')
    assert.ok(
      book.specified.some(({ id }) => id === quest.id),
      quest.id,
    )
  }

  const timed = createBook()
  const astral = questsById.get('019')
  progress.beginQuest(timed, astral, '42')
  progress.doQuestAction(timed, astral, { site: '42', index: 0, now: date })
  assert.match(
    progress.solveQuestChoice(timed, astral, {
      site: '42',
      index: 1,
      option: 0,
      now: date + 86_400_000,
    }),
    /écoulé/,
  )
  assert.equal(timed.quests['019'].index, 0)

  const book = createBook()
  book.jenny = 20_000
  for (let i = 0; i < 49; i++) shop.buySupply(book, '39', 'food')
  shop.buySupply(book, '52', 'fuel')
  assert.match(shop.buyRankB(book, '39', { id: '021', now: date }), /50 achats/)
  assert.match(shop.buySupply(book, '39', 'food'), /habitué/)
  const restored = restoreBook(JSON.parse(JSON.stringify(book)))
  assert.equal(shop.purchaseCount(restored, '39'), 50)
  assert.equal(shop.purchaseCount(restored, '52'), 1)
  assert.match(shop.buyRankB(restored, '52', { id: '021', now: date }), /50 achats/)
  assert.match(shop.buyRankB(restored, '39', { id: '001', now: date }), /rang B/)
  assert.match(shop.buyRankB(restored, '39', { id: '021', now: date }), /^021/)
  assert.equal(restored.jenny, 20_000 - 51 * 100 - shop.regularPrice)
  assert.deepEqual(restored.field.stock, { food: 50, fuel: 1 })

  restored.free.push(allocate(restored, '073'))
  assert.match(shop.tradeRareCards(restored, false, date), /Échange conclu/)
  assert.deepEqual(
    restored.pending.slice(-3).map(({ id }) => id),
    ['001', '005', '051'],
  )
  assert.equal(
    restored.free.some(({ id }) => id === '073'),
    false,
  )

  const raider = createBook()
  exchangeRivals.forEach(({ id }) => meet(raider, id))
  raider.luck = 'star'
  const context = { book: raider, now: date, inSector: true, site: '62', position: { x: 0, y: 0 } }
  assert.match(levy(context).message, /4 carte/)
  assert.match(levy(context).message, /4 carte/)
  assert.deepEqual(raider.pending.map(({ id }) => id).sort(), [
    '024',
    '029',
    '042',
    '053',
    '065',
    '080',
    '085',
    '085',
  ])
  console.log(
    '91 quêtes testées, avec reprises après sauvegarde, récompenses et voies d’obtention attestées.',
  )
}
