import { describe, expect, it } from 'vitest'
import { floorOf } from './blueprint'
import {
  ANSWER_CARDS,
  DEALER_AT,
  GUEST_AT,
  HIDEOUT_OFFICE,
  HIDEOUT_TIER,
  TABLE_HEIGHT,
  TABLE_KINDS,
  BOOK_AT,
  CAT_AT,
  CAT_ON_HER,
  CHIMERA_AT,
  SPRITE_AT,
  askMorena,
  dealerStage,
  exposureNow,
  moveFor,
  dealTheGame,
  infectionAfter,
  leaveTheTable,
  narrowTheAnswer,
  playTechnique,
  settle,
  tableauOf,
  takeTheDeal,
  type AnswerCard,
  type MorenaGame,
  type TableKind,
} from './morena'
import { ship, first, last, caught_, clean, withTechnique } from './morena.fixtures'

describe('reading her hand', () => {
  const office = ship.spaces.get(HIDEOUT_OFFICE)!
  const floor = floorOf(office, ship.plans.get(HIDEOUT_TIER)!.tier)

  it('turns the fan face up, and the table draws it face up', () => {
    const played = playTechnique(withTechnique('scout'), { random: clean })
    expect(played.read).toBe(true)
    const fan = tableauOf(played, floor).filter((thing) => thing.id.startsWith('question-'))
    expect(fan.every((card) => card.stage === 1)).toBe(true)
  })

  it('puts the question itself on the card, and only once it has been read', () => {
    // Face down is a card with nothing on it: a table that prints the question
    // on a card the guest has not paid for has given the game away.
    const blind = tableauOf(withTechnique('scout'), floor)
    expect(blind.filter((thing) => thing.id.startsWith('question-'))).not.toHaveLength(0)
    for (const card of blind.filter((thing) => thing.id.startsWith('question-'))) {
      expect(card.face).toBeUndefined()
    }

    const read = tableauOf(playTechnique(withTechnique('scout'), { random: clean }), floor)
    for (const card of read.filter((thing) => thing.id.startsWith('question-'))) {
      expect(card.face).toBe(card.id.slice('question-'.length))
    }
  })

  it('draws the guest their own cards, whatever the technique in hand', () => {
    // They are their own cards and always have been, so a hand is legible
    // before anything has been spent on anything.
    for (const card of tableauOf(dealTheGame(), floor).filter((thing) =>
      thing.id.startsWith('hand-'),
    )) {
      expect(card.face).toBe(card.id.slice('hand-'.length))
    }
  })

  it('makes foresight true rather than likely', () => {
    // Told that the X goes, the X goes — whatever the shuffle would have said.
    const foretold = playTechnique(withTechnique('dowsing'), { random: last })
    expect(foretold.foreseen).toBe('x')
    const asked = askMorena(foretold, 'goal', { random: first })
    expect(asked.graveyard).toEqual(['x'])
  })

  it('spends the foresight on the round it was bought for', () => {
    const foretold = playTechnique(withTechnique('dowsing'), { random: last })
    expect(askMorena(foretold, 'goal', { random: first }).foreseen).toBeNull()
  })

  it('costs the wider words when the chain is seen, which it usually is', () => {
    const seen = playTechnique(withTechnique('dowsing'), { random: caught_ })
    expect(seen.manipulated).toBe(true)
    expect(seen.hand).toEqual(['yes', 'no'])
    expect(seen.log.some((beat) => beat.kind === 'played' && beat.seen)).toBe(true)
  })

  it('cannot be seen at all when it is lived under Zetsu', () => {
    // Parallel Future is priced at zero exposure, so the roll is irrelevant.
    // It needs ten seconds to take back, so an exchange is played first.
    const lived = askMorena(withTechnique('future'), 'goal', { random: last })
    const seen = playTechnique(lived, { random: caught_ })
    expect(seen.manipulated).toBe(false)
    expect(seen.forced).toEqual(['x'])
  })

  it('runs out: a one-shot is a one-shot', () => {
    const lived = askMorena(withTechnique('future'), 'goal', { random: last })
    const game = playTechnique(lived, { random: clean })
    const again = playTechnique(game, { random: clean })
    expect(again).toBe(game)
    expect(game.spent).toBe(1)
  })
})

describe('hiding your own', () => {
  it('suspends an exchange without it counting as walking out', () => {
    const before = withTechnique('melody')
    const passed = playTechnique(before, { random: caught_ })
    expect(passed.manipulated).toBe(false)
    expect(passed.ending).toBeNull()
    expect(passed.round).toBe(before.round + 1)
    // And it costs no answer, which is the whole of it.
    expect(passed.hand).toEqual(before.hand)
  })

  it('forges a card the table cannot read, and the kiss reads it', () => {
    let game = playTechnique(withTechnique('disguise'), { random: clean })
    expect(game.forged).toBe('no')
    expect(game.manipulated).toBe(false)

    // Down to the deal, with the forgery still in hand.
    game = { ...game, phase: 'deal', graveyard: ['x'] }
    const kissed = takeTheDeal(game, 'x')
    expect(kissed.manipulated).toBe(true)
    expect(kissed.log.some((beat) => beat.kind === 'exposed')).toBe(true)
  })

  it('has nothing left to expose once she has taken the forgery herself', () => {
    const game = playTechnique(withTechnique('disguise'), { random: clean })
    // She reaches for the forged card, which puts it out of reach of the kiss.
    const taken = askMorena(game, 'goal', { random: () => 0.999 })
    expect(taken.graveyard.at(-1)).toBe('no')
    expect(taken.forged).toBeNull()
  })

  it('buys a draw with her senses, and pays the abandonment for it', () => {
    const blinded = playTechnique(withTechnique('senses'), { random: clean })
    expect(blinded.phase).toBe('over')
    expect(blinded.verdict).toBe('cancelled')
    expect(blinded.ending).toBe('abandoned')
    expect(blinded.manipulated).toBe(true)
    expect(infectionAfter(blinded).said).toBe(false)
  })
})

describe('making stakes', () => {
  it('takes a card back out of the graveyard without the kiss', () => {
    const spent = {
      ...withTechnique('coin-growth'),
      hand: ['no'] as AnswerCard[],
      graveyard: ['yes'] as AnswerCard[],
    }
    const minted = playTechnique(spent, { random: caught_ })
    expect(minted.hand).toContain('yes')
    expect(minted.graveyard).toEqual([])
    expect(minted.kissed).toBe(false)
    // Honest money: being seen costs nothing.
    expect(minted.manipulated).toBe(false)
  })

  it('pays her in a copy that is gone by morning', () => {
    const spent = {
      ...withTechnique('clone'),
      hand: ['no'] as AnswerCard[],
      graveyard: ['yes'] as AnswerCard[],
    }
    const forged = playTechnique(spent, { random: clean })
    expect(forged.riders).toContain('smoke')
    const over = settle({ ...forged, hand: ['yes'], phase: 'settling' })
    expect(over.aftermath).toContain('smoke')
  })
})

describe('changing what the answer is worth', () => {
  it('binds the verdict rather than changing it', () => {
    const bound = playTechnique(withTechnique('contract'), { random: caught_ })
    expect(bound.hand).toEqual([...ANSWER_CARDS])
    const over = settle({ ...bound, hand: ['yes'], phase: 'settling' })
    expect(over.verdict).toBe('infected')
    expect(over.aftermath).toContain('bound')
  })

  it('makes the vow the one thing the Manipulation cannot narrow', () => {
    const sworn = playTechnique(withTechnique('heart-vow'), { random: caught_ })
    expect(sworn.shielded).toBe(true)
    const pressed = narrowTheAnswer(sworn, 'cheating')
    expect(pressed).toBe(sworn)
    expect(leaveTheTable(sworn).manipulated).toBe(false)
  })

  it('charges the vow a life when the Yes is given anyway', () => {
    const sworn = playTechnique(withTechnique('heart-vow'), { random: clean })
    const over = settle({ ...sworn, hand: ['yes'], phase: 'settling' })
    expect(over.verdict).toBe('infected')
    expect(over.aftermath).toContain('sworn-struck')
  })

  it('pays the moon out of her own second condition and not before', () => {
    const marked = playTechnique(withTechnique('polarity'), { random: clean })
    const unkissed = settle({ ...marked, hand: ['no'], phase: 'settling' })
    expect(unkissed.aftermath).not.toContain('moon')

    const kissed = settle({ ...marked, hand: ['yes'], phase: 'settling', kissed: true })
    expect(kissed.aftermath).toContain('moon')
  })

  it('draws the moon over her the moment the clause is laid', () => {
    const marked = playTechnique(withTechnique('polarity'), { random: clean })
    const office = ship.spaces.get(HIDEOUT_OFFICE)!
    const floor = floorOf(office, ship.plans.get(HIDEOUT_TIER)!.tier)
    const moon = tableauOf(marked, floor).find((thing) => thing.kind === 'moon-mark')
    expect(moon).toBeDefined()
    expect(moon!.at).toEqual([...DEALER_AT])
  })
})

describe('not being the person sitting', () => {
  it('caps the game at a draw and keeps the answer off you', () => {
    const proxied = playTechnique(withTechnique('puppet'), { random: caught_ })
    expect(proxied.proxied).toBe(true)
    const over = settle({ ...proxied, hand: ['yes'], phase: 'settling', kissed: true })
    expect(over.verdict).toBe('infected')
    expect(over.aftermath).toContain('proxied')
    expect(infectionAfter(over)).toMatchObject({ said: true, level: null, proxied: true })
  })

  it('takes Contagion when the hand is played to its end and the kiss is taken', () => {
    let game = playTechnique(withTechnique('theft'), { random: clean })
    game = askMorena(game, 'power', { random: first })
    const over = settle({ ...game, hand: ['no'], phase: 'settling', kissed: true })
    expect(over.aftermath).toContain('stolen')
    expect(infectionAfter(over).stolen).toBe(true)
  })

  it('takes nothing at all from a hand that was never played out', () => {
    const game = playTechnique(withTechnique('theft'), { random: clean })
    const over = settle({ ...game, hand: ['no'], phase: 'settling' })
    expect(over.aftermath).not.toContain('stolen')
  })
})

describe('the room, which is the thing that catches you', () => {
  it('watches by default, because LSDF is standing in it', () => {
    expect(dealTheGame().watch).toBe(1)
  })

  it('stops watching once the room is taken out of the ship', () => {
    const sealed = playTechnique(withTechnique('room-isolation'), { random: clean })
    expect(sealed.watch).toBe(0)
  })

  it('cannot catch what an unwatched room cannot see', () => {
    const unwatched: MorenaGame = { ...withTechnique('dowsing'), watch: 0 }
    expect(playTechnique(unwatched, { random: caught_ }).manipulated).toBe(false)
  })

  it('leaves an honest hand exactly as it was', () => {
    const honest = dealTheGame({ marked: null })
    expect(playTechnique(honest, { random: caught_ })).toBe(honest)
    expect(honest.technique).toBeNull()
  })
})

describe('the five seats the table opened last', () => {
  it('empties her chair rather than yours, and does not narrow you for it', () => {
    // The one exit that is not through the Manipulation: she is the one who
    // left, so the sanction has nobody to fall on.
    const evicted = playTechnique(withTechnique('teleport'), { random: clean })
    expect(evicted.phase).toBe('over')
    expect(evicted.verdict).toBe('cancelled')
    expect(evicted.ending).toBe('abandoned')
    expect(evicted.manipulated).toBe(false)
    expect(evicted.aftermath).toContain('evicted')
    expect(infectionAfter(evicted).said).toBe(false)
  })

  it('leaves you at the table, narrowed, when the theft is seen', () => {
    const seen = playTechnique(withTechnique('teleport'), { random: caught_ })
    expect(seen.phase).not.toBe('over')
    expect(seen.manipulated).toBe(true)
    expect(seen.aftermath).toEqual([])
  })

  it('will not play the red card before there is anything to expel her over', () => {
    // Mizaistom does not expel anybody he has not already cautioned, and two
    // questions asked is the caution.
    const early = withTechnique('tribunal')
    expect(playTechnique(early, { random: clean })).toBe(early)

    const warned = { ...early, asked: ['goal' as const, 'power' as const] }
    const shown = playTechnique(warned, { random: caught_ })
    expect(shown.phase).toBe('over')
    expect(shown.aftermath).toContain('evicted')
    // Legal, so being watched costs it nothing.
    expect(shown.manipulated).toBe(false)
  })

  it('seats a beast wearing a dead woman, and drops it the moment it is seen', () => {
    const held = playTechnique(withTechnique('guardian'), { random: clean })
    expect(held.proxied).toBe(true)

    const seen = playTechnique(withTechnique('guardian'), { random: caught_ })
    expect(seen.proxied).toBe(false)
    expect(seen.manipulated).toBe(true)
  })

  it('wears the borrowed face thinner every round', () => {
    const fresh = withTechnique('mimicry')
    const late = { ...fresh, round: 5 }
    expect(exposureNow(moveFor('mimicry'), late)).toBeGreaterThan(
      exposureNow(moveFor('mimicry'), fresh),
    )
    // And an unwatched room costs it nothing, however long it has been on.
    expect(exposureNow(moveFor('mimicry'), { ...late, watch: 0 })).toBe(0)
  })

  it('never prices a move outside the unit interval, however long the hand runs', () => {
    for (const kind of TABLE_KINDS) {
      const late = { ...withTechnique(kind), round: 40 }
      const now = exposureNow(moveFor(kind), late)
      expect(now, `${kind} is priced at ${now}`).toBeGreaterThanOrEqual(0)
      expect(now).toBeLessThanOrEqual(1)
    }
  })

  it('sits a sleeping body in the chair, and the kiss reaches nothing', () => {
    const projected = playTechnique(withTechnique('projection'), { random: clean })
    expect(projected.proxied).toBe(true)
    const over = settle({ ...projected, hand: ['yes'], phase: 'settling', kissed: true })
    expect(infectionAfter(over)).toMatchObject({ said: true, kissed: false, level: null })
  })
})

describe('the seats that are simply in the room', () => {
  const floor = floorOf(ship.spaces.get(HIDEOUT_OFFICE)!, ship.plans.get(HIDEOUT_TIER)!.tier)
  const carried = (kind: TableKind) => withTechnique(kind)
  const shown = (game: MorenaGame, kind: string) =>
    tableauOf(game, floor).find((thing) => thing.kind === kind)

  /** A hand played out to a Yes, with whatever is under test seated at it. */
  const played = (kind: TableKind, over: Partial<MorenaGame> = {}) =>
    settle({ ...withTechnique(kind), phase: 'settling', hand: ['yes'], ...over })

  it('puts nothing in the room for a guest carrying none of them', () => {
    for (const kind of ['cat', 'chimera', 'sprite', 'book', 'contract', 'vow-heart']) {
      expect(shown(dealTheGame(), kind), kind).toBeUndefined()
    }
  })

  it('sits the cat in the corner, and sends it across the room when it collects', () => {
    const sitting = shown(carried('resurrection'), 'cat')!
    // In a corner, on the deck, and looking at nobody: nothing has been said.
    expect(sitting.stage).toBe(0)
    expect(sitting.at).toEqual(CAT_AT)
    expect(sitting.y).toBe(floor)

    // Playing it is telling her it is there, which is the only part of a
    // posthumous counterattack anybody can perform.
    expect(shown(playTechnique(carried('resurrection'), { random: clean }), 'cat')!.stage).toBe(1)

    // And the one death this game contains: the vow struck, and the cat moved.
    const struck = played('resurrection', { riders: ['sworn'] })
    expect(struck.aftermath).toContain('avenged')
    const collected = shown(struck, 'cat')!
    expect(collected.stage).toBe(2)
    expect(collected.at).toEqual(CAT_ON_HER)
    // And the woman it collected from, drawn the way this room draws anything
    // final about a body: the thing that was moving has stopped.
    expect(dealerStage(struck)).toBe(3)
  })

  it('stands the lie-marks beast at the table and never moves it', () => {
    const stood = shown(carried('lie-marks'), 'chimera')!
    expect(stood.at).toEqual(CHIMERA_AT)
    expect(stood.y).toBe(floor)
    const after = shown(playTechnique(carried('lie-marks'), { random: clean }), 'chimera')!
    expect(after.at).toEqual(stood.at)
    expect(after.y).toBe(stood.y)
  })

  it('hangs the pestering beast at the guest, where it wanders and comes back', () => {
    const asking = shown(carried('solicitation'), 'sprite')!
    expect(asking.at).toEqual(SPRITE_AT)
    expect(asking.y).toBeGreaterThan(floor + 1)
    expect(asking.spread).toBeGreaterThan(0)
  })

  it('opens the hunter book blank, and writes in it when the theft goes through', () => {
    expect(shown(carried('theft'), 'book')!.stage).toBe(0)
    expect(shown(carried('theft'), 'book')!.at).toEqual(BOOK_AT)

    // The three conditions: seen in action, questioned and answered, touched.
    const stolen = played('theft', {
      riders: ['stolen'],
      kissed: true,
      asked: ['goal'],
    })
    expect(stolen.aftermath).toContain('stolen')
    expect(shown(stolen, 'book')!.stage).toBe(1)
  })

  it('holds the sheet up blank and lays it signed in the corner', () => {
    const blank = shown(carried('contract'), 'contract')!
    expect(blank.stage).toBe(0)
    // Between the two of them, which is where a sheet being read out is.
    expect(blank.at[1]).toBeGreaterThan(DEALER_AT[1])
    expect(blank.at[1]).toBeLessThan(GUEST_AT[1])
    // Up in the air between the two of them: a contract being read out.
    expect(blank.y).toBeGreaterThan(floor + TABLE_HEIGHT + 0.2)

    const signed = shown(playTechnique(carried('contract'), { random: clean }), 'contract')!
    expect(signed.stage).toBe(1)
    expect(signed.at[0]).toBeGreaterThan(blank.at[0])
    // Lying on the wood, where a signed thing is left.
    expect(signed.y).toBeLessThan(floor + TABLE_HEIGHT + 0.05)
  })

  it('wears the vow in the chest, closes it on the cast, and stops it when it is paid', () => {
    expect(shown(carried('heart-vow'), 'vow-heart')!.stage).toBe(0)
    const sworn = playTechnique(carried('heart-vow'), { random: clean })
    expect(sworn.shielded).toBe(true)
    expect(shown(sworn, 'vow-heart')!.stage).toBe(1)

    const struck = played('heart-vow', { riders: ['sworn'] })
    expect(struck.aftermath).toContain('sworn-struck')
    expect(shown(struck, 'vow-heart')!.stage).toBe(2)
  })
})
