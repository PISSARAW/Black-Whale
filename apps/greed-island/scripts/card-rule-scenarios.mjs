import assert from 'node:assert/strict'

export async function verifyCardRules(load, rig) {
  const { allocate, convert, gain, expire, storageTime } = await load('book')
  const { restoreBook } = await load('restore')
  const { useObject, dispelWithNecklace } = await load('objects')
  const { effectsOf } = await load('effects/registry')
  const { settleField } = await load('effects/play')
  const { day, hour } = await load('effects/state')
  const { challengeLatarza } = await load('spellAttacks')
  const { playSlots, slotsBroken, changeSlotMachine, lotteryResult, meet } =
    await load('activities')
  const { cardsByNumber } = await load('catalogue')
  const { sealCase, openReward } = await load('rewardCase')
  const { materialForm } = await load('effects/stage')
  assert.equal(materialForm('001'), 'gateway')
  assert.equal(materialForm('041'), 'egg')
  assert.equal(materialForm('25008'), 'stone')
  assert.equal(materialForm('unknown'), 'tool')

  function object(id) {
    const { book, context, now, cues } = rig()
    const copy = allocate(book, id)
    book.free.push(copy)
    gain(book, copy)
    const material = book.material[0]
    const using = { ...context, material, now: Date.now(), target: '', detail: '' }
    return {
      book,
      material,
      context: using,
      now,
      cues,
      use(input = {}) {
        return useObject({ ...using, ...input })
      },
      effect(index, input = {}) {
        return effectsOf(id)[index].run({ ...using, ...input })
      },
    }
  }

  function water() {
    const { book, use, material } = object('003')
    const clock = material.started
    assert.match(use({ now: clock + 59_999 }), /un litre par minute/)
    book.field.offset += 120_000
    assert.match(use({ now: clock }), /2 L/)
    assert.equal(book.field.stock.water, 2)
    assert.match(use({ now: clock }), /un litre par minute/)
    const restored = restoreBook(JSON.parse(JSON.stringify(book)))
    assert.equal(restored.material[0].startedOffset, material.startedOffset)
  }

  function storage() {
    const { book, now } = rig()
    assert.ok(convert(book, '017', now))
    assert.ok(convert(book, '017', now))
    assert.ok(convert(book, '017', now))
    assert.equal(convert(book, '017', now), false)
    expire(book, now + storageTime - 1)
    assert.equal(book.pending.length, 3)
    expire(book, now + storageTime)
    assert.equal(book.pending.length, 0)
    assert.ok(book.material.every(({ expired }) => expired))
    assert.ok(convert(book, '017', now + storageTime))
  }

  function dice() {
    const { book, material, use, now, cues } = object('025')
    assert.ok(material)
    const random = Math.random
    book.jenny = 25_000
    try {
      Math.random = () => 0.79
      assert.match(use(), /Étoile/)
      const revision = cues.length
      assert.match(use(), /précédent/)
      assert.equal(cues.length, revision)
      const reward = lotteryResult(book)
      assert.ok(['A', 'S', 'SS'].includes(cardsByNumber.get(reward)?.rank))
      assert.equal(book.luck, undefined)
      for (let i = 0; i < 5; i++) {
        Math.random = () => (i % 2 ? 0.79 : 0.55)
        assert.match(use(), /Étoile/)
        assert.match(playSlots(book, now), /7 · 7 · 7/)
        assert.equal(book.pending.at(-1)?.id, i % 2 ? '066' : '064')
        assert.equal(slotsBroken(book), i === 4)
      }
      assert.match(playSlots(book, now), /hors service/)
      changeSlotMachine(book)
      assert.equal(slotsBroken(book), false)
      Math.random = () => 0.03
      assert.match(use(), /Crâne/)
      assert.equal(book.streak, 0)
      assert.match(playSlots(book, now), /sans trois 7/)
    } finally {
      Math.random = random
    }
  }

  function expiringStates() {
    const astral = object('019')
    astral.effect(0)
    const end = astral.book.field.conditions.astral.until
    assert.equal(end, astral.context.now + day)
    settleField(astral.book, end - 1)
    assert.ok(astral.book.field.conditions.astral)
    settleField(astral.book, end)
    assert.equal(astral.book.field.fields.forme, 'Fantôme')
    assert.match(astral.effect(1, { now: end }), /rejoint/)
    const mermaid = object('049')
    assert.match(mermaid.effect(1), /bassin/)
    mermaid.book.field.stock.water = 1
    mermaid.effect(0)
    mermaid.effect(1)
    assert.equal(mermaid.book.field.conditions.chant.until, mermaid.context.now + hour)
  }

  function combinations() {
    const gold = object('046')
    gold.effect(0)
    gold.effect(0)
    assert.equal(gold.book.field.stock.gold, 500)
    gold.effect(0, { now: gold.context.now + day })
    assert.equal(gold.book.field.stock.gold, 1000)
    const dog = object('098')
    dog.book.field.stock.gold = 10
    dog.effect(0)
    assert.match(dog.effect(0), /déjà/)
    assert.equal(dog.book.field.stock.silver, 1000)
    dog.effect(0, { now: dog.context.now + day })
    assert.equal(dog.book.field.stock.gold, 0)
    assert.equal(dog.book.field.stock.silver, 2000)
    const jade = object('073')
    meet(jade.book, 'lat')
    meet(jade.book, 'mot')
    jade.effect(0)
    assert.match(challengeLatarza(jade.book, jade.now), /détourne/)
    assert.equal(jade.book.field.conditions.jade, undefined)
    assert.equal(jade.book.rivalMoves.mot, 'start')
  }

  function equipment() {
    const bow = object('086')
    assert.match(bow.use(), /équiper/)
    bow.book.equipped.push('086')
    for (let i = 1; i <= 10; i++) {
      bow.use({ leave: () => {} })
      assert.equal(bow.material.uses, i)
    }
    assert.match(bow.use(), /flèche/)
    const snake = object('096')
    const rock = allocate(snake.book, '21449')
    const offering = allocate(snake.book, '046')
    snake.book.free.push(rock, offering)
    assert.match(snake.use({ target: String(rock.key) }), /rang C/)
    assert.equal(snake.book.pending.length, 0)
    snake.use({ target: String(offering.key) })
    assert.equal(snake.book.pending.at(-1)?.id, '1015')
    assert.ok(snake.book.free.some(({ key }) => key === rock.key))
    const necklace = object('084')
    necklace.book.equipped.push('084')
    const disguised = { ...allocate(necklace.book, '002'), original: '1039' }
    necklace.book.free.push(disguised)
    dispelWithNecklace({ ...necklace.context, copy: disguised })
    assert.equal(necklace.book.free[0].id, '1039')
    assert.equal(necklace.book.free[0].original, undefined)
  }

  function rewardCase() {
    const { book } = rig()
    book.flags.push('souverain')
    book.free.push(allocate(book, '081'), allocate(book, '084'), {
      ...allocate(book, '002'),
      original: '1039',
    })
    book.exportKeys = book.free.map(({ key }) => key)
    assert.ok(sealCase(book))
    book.outside = true
    const [planet, necklace, cover] = book.carry
    assert.match(openReward(book, cover.key), /Collier du Paladin/)
    assert.match(openReward(book, planet.key), /Planète bleue/)
    assert.match(openReward(book, necklace.key), /Collier du Paladin/)
    assert.match(openReward(book, cover.key), /dissipe/)
    assert.equal(cover.id, '1039')
    assert.match(openReward(book, cover.key), /Kaïto/)
  }

  for (const test of [water, storage, dice, expiringStates, combinations, equipment, rewardCase])
    test()
}
