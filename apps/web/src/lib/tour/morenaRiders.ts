import {
  TABLE_AT,
  GUEST_AT,
  DEALER_AT,
  MOON_MARK,
  ACT_PAPER,
  TRIBUNAL_CARDS,
  GHOST_AT,
  GHOST_SIZE,
  GHOST_HOVER,
  GHOST_INK,
  CAT_AT,
  CAT_ON_HER,
  CAT_SIZE,
  CAT_FUR,
  CHIMERA_AT,
  CHIMERA_SIZE,
  SPRITE_AT,
  SPRITE_SIZE,
  SPRITE_ROAM,
  BOOK_AT,
  BOOK_SIZE,
} from './morenaTable'
import {
  EYE_PERCH,
  EYE_RANGE,
  EYE_HOLD,
  EYE_FILMING,
  OWL_AT,
  OWL_PERCH,
  OWL_SIZE,
} from './morenaVision'
import { spentOn, type MorenaGame } from '@black-whale/ability-modules'
import { BOOK, CHIMERA, DOUBLE, HEART, INSECT, OWL, SPRITES, type Apparition } from './apparitions'

interface Tableau {
  game: MorenaGame
  seen: Apparition[]
  top: number
  floor: number
  common: Pick<Apparition, 'spaceId' | 'tierId' | 'hidden' | 'stage'>
}
function marks({ seen, common, game, floor, top }: Tableau) {
  // What a technique has put in the room, drawn in the kinds the walk already
  // has rather than in new ones: the walk is where these were first published,
  // and a mark should look the same wherever it is worn.

  // The moon, over the woman who is about to collect her second condition. It
  // goes up when the rider is taken and it is *paid* at the kiss — so it hangs
  // there through the rest of the hand as a thing she has not noticed yet.
  if (game.riders.includes('moon')) {
    seen.push({
      ...common,
      id: 'morena-moon',
      kind: 'moon-mark',
      at: DEALER_AT,
      y: floor + 1.75,
      size: 0.24,
      colour: MOON_MARK,
      stage: game.kissed ? 1 : 0,
    })
  }

  // Cross Game's card, laid on the table rather than over a room: blue while
  // she is merely seated, yellow once two questions have made an expulsion
  // possible, red when it has been used. The escalation is the capability —
  // Mizaistom expels nobody he has not already cautioned — so the fan is shown
  // from the moment somebody sits down carrying it, and turning a card is the
  // warning being given rather than a state being reported.
  if (spentOn(game, 'tribunal') !== null) {
    const stage = game.aftermath.includes('evicted') ? 3 : game.asked.length >= 2 ? 2 : 1
    seen.push({
      ...common,
      id: 'tribunal-card',
      kind: 'card',
      at: [TABLE_AT[0] + 0.62, TABLE_AT[1]],
      y: top + 0.2,
      size: 0.16,
      colour: TRIBUNAL_CARDS[stage - 1],
      stage,
    })
  }
}
function observers({ seen, common, game, floor, top }: Tableau) {
  // Little Eye's insect, which is at this table before it is used and is the
  // only technique here that is *somewhere* rather than merely held.
  //
  // Sayird's sphere is a camera on a fly: nobody casts it at a person, they
  // send it into a room and then tell it what to look at. So it is in the room
  // from the moment somebody sits down carrying it — up in the ceiling corner,
  // working the office over, which is a thing a reader can see and not yet
  // read anything into — and the cast is it coming down onto her fan and
  // holding there. That descent is the read: what the panel says in a line of
  // text, the room says by putting the camera on the cards.
  const flown = spentOn(game, 'scout')
  if (flown !== null) {
    const filming = flown > 0
    seen.push({
      ...common,
      id: 'scout-insect',
      kind: 'insect',
      at: filming ? [TABLE_AT[0], TABLE_AT[1] - EYE_FILMING] : TABLE_AT,
      y: filming ? top + 0.28 : floor + EYE_PERCH,
      // Small: this one is looked at from a metre and a half rather than
      // across a promenade, and a thumb-sized fly over a card table is a fly.
      size: 0.05,
      colour: INSECT,
      stage: 0,
      spread: filming ? EYE_HOLD : EYE_RANGE,
    })
  }

  // Secret Window's owl, on the bulkhead behind her, and the other half of the
  // argument the insect makes.
  //
  // Musse attaches a bird and leaves; it eavesdrops through barriers and keeps
  // what it saw. So this one is passive in the strict sense — it is in the room
  // from the moment somebody sits down carrying it, it does not move when the
  // technique is played, and it does not move when the hand ends. Nothing about
  // it changes at all, which is exactly what a camera bolted to a wall does.
  //
  // What the cast changes is on the screen rather than in the room: the
  // recording it has been making all along is put up in the corner. A bird that
  // swooped would be a fly with feathers.
  if (spentOn(game, 'surveillance') !== null) {
    seen.push({
      ...common,
      id: 'window-owl',
      kind: 'owl',
      at: OWL_AT,
      y: floor + OWL_PERCH,
      size: OWL_SIZE,
      colour: OWL,
      stage: 0,
      spread: 0,
    })
  }
}
function writingAndRevenge({ seen, common, game, floor, top }: Tableau) {
  // Lovely Ghostwriter's beast, over the guest's own end of the wood.
  //
  // The other manifestations at this table belong to the room — a fly in the
  // ceiling corner, a bird on the bulkhead — and this one belongs to the
  // person sitting down. It is at their elbow from the deal, and it writes at
  // the first thing that happens to them: Morena's hand closing on one of
  // their cards. `stage` is which of those two it is doing, and the second is
  // permanent, because a poem that has been written stays written.
  const writing = spentOn(game, 'prophecy')
  if (writing !== null) {
    seen.push({
      ...common,
      id: 'ghost-writer',
      kind: 'ghost',
      at: GHOST_AT,
      y: top + GHOST_HOVER,
      size: GHOST_SIZE,
      colour: GHOST_INK,
      stage: writing > 0 ? 1 : 0,
    })
  }

  // Cat's Name, in the corner, doing nothing. Which is the technique.
  //
  // It is at the table from the moment somebody sits down carrying it and it is
  // not a move: a posthumous counterattack needs no casting, and the cat does
  // not care whether anybody knows it is there. Playing it is *telling her* —
  // a deterrent nobody has been told about deters nobody — and that is the
  // difference between the first two stages: a cat looking away, and a cat
  // looking at the woman opposite.
  //
  // The third is the only thing in this game that happens after the last card.
  // The one death at this table is the vow collecting itself, and if the guest
  // dies with this in the corner the cat crosses the room. Where it ends up is
  // the answer to what Cat's Name is worth here: beside her chair.
  const avenging = spentOn(game, 'resurrection')
  if (avenging !== null) {
    const collected = game.aftermath.includes('avenged')
    seen.push({
      ...common,
      id: 'names-cat',
      kind: 'cat',
      at: collected ? CAT_ON_HER : CAT_AT,
      y: floor,
      size: CAT_SIZE,
      colour: CAT_FUR,
      stage: collected ? 2 : avenging > 0 ? 1 : 0,
    })
  }
}
function creatures({ seen, common, game, floor }: Tableau) {
  // Three-Lie Transformation, stood at the guest's right.
  //
  // The beast that taxes the bluff, and the one seat here that is worth as much
  // to the woman opposite as to the person who brought it: a first lie cuts, a
  // second infects, a third stops you being a person. It is drawn from the deal
  // because that is what makes it work — a tax nobody can see is a tax nobody
  // is paying. Nothing about it changes when it is played, for the same reason.
  if (spentOn(game, 'lie-marks') !== null) {
    seen.push({
      ...common,
      id: 'lie-beast',
      kind: 'chimera',
      at: CHIMERA_AT,
      y: floor,
      size: CHIMERA_SIZE,
      colour: CHIMERA,
      stage: 0,
    })
  }

  // Momoze's, at the guest's shoulder, asking.
  //
  // The parody of the room it is standing in: a creature that asks whether you
  // are free and keeps asking until you say yes, and saying yes hands it the
  // controls. Everything Morena spends four hundred pages and twelve cards
  // extracting, this thing gets by pestering — which is exactly why it is here,
  // and why it is drawn as a thing hovering at your elbow rather than as
  // anything on the table. What she asks for on top is the whole difference,
  // and the aftermath is where the table says so.
  const asking = spentOn(game, 'solicitation')
  if (asking !== null) {
    seen.push({
      ...common,
      id: 'free-sprite',
      kind: 'sprite',
      at: SPRITE_AT,
      y: floor + 1.3,
      size: SPRITE_SIZE,
      colour: SPRITES[0],
      // Which of the flock's shapes it is, and — because the walk drives the
      // dance off the same number — how far it swings while it asks. Nought is
      // the round-eared one with the grin, and the shortest swing in the flock:
      // this one is at somebody's shoulder in a small room rather than loose in
      // a promenade, and a beast that pitched a metre would be flying, not
      // pestering.
      stage: 0,
      spread: SPRITE_ROAM,
    })
  }
}
function documents({ seen, common, game, top }: Tableau) {
  // Skill Hunter's book, open on the wood at the guest's right.
  //
  // The three conditions of the theft — see the ability in action, question its
  // owner and be answered, touch the imprint — are not a checklist somebody
  // wrote for this table. They are Chrollo's own, and a negotiation game in a
  // closed room is the one place in the canon where all three fall out of the
  // furniture: she deals it, she answers, and the kiss is the touch. So the
  // book is open from the start and the page is blank, and what fills it is the
  // hand being played to the end.
  const hunting = spentOn(game, 'theft')
  if (hunting !== null) {
    seen.push({
      ...common,
      id: 'hunter-book',
      kind: 'book',
      at: BOOK_AT,
      y: top + 0.02,
      size: BOOK_SIZE,
      colour: BOOK,
      // A page in it, once the theft has actually gone through. Until then it is
      // an open book with nothing written in it, which is the honest drawing of
      // three conditions that have not all been met.
      stage: game.aftermath.includes('stolen') ? 1 : 0,
    })
  }

  // Moonlight Act: the pen, the paper, and the corner they end up in.
  //
  // Longhi's technique is not a thing that happens to somebody — it is two
  // people agreeing in writing, and the writing is the ability: she transmutes
  // her aura into a pen and a sheet, states the terms aloud, and both parties
  // sign. So the two of them are on the table from the moment somebody sits
  // down carrying it, the way the owl is on its bulkhead: a blank sheet held up
  // between the two chairs, and a pen lying beside it. Nothing has been agreed
  // and the room says so by having nothing written on it.
  //
  // Signing is the cast. The sheet comes down out of the air, the terms are on
  // it, and it stays in the corner of the wood between them for the rest of the
  // hand with the pen across it — which is what a signed contract does at a
  // table, and it is the only thing at this one that outlives the game: this is
  // the technique that turns a won Yes into something anybody can be held to.
  const signed = spentOn(game, 'contract')
  if (signed !== null) {
    seen.push({
      ...common,
      id: 'act-contract',
      kind: 'contract',
      at: signed > 0 ? [TABLE_AT[0] + 0.62, TABLE_AT[1] - 0.3] : [TABLE_AT[0], TABLE_AT[1] + 0.22],
      // Held up between them while it is blank, and lying on the wood once it
      // has been signed. A contract in the air is a contract being read out.
      y: signed > 0 ? top + 0.006 : top + 0.26,
      // The width of the sheet, in metres. Everything else is drawn off it.
      size: 0.2,
      colour: ACT_PAPER,
      stage: signed > 0 ? 1 : 0,
    })
  }
}
function doubleAndVow({ seen, common, game, floor }: Tableau) {
  // And Kacho's double, in the chair the guest was in.
  //
  // The one manifestation at this table that appears *after* the person it
  // belongs to has stopped: Without You is post-mortem by construction — it
  // exists because a twin did not — so it has nothing to do here until the
  // guest dies in the chair, and then it is simply sitting in it. Drawn at the
  // seat rather than beside it, because that is the whole of what it does: it
  // is indistinguishable from the person who was there, and it is the reason
  // the infection has nobody left to be about.
  if (game.aftermath.includes('stood-in')) {
    seen.push({
      ...common,
      id: 'guest-double',
      kind: 'double',
      human: { role: 'witness', identity: 'prince-kacho', pose: 'seated', aura: 'none' },
      at: GUEST_AT,
      y: floor,
      size: 0.42,
      colour: DOUBLE,
      stage: 0,
    })
  }

  // And the vow, in the guest's own chest.
  //
  // It was a mark hanging over the chair, which was the one thing at this table
  // nobody could see: the visitor *is* the chair, and a sigil above your own
  // head is a sigil for other people. Judgment Chain is not for other people —
  // Kurapika sets it in a heart, and setting it in your own is the whole of what
  // makes it the only true immunity here. So it is worn, and looking down at
  // yourself is how it is read.
  //
  // Passive, in the strict sense the owl on the bulkhead is: the heart is there
  // from the moment somebody sits down carrying the chain, beating, in the
  // clear. Swearing is the chain closing on it — that is the cast — and the
  // last stage is the vow being collected, which the walk says the way it says
  // everything final about a body: the thing that was moving stops.
  const vowed = spentOn(game, 'heart-vow')
  if (vowed !== null) {
    seen.push({
      ...common,
      id: 'guest-vow',
      kind: 'vow-heart',
      // Where the chair is, so it belongs to this deck and this room. Worn
      // rather than placed, so the scene puts it at the sternum every frame and
      // neither of these is what is finally drawn.
      at: GUEST_AT,
      y: floor + 1.0,
      size: 0.055,
      colour: HEART,
      stage: game.aftermath.includes('sworn-struck') ? 2 : vowed > 0 ? 1 : 0,
    })
  }
}
export function showRiders(tableau: Tableau) {
  marks(tableau)
  observers(tableau)
  writingAndRevenge(tableau)
  creatures(tableau)
  documents(tableau)
  doubleAndVow(tableau)
}
