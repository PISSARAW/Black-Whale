import {
  blowAGust,
  chainRings,
  chirpTheFlock,
  coil,
  crackAWhip,
  crushLikeACat,
  curseSet,
  decline,
  fireABurst,
  foldPaper,
  gnash,
  grindThroughSpace,
  hissLikeASnake,
  hootAnOwl,
  judgeByHeart,
  landAPunch,
  loostAnArrow,
  openAWormhole,
  playATune,
  raiseTheSun,
  roarLikeADragon,
  selectACard,
  skipThroughTime,
  stretchTheGum,
  strikeAGong,
  swarm,
  tearAPage,
  unspoolWire,
  wakeTheMachine,
  windTheArm,
} from '$lib/audio/hatsuSounds'

const playDance = () => playATune('dance')
const playBloom = () => playATune('bloom')
const playScatter = () => playATune('scatter')
import type { TourReport } from './hatsu'

const STATIC_SOUND: Partial<Record<TourReport['kind'], () => void>> = {
  bound: hissLikeASnake,
  lashed: crackAWhip,
  'owl-attached': hootAnOwl,
  'owl-recalled': hootAnOwl,
  'owl-expired': hootAnOwl,
  carded: () => selectACard(1),
  'acquisition-failed': () => selectACard(1),
  'worm-set': openAWormhole,
  'worm-open': openAWormhole,
  'worm-crossed': openAWormhole,
  teleported: skipThroughTime,
  watching: foldPaper,
  // Texture Surprise, which the walk played on a body and nowhere else. The
  // layer laid over a crate and the writing repainted on a plate are the same
  // gesture as the mask going onto a face — `reachSound.ts` already picked the
  // sound of a flat thing being put down for exactly this ability — and a walk
  // that made a noise for the face and none for the room was saying the lie
  // only counted when it was worn. The plate coming off says it too: taking the
  // layer back is a thing the visitor did, and the same layer is moving.
  forged: foldPaper,
  'sign-forged': foldPaper,
  'sign-restored': foldPaper,
  // And the refusal, on the pillar and the rail, for the reason the gust and
  // the fist below keep theirs: the hand came up and the aura went out. What is
  // declined is the surface, and a key that simply did nothing would have hidden
  // the one limit the technique states about itself.
  'mask-refused': foldPaper,
  stripped: blowAGust,
  // The refusal keeps the gust: the palm came up and the air moved, and what
  // the walk declines is the second one, not the first.
  'blast-solid-refused': blowAGust,
  puppeted: unspoolWire,
  'puppet-released': unspoolWire,
  'autopilot-started': unspoolWire,
  stamped: () => strikeAGong(1),
  ordered: wakeTheMachine,
  marked: openAWormhole,
  detonated: () => strikeAGong(3),
  'came-up-under': landAPunch,
  'came-up-empty': landAPunch,
  // The refusal sounds too: the fist went into the deck and found nothing to
  // run through, which is a thing the visitor did and not a key that did nothing.
  'punch-refused': landAPunch,
  // Ripper Cyclotron, which the walk carried in complete silence: the arm
  // turned, the blow landed, and the refusal was made without a sound between
  // them. The blow and the empty swing are the same fist — an arm that had
  // nothing in it still went round, which is exactly what the refusal is about.
  launched: landAPunch,
  'not-wound': landAPunch,
  // Fun Fun Cloth, which the walk played silently throughout: a thing going
  // into the cloth, coming out of it, and a blow that found a package instead
  // of a thing. All three are the same fold of fabric.
  wrapped: foldPaper,
  unwrapped: foldPaper,
  'in-the-cloth': foldPaper,
  'nothing-in-the-cloth': foldPaper,
  // Emperor Time. The eyes turning and the eyes going out are the two loudest
  // events the walk has — a year of a life either side of them — and both were
  // mute. The gong's three stages carry the escalation: turning, spent, and the
  // five minutes with no Nen at all.
  'eyes-turned': () => strikeAGong(1),
  'eyes-out': () => strikeAGong(2),
  'zetsu-forced': () => strikeAGong(3),
  // The day running out on a copy, which is the archive taking something back.
  'copies-faded': () => skipThroughTime(),
  // Padaille's arm, which is a body being rebuilt into a machine and back.
  'limb-armed': grindThroughSpace,
  'souls-swapped': loostAnArrow,
  'arrow-drawn': loostAnArrow,
  stitched: unspoolWire,
  'nothing-to-stitch': unspoolWire,
  'solid-paired': stretchTheGum,
  'gum-set': stretchTheGum,
  'gum-reeled': stretchTheGum,
  'gum-taut': stretchTheGum,
  'gum-pulled': stretchTheGum,
  'gum-trap-set': stretchTheGum,
  'gum-rebound': stretchTheGum,
  'gum-propulsion': stretchTheGum,
  'gum-healed': stretchTheGum,
  animated: wakeTheMachine,
  'crushed-one': crushLikeACat,
  'flock-loosed': chirpTheFlock,
  // Cluck's, which the walk carried in silence: the birds converging, the birds
  // sent off again, and the bird that goes and comes back with an answer.
  'flock-gathered': chirpTheFlock,
  'flock-dispersed': chirpTheFlock,
  dispatched: chirpTheFlock,
  isolated: roarLikeADragon,
  // Chain Jail, which the walk had been drawing in silence: five rings snapping
  // shut around the doorways of a room.
  jailed: chainRings,
  // Judgment Chain, the blade going in and the rule being set. The refusal is
  // the same material: the chain was ready, the heart was already spoken for.
  'vow-declared': judgeByHeart,
  'vow-broken': judgeByHeart,
  'vow-locked': judgeByHeart,
  // Skill Hunter and Steal Chain both turn pages. A page taken, a page lent,
  // a page returned, and a page that cannot be taken are the same rough sound.
  'taken-into-the-book': tearAPage,
  bookmarked: tearAPage,
  inherited: tearAPage,
  drained: tearAPage,
  'page-spent': tearAPage,
  'nothing-to-steal': tearAPage,
  'not-eligible': tearAPage,
  // The body casts that were silent: reinforcement, transformation, departure
  // and return. Each borrows the sound of what the gesture is.
  reinforced: landAPunch,
  projected: skipThroughTime,
  reshaped: grindThroughSpace,
  massage: skipThroughTime,
  rested: skipThroughTime,
  returned: skipThroughTime,
  'body-disturbed': skipThroughTime,
  'dance-played': playDance,
  mimicked: foldPaper,
  unmimicked: foldPaper,
  soothed: playBloom,
  deduced: wakeTheMachine,
  'armour-worn': () => strikeAGong(1),
  'armour-holding': () => strikeAGong(1),
  mended: playBloom,
  // Refusals and limits that keep the gesture rather than silence it.
  refused: decline,
  'growth-refused': stretchTheGum,
  'jail-refused': decline,
  'in-zetsu': decline,
  'in-forced-zetsu': decline,
  'ear-refused': decline,
  'no-target': decline,
  'no-solid': decline,
  'no-lock': decline,
  'no-packet': decline,
  'no-injury': decline,
  'arms-full': decline,
  'hold-full': decline,
  'console-locked': decline,
  'needs-emperor-time': decline,
  'dolphin-loaded': decline,
  'needs-two-pages': decline,
  'nothing-to-deduce': decline,
  'nothing-to-lend': decline,
  unrecognised: decline,
  // Guardian Spirit Beasts and other summoned things: the big ones gnash, the
  // long ones coil, the curses mark, and the swarms buzz.
  'beast-raised': gnash,
  'beast-dismissed': gnash,
  'double-posted': gnash,
  'guards-posted': gnash,
  'wheel-raised': gnash,
  'wheel-dismissed': gnash,
  'bait-set': coil,
  trapped: coil,
  'snakes-loosed': coil,
  'snakes-fed': coil,
  'curse-fell': curseSet,
  'marked-victim': curseSet,
  'name-taken': curseSet,
  'flock-called-in': swarm,
  'halo-raised': swarm,
  'room-brightened': swarm,
  'gas-loosed': gnash,
  'gas-lifted': gnash,
  'smoke-loosed': gnash,
  'smoke-lifted': gnash,
  // The chimera's lie marks three stages; all are the same beast touching.
  'lie-pushed': gnash,
  'lie-greened': gnash,
  'lie-transformed': gnash,
  // The remaining solid holds and their refusals: each borrows the sound of
  // what the gesture does to a thing.
  copied: foldPaper,
  swapped: foldPaper,
  crushed: crushLikeACat,
  halved: landAPunch,
  hammered: landAPunch,
  struck: landAPunch,
  'held-fast': hissLikeASnake,
  'bound-fast': hissLikeASnake,
  released: unspoolWire,
  grown: stretchTheGum,
  'shred-cut': crackAWhip,
  'shred-stuck': crackAWhip,
  reeled: stretchTheGum,
  loaded: skipThroughTime,
  boarded: skipThroughTime,
  alighted: skipThroughTime,
  'cargo-taken': stretchTheGum,
  'cargo-landed': stretchTheGum,
  'self-injured': landAPunch,
  // The eye is an owl in a different shape: sent, recalled, flown, filming.
  'eye-sent': hootAnOwl,
  'eye-recalled': hootAnOwl,
  'eye-flown': hootAnOwl,
  'eye-filmed': hootAnOwl,
  'eye-piloted': hootAnOwl,
  'owl-flown': hootAnOwl,
  // The vacuum and its emptying: a single mechanical gulp.
  swallowed: wakeTheMachine,
  'coughed-up': wakeTheMachine,
  emptied: wakeTheMachine,
  'bag-empty': wakeTheMachine,
  // Doors and portals: the same mouth opening or changing its mind.
  'door-armed': openAWormhole,
  'doors-paired': openAWormhole,
  'doors-rearmed': openAWormhole,
  'isolation-lifted': openAWormhole,
  'worm-spent': openAWormhole,
  // Contracts and pacts: a declaration struck once.
  'pact-met': () => strikeAGong(1),
  'pact-taken': () => strikeAGong(1),
  counterattack: () => strikeAGong(3),
  'double-spent': () => strikeAGong(2),
  // Skill Hunter family: pages taken, lent, spent, or refused.
  lent: tearAPage,
  // Fabrications: paper becoming a thing and a thing becoming paper.
  fabricated: foldPaper,
  'fabrication-started': foldPaper,
  'fabrication-lost': foldPaper,
  // The divination tools: a card, a droplet, a coin, a dial.
  'dial-set': () => selectACard(1),
  'dial-read': () => selectACard(2),
  'droplet-sent': () => selectACard(1),
  'droplet-expired': () => selectACard(1),
  'droplets-dry': () => selectACard(1),
  'coin-taken': () => selectACard(2),
  // The written and spoken futures: the scatter air of the flute.
  foreseen: skipThroughTime,
  'poem-read': playScatter,
  written: playScatter,
  'line-taken': playScatter,
  'flute-lowered': playScatter,
  // Smaller beasts and swarms that did not fit above.
  'fish-fed': chirpTheFlock,
  'fish-loosed': chirpTheFlock,
  'flock-survey-refused': decline,
  'smoke-spread': gnash,
  melted: gnash,
  // Refusals and limits without a dedicated gesture.
  inert: decline,
  expelled: decline,
  bored: grindThroughSpace,
  'limb-human': landAPunch,
  'dance-needed': decline,
  'jail-self-refused': decline,
  'affected-users': decline,
  // Mode changes and small state shifts: a brief selection blip.
  'double-mode-changed': () => selectACard(1),
  'eye-mode-changed': () => selectACard(1),
  'owl-mode-changed': () => selectACard(1),
  'laid-open': () => strikeAGong(1),
  'eyes-held': () => strikeAGong(1),
  // The few remaining one-offs.
  deciphered: wakeTheMachine,
  'decipher-opened': wakeTheMachine,
  'decipher-advanced': wakeTheMachine,
  diverged: skipThroughTime,
  'vision-ended': skipThroughTime,
  pushed: landAPunch,
  'gum-stuck-on': stretchTheGum,
  'sacrifice-found': curseSet,
  'snakes-rebound': coil,
}

/** Plays only the sounds attested by the result of a cast. */
export function playTourReportSound(report: TourReport): void {
  const staticSound = STATIC_SOUND[report.kind]
  if (staticSound) return staticSound()
  switch (report.kind) {
    case 'card-blue':
      return selectACard(1)
    case 'card-yellow':
      return selectACard(2)
    case 'card-red':
      return selectACard(3)
    case 'stamp-locked':
      return selectACard(report.locked ? 2 : 1)
    default:
      return playImpact(report)
  }
}
function playImpact(report: TourReport) {
  switch (report.kind) {
    case 'sun-risen':
      return raiseTheSun(report.metres)
    case 'volley':
      return fireABurst(report.hits)
    // The other half of ch. 353, which the walk had rules for and no voice: ten
    // barrels across a sector rather than at one thing. Longer than the aimed
    // burst because it is wider — the rounds are spread over everything standing
    // there — and `fireABurst` caps itself, so a crowded room does not turn into
    // a drum roll. The empty sweep sounds, and for the reason the fist into bare
    // deck sounds: the barrels fired, and finding nothing standing in the arc is
    // an answer rather than the absence of one.
    case 'swept':
      return fireABurst(2 + report.solids * 2)
    case 'nothing-there':
      return fireABurst(4)
    // Three techniques arrive at the same word and none of them was played.
    // What is heard is the blow that was thrown, not the breaking: the third
    // burst of ten barrels, or the fist with fifteen rotations behind it. The
    // confetti keeps its silence — paper finishing a cut is the one of the
    // three the archive gives no sound for.
    case 'shattered':
      return report.by === 'barrage'
        ? fireABurst(3)
        : report.by === 'windup'
          ? landAPunch()
          : void 0
    default:
      return playBodySound(report)
  }
}
function playBodySound(report: TourReport) {
  switch (report.kind) {
    case 'wound-up':
      return windTheArm(report.turns)
    case 'sealed':
      return strikeAGong(report.stage)
    case 'phasing':
      return grindThroughSpace(report.on)
    case 'tune-played':
      return playATune(report.tune)
    case 'dowsed':
      // Dowsing on a room or a body has no lash flash, but the chain still
      // swings; give it a single ring rather than the full jail.
      return chainRings()
    // `fingers-intact-refused` is deliberately not here. Every other refusal in
    // this file keeps the sound of the gesture that did happen — the palm came
    // up, the fist went into the deck — and this is the one where nothing is
    // fired at all: the restriction is not a price paid for the ability, it *is*
    // the ability. The silence is the report, and the panel carries the reason.
    default:
      return
  }
}
