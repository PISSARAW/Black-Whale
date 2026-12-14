import { verifyBomberChapter } from './check-bomber-chapter.mjs'
import { verifyRemotePunch } from './check-remote-punch.mjs'
import { verifyRivalCircuit, verifyRoadParley } from './check-rival-circuit.mjs'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { verifyCardQuests } from './card-quest-scenarios.mjs'
import { verifyCardRules } from './card-rule-scenarios.mjs'
import { cardFixture, verifyOutcome, verifyNextStep } from './card-play-fixtures.mjs'

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
})
const load = (file) => server.ssrLoadModule(`/src/lib/cards/${file}.ts`)

try {
  const { catalogue, imposed, spells } = await load('catalogue')
  const inventory = await load('book')
  const activities = await load('activities')
  const { quests } = await load('quests/catalogue')
  const { observeRadioRat, radioRatActors } = await load('effects/radioRat')
  const challenges = await load('effects/challengeRewards')
  const { resolvePoker, monsters } = await load('effects/encounters')
  const { cities, materialPlaces } = await load('locations')
  const { cast } = await load('spells')
  const { gainInScene, sceneArtifacts, exposeInScene } = await load('effects/stage')
  const { actionForArtifact, aimAt, alternateArtifact, completeAim } =
    await load('effects/worldActions')
  const { settleField } = await load('effects/play')
  const { day, hour } = await load('effects/state')
  const cards = catalogue.filter(({ category }) => category === 'specified' || category === 'free')
  assert.equal(cards.length, 144)
  const failures = []
  const browserFixtures = []

  function rig() {
    const { id: city, point: position } = cities[0]
    const book = inventory.createBook()
    const cues = []
    const now = Date.now()
    const context = {
      book,
      city,
      position,
      now,
      heal: () => true,
      travel(point) {
        context.position = point
      },
      visitSite(site) {
        context.site = site
      },
      showSite(site) {
        context.shown = site
      },
      leave() {
        book.outside = true
      },
      stage: {
        locate(reach = 1.4) {
          return { sector: context.sector, point: { x: position.x + reach, y: position.y } }
        },
        emit(kind, id, presentation) {
          cues.push({ kind, id, ...presentation })
        },
        revision: () => cues.length,
      },
    }
    return { book, context, cues, now }
  }

  function store(ctx, copy, id) {
    if (!copy) return
    const { book, stage } = ctx
    copy.placement ??= stage.locate()
    const prop = sceneArtifacts(book).find(({ key }) => key === copy.key)
    assert.ok(prop, 'Carte à ramasser absente du terrain')
    if (id === '163') {
      inventory.storePending(book, copy.key, 'free')
    } else {
      actionForArtifact(ctx, prop, () => {}).run()
    }
    return inventory.owned(book).find(({ key }) => key === copy.key)
  }

  function lottery(ctx, id) {
    const previous = Math.random
    const { book } = ctx
    const pool = cards.filter(
      ({ id: candidate }) =>
        !['000', '002', '017', '075', '084', '102', '110', '163', '263', '266'].includes(candidate),
    )
    const index = pool.findIndex((entry) => entry.id === id)
    assert.notEqual(index, -1, 'Acquisition hors loterie à spécifier')
    const copy = inventory.allocate(book, '1032')
    book.free.push(copy)
    try {
      Math.random = () => (index + 0.5) / pool.length
      cast({ ...ctx, copy, target: 'self', detail: '' })
    } finally {
      Math.random = previous
    }
    return book.free.find((item) => item.key === copy.key && item.id === id)
  }

  function browserLotteryRoll(book, id, key) {
    const input = structuredClone(book)
    const probe = input.free.find((item) => item.key === key)
    assert.ok(probe, 'Le tirage doit remplacer la carte en poche libre')
    probe.id = '1032'
    delete input.luck
    const previous = Math.random
    try {
      // The product validates the actual weighted pool, including cards held by rivals.
      for (let step = 0; step < 288; step++) {
        const value = (step + 0.5) / 288
        Math.random = () => value
        if (activities.lotteryResult(input) === id) return value
      }
    } finally {
      Math.random = previous
    }
    throw new Error(`Carte absente du tirage préparé · ${id}`)
  }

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
      assert.equal(razor.attackPirates(match, 'Gon', target, shot), true)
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
    online.updateCollection(room, 'first', 98, 0)
    assert.equal(room.startsAt, undefined)
    online.updateCollection(room, 'first', 99, 1)
    assert.equal(room.startsAt, 1 + quiz.announcementDelay)
    const begin = room.startsAt
    assert.equal(online.answerCompetition(room, 'second', 0, 0, begin - 1), false)
    for (let i = 0; i < quiz.quizSize; i++) {
      const { options, answer } = quiz.quizQuestion(i)
      assert.equal(new Set(options).size, 5)
      const now = begin + i * quiz.questionDuration
      const view = online.competitionView(room, 'TEST', 'second', now)
      assert.equal(view.question.index, i)
      assert.ok(!('answer' in view.question))
      assert.ok(online.answerCompetition(room, 'second', i, answer, now))
      assert.equal(online.answerCompetition(room, 'second', i, answer, now), false)
      assert.ok(online.answerCompetition(room, 'first', i, (answer + 1) % 5, now))
    }
    const finish = begin + quiz.quizSize * quiz.questionDuration
    assert.equal(online.answerCompetition(room, 'second', quiz.quizSize, 0, finish), false)
    assert.equal(online.competitionView(room, 'TEST', 'first', finish).won, false)
    assert.equal(online.competitionView(room, 'TEST', 'second', finish).won, true)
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

  const obtain = {
    '000': ({ book, now }) => {
      book.specified = imposed
        .filter(({ id }) => id !== '000')
        .map(({ id }) => inventory.allocate(book, id))
      challenges.rulerInvitation(book, true, now)
      const invitation = book.pending.pop()
      assert.equal(invitation?.id, '110')
      inventory.putCopy(book, invitation, 'free')
      activities.claimRuler(book, now)
    },
    '002': ({ book, now }) => {
      assert.match(challenges.acquireSeaCave(book, now), /Bats les pirates/)
      assert.match(winRazor(book), /Razor est battu/)
      challenges.waitForSeaCave(book, now)
      challenges.acquireSeaCave(book, Date.now())
    },
    '017': ({ book, now }) => exchangeFor(book, now),
    '027': ({ book, now }) => {
      assert.match(activities.tradePasses(book, now), /064/)
      book.free.push(inventory.allocate(book, '064'))
      activities.tradePasses(book, now)
      assert.equal(book.free.length, 0)
    },
    '043': ({ book, now }) => poker(book, now),
    '046': ({ book, now }) => challenges.rescueGoldGirl(book, 5, now),
    '053': ({ book }) => {
      challenges.waitForBeetles(book, Date.now())
      challenges.captureBeetles(book, Date.now())
    },
    '075': ({ context, now }) => village(context, now),
    '083': ({ book, now }) => contest(book, '083', now),
    '084': ({ book, now }) => contest(book, '084', now),
    102: ({ book, now }) => exchangeFor(book, now, true),
    110: ({ book, now }) => {
      assert.match(challenges.rulerInvitation(book, false, now), /vainqueur/)
      book.specified = imposed
        .filter(({ id }) => id !== '000')
        .map(({ id }) => inventory.allocate(book, id))
      challenges.rulerInvitation(book, true, now)
    },
    163: ({ book, now }) => villagers(book, now),
    263: ({ context, now }) => village(context, now),
    266: ({ book, now }) => {
      book.jenny = activities.passagePrice
      activities.buyPassage(book, now)
      assert.equal(book.jenny, 0)
    },
    10388: ({ book, now }) => challenges.rescueGoldGirl(book, 5, now),
    1217: ({ book, now }) => {
      activities.beginMeal(book, now)
      for (let i = 1; i < 4; i++) activities.takeBite(book, now + i * 1000)
    },
  }

  function poker(book, now) {
    const hand = (values, suits) => values.map((value, i) => ({ value, suit: suits[i] }))
    const winner = hand([10, 11, 12, 13, 14], ['♠', '♠', '♠', '♠', '♠'])
    const loser = hand([2, 3, 5, 6, 8], ['♦', '♥', '♣', '♦', '♠'])
    resolvePoker(book, now, [loser, winner])
    assert.equal(book.pending.length, 0)
    resolvePoker(book, now, [winner, loser])
  }

  function contest(book, id, now) {
    challenges.winContest(book, id, { inspected: false, mark: 2, chosen: 2, now })
    assert.equal(book.pending.length, 0)
    challenges.winContest(book, id, { inspected: true, mark: 2, chosen: 2, now })
  }

  function exchangeFor(book, now, voucher) {
    book.free = spells.map(({ id }) => inventory.allocate(book, id))
    if (voucher) book.rivals.mot = Array.from({ length: 3 }, () => inventory.allocate(book, '017'))
    activities.exchangeSpells(book, now)
    assert.equal(book.free.length, 0)
  }

  function villagers(book, now) {
    assert.match(challenges.convertVillagers(book, now), /retour/)
    book.jenny = activities.villageGift
    activities.helpVillage(book)
    book.flags.push('retour-village')
    challenges.convertVillagers(book, now)
  }

  function village(ctx, now) {
    villagers(ctx.book, now)
    store(ctx, ctx.book.pending.at(-1), '163')
    contest(ctx.book, '084', now)
    const necklace = store(ctx, ctx.book.pending.at(-1), '084')
    gainInScene(ctx, necklace)
    const prop = sceneArtifacts(ctx.book).find(({ key }) => key === necklace.key)
    actionForArtifact(ctx, prop, () => {}).run()
    activities.cureVillage(ctx.book, now)
  }

  function acquire(test, id) {
    const { context: ctx, book } = test
    if (id === '711') {
      const position = ctx.position
      const [armor] = radioRatActors(book)
      observeRadioRat(book, armor.point, false)
      assert.equal(radioRatActors(book).length, 1)
      observeRadioRat(book, armor.point, true)
      const [, rat] = radioRatActors(book)
      ctx.position = armor.point
      actionForArtifact(ctx, rat, () => {}).run()
      assert.equal(book.pending.length, 0)
      ctx.position = rat.point
      actionForArtifact(ctx, rat, () => {}).run()
      actionForArtifact(ctx, rat, () => {}).run()
      assert.equal(book.pending.length, 1)
      assert.equal(book.field.fields['biscuit:repere-gyo'], '1')
      ctx.position = position
      return store(ctx, book.pending[0], id)
    }
    if (id === '585' || id === '697') {
      const field = (source, mode = 'ten') => {
        const prop = sceneArtifacts(book).find(source)
        assert.ok(prop)
        const context = { ...ctx, position: prop.point, readNen: () => ({ mode }) }
        return actionForArtifact(context, prop, () => {}).run()
      }
      const locate = (source) => (prop) => prop.source === source
      const beast = (prop) => prop.id === id && prop.wild
      if (id === '585') {
        field(locate('horse-white'))
        assert.ok(!book.field.fields['créature:585'])
        field(locate('horse-white'), 'zetsu')
        field(locate('horse-red'))
        field(beast)
      } else {
        field(beast)
        field(locate('lizard-mole'))
      }
      assert.equal(book.pending.filter((copy) => copy.id === id).length, 1)
      return store(
        ctx,
        book.pending.find((copy) => copy.id === id),
        id,
      )
    }
    if (obtain[id]) {
      obtain[id](test)
      if (id === '263') return inventory.owned(book).find((copy) => copy.id === id)
      return store(
        ctx,
        book.pending.find((copy) => copy.id === id),
        id,
      )
    }
    const natural = sceneArtifacts(book).find(
      (prop) => prop.id === id && (prop.wild || prop.station === 'gather'),
    )
    if (['21449', '25003', '25008'].includes(id)) assert.equal(natural?.station, 'gather')
    if (natural) {
      actionForArtifact(ctx, natural, () => {}).run()
      return store(
        ctx,
        book.pending.find((copy) => copy.id === id),
        id,
      )
    }
    return lottery(ctx, id)
  }

  function execute(test, source, spec) {
    const { context: ctx, book } = test
    let aiming
    const entry = spec.alternate ? alternateArtifact : actionForArtifact
    const interact = entry(ctx, source, (aim) => {
      aiming = aim
    })
    assert.ok(interact, 'Pas d’action depuis l’objet')
    const result = interact.run()
    if (spec.targetKeys) {
      for (const key of spec.targetKeys) {
        assert.ok(aiming, 'Le ciblage ne s’ouvre pas')
        const prop = sceneArtifacts(book, ctx.sector).find(
          (item) => item.key === key || item.copyKey === key,
        )
        assert.ok(prop, `Cible ${key} absente`)
        const step = aimAt(book, aiming, prop)
        if (step.aim) aiming = step.aim
        else return completeAim(ctx, aiming, step)
      }
    }
    if (aiming?.input)
      return completeAim(ctx, aiming, { target: spec.target ?? '', detail: spec.detail ?? '' })
    const choice = sceneArtifacts(book, ctx.sector).find(
      (item) => item.choice?.value === spec.target,
    )
    if (choice?.choice) return actionForArtifact(ctx, choice, () => {}).run()
    return result
  }

  for (const { id, name } of cards) {
    try {
      const test = rig()
      const { book, context, cues, now } = test
      const copy = acquire(test, id)
      assert.equal(copy?.id, id, 'Objet non obtenu par la voie testée')
      const spec = cardFixture(test, id, { inventory, activities, hour, day })
      if (process.env.GREED_CARD_FIXTURES) {
        const { target, detail, targetKeys, equip, equipOnly, finish } = spec
        const route = obtain[id]
          ? 'quest'
          : monsters.some((c) => c.id === id) || ['21449', '25003', '25008'].includes(id)
            ? 'ground'
            : 'lottery'
        const roll = route === 'lottery' ? browserLotteryRoll(book, id, copy.key) : undefined
        browserFixtures.push({
          id,
          key: copy.key,
          name,
          book: structuredClone(book),
          route,
          roll,
          present: spec.present?.map(({ key }) => key),
          site: materialPlaces[id],
          target,
          detail,
          targetKeys,
          equip,
          equipOnly,
          finish,
        })
      }
      gainInScene(context, copy)
      const material = book.material.find((item) => item.key === copy.key)
      assert.ok(material, 'Gain a échoué')
      const place = materialPlaces[id]
      if (place && id !== '002' && id !== '057') context.site = context.sector = place
      if (id === '003') material.started = now - 121_000
      spec.prepare?.({ book, material, context })
      spec.present?.forEach((shown) => exposeInScene(book, shown, context.stage))
      let source = sceneArtifacts(book, context.sector).find(
        (item) => item.key === material.key || item.materialKey === material.key,
      )
      assert.ok(source, 'Objet ou station absent du décor')
      if (spec.equip) {
        execute(test, source, {})
        assert.ok(book.equipped.includes(id), 'Objet non équipé')
        if (spec.equipOnly) {
          verifyOutcome(test, id, material)
          console.log(`${id}\t${name}\t${obtain[id] ? 'quête/échange' : 'loterie'}\téquipé`)
          continue
        }
      }
      if (id === '097') execute(test, source, { alternate: true })
      const before = cues.length
      if (id === '017') {
        context.heal = () => false
        execute(test, source, {})
        assert.equal(cues.length, before, 'L’Archange exige une blessure')
        context.heal = () => true
      }
      if (id === '080') {
        context.indoors = true
        execute(test, source, {})
        assert.equal(cues.length, before, 'La pierre exige le soleil')
        context.indoors = false
      }
      if (id === '098') {
        book.field.stock.gold = 4
        execute(test, source, {})
        assert.equal(cues.length, before, 'La ration exige 5 g d’or')
        book.field.stock.gold = 5
      }
      const baseline = cues.length
      const message = execute(test, source, spec)
      assert.ok(
        cues.length > baseline,
        `Pas de manifestation après l’action (${message ?? 'sans résultat'})`,
      )
      verifyOutcome(test, id, material)
      if (spec.finish) {
        settleField(book, now + spec.finish, context.stage)
        spec.after?.(book, material)
      }
      verifyNextStep(test, { id, material }, (next, alternate) => {
        source = sceneArtifacts(book, context.sector).find(
          (item) => item.key === material.key || item.materialKey === material.key,
        )
        assert.ok(source)
        return execute(test, source, { ...next, alternate })
      })
      console.log(
        `${id}\t${name}\t${obtain[id] ? 'quête/échange' : monsters.some((c) => c.id === id) ? 'capture' : ['21449', '25003', '25008'].includes(id) ? 'terrain' : 'loterie'}\t${message ?? 'dans le décor'}`,
      )
    } catch (error) {
      failures.push(`${id} ${name} · ${error.message}`)
    }
  }

  if (failures.length) console.error(failures.join('\n'))
  assert.equal(failures.length, 0, 'Parcours incomplets')
  await verifyRivalCircuit(load)
  await verifyRoadParley(load)
  await verifyBomberChapter(load)
  await verifyRemotePunch(load)
  await verifyCardQuests(load, server)
  await verifyCardRules(load, rig)
  console.log('Refus, plafonds, échéances et combinaisons vérifiés.')
  if (process.env.GREED_QUEST_FIXTURES) {
    const { visitDestination } = await server.ssrLoadModule('/src/lib/worldPassages.ts')
    const { sectorEntrances } = await server.ssrLoadModule('/src/lib/sectorEntrances.ts')
    const { cityArrival } = await server.ssrLoadModule('/src/lib/townRoads.ts')
    const sites = new Set(quests.flatMap(({ steps }) => steps.map(({ site }) => site)))
    for (const site of [
      '16',
      '32',
      '33',
      '34',
      '39',
      '40',
      '50',
      '57',
      '67',
      '68',
      '77',
      '80',
      '82',
      '83',
    ])
      sites.add(site)
    const points = Object.fromEntries(
      [...sites].map((site) => {
        const point = visitDestination(site)
        return [site, point && (cityArrival(point) ?? point)]
      }),
    )
    writeFileSync(
      process.env.GREED_QUEST_FIXTURES,
      JSON.stringify({
        book: inventory.createBook(),
        quests,
        points,
        entrances: sectorEntrances.map(({ entry }) => entry),
      }),
    )
  }
  if (process.env.GREED_CARD_FIXTURES)
    writeFileSync(process.env.GREED_CARD_FIXTURES, JSON.stringify(browserFixtures))
  console.log(`${cards.length} parcours acquisition → rangement → Gain → action terrain vérifiés.`)
} finally {
  await server.close()
}
