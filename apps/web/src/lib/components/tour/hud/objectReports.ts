import type { ReportLabels } from './labels'
export const objectReports = {
  copied: (report, { text, solidName }) =>
    text.reports.copied(solidName(report.solidId), report.hours),

  'copy-out-of-reach': (_report, { text }) => text.reports.copyOutOfReach,

  'copy-needs-bookmark': (_report, { text }) => text.reports.copyNeedsBookmark,

  'copy-no-space': (_report, { text }) => text.reports.copyNoSpace,

  crushed: (report, { text, solidName }) => text.reports.crushed(solidName(report.solidId)),

  volley: (report, { text, solidName }) =>
    text.reports.volley(solidName(report.solidId), report.hits),

  shattered: (report, { text, solidName }) => text.reports.shattered(solidName(report.solidId)),

  'wound-up': (report, { text, personName }) =>
    text.reports.woundUp(report.turns, report.by ? personName(report.by) : null),

  swept: (report, { text, roomName }) =>
    text.reports.swept(roomName(report.spaceId), report.solids, report.broken),

  'nothing-there': (report, { text, roomName }) =>
    text.reports.nothingThere(roomName(report.spaceId)),

  'no-packet': (_report, { text }) => text.reports.noPacket,

  'no-injury': (_report, { text }) => text.reports.noInjury,

  'self-injured': (report, { text }) =>
    text.reports.selfInjured(report.damage, report.total, report.packed),

  'fingers-intact-refused': (_report, { text }) => text.reports.fingersIntact,

  'limb-armed': (report, { text }) => text.reports.limbArmed(report.tool),

  'limb-human': (_report, { text }) => text.reports.limbHuman,

  'not-wound': (report, { text, solidName }) => text.reports.notWound(solidName(report.solidId)),

  launched: (report, { text, solidName }) =>
    text.reports.launched(solidName(report.solidId), report.metres),

  struck: (report, { text, solidName }) => text.reports.struck(solidName(report.solidId)),

  lashed: (report, { text, solidName }) =>
    text.reports.lashed(solidName(report.solidId), report.hits),

  bound: (report, { text, solidName }) => text.reports.bound(solidName(report.solidId)),

  released: (report, { text, solidName }) => text.reports.released(solidName(report.solidId)),

  'arms-full': (report, { text, solidName }) =>
    text.reports.armsFull(report.solidIds.map(solidName).join(', ')),

  'came-up-under': (report, { text, solidName }) =>
    report.throughDoor
      ? text.reports.punchThroughDoor(solidName(report.otherId), solidName(report.solidId))
      : text.reports.cameUpUnder(solidName(report.solidId), solidName(report.otherId)),

  'punch-refused': (report, { text, roomName }) =>
    text.reports.punchRefused(roomName(report.spaceId)),

  'came-up-empty': (report, { text, roomName }) =>
    text.reports.cameUpEmpty(roomName(report.spaceId)),

  stitched: (report, { text, solidName }) => text.reports.stitched(solidName(report.solidId)),

  'nothing-to-stitch': (report, { text, solidName }) =>
    text.reports.nothingToStitch(solidName(report.solidId)),

  animated: (report, { text, solidName }) => text.reports.animated(solidName(report.solidId)),

  'shred-stuck': (report, { text, solidName }) =>
    text.reports.shredStuck(solidName(report.solidId)),

  'shred-cut': (report, { text, solidName }) =>
    text.reports.shredCut(solidName(report.solidId), report.left),

  hammered: (report, { text, solidName }) => text.reports.hammered(solidName(report.solidId)),

  bored: (report, { text, solidName }) => text.reports.bored(solidName(report.solidId)),

  halved: (report, { text, solidName }) =>
    text.reports.halved(solidName(report.solidId), report.apart),

  grown: (report, { text, solidName }) => text.reports.grown(solidName(report.solidId)),

  'growth-refused': (report, { text, solidName }) =>
    text.reports.growthRefused(solidName(report.solidId)),

  marked: (report, { text, solidName }) =>
    text.reports.marked(solidName(report.solidId), report.mark === 'sun'),

  detonated: (report, { text, solidName }) =>
    text.reports.detonated(solidName(report.solidId), solidName(report.otherId)),

  swapped: (report, { text, solidName }) =>
    text.reports.swapped(solidName(report.solidId), solidName(report.otherId)),

  'cargo-taken': (report, { text, solidName }) =>
    text.reports.cargoTaken(solidName(report.solidId)),

  'cargo-landed': (report, { text, roomName, solidName }) =>
    text.reports.cargoLanded(solidName(report.solidId), roomName(report.spaceId)),

  'jail-self-refused': (_report, { text }) => text.reports.jailSelfRefused(),

  'fish-loosed': (report, { text, roomName }) => text.reports.fishLoosed(roomName(report.spaceId)),

  'fish-fed': (report, { text, roomName, solidName }) =>
    text.reports.fishFed(roomName(report.spaceId), solidName(report.solidId)),

  'guards-posted': (report, { text, roomName }) =>
    text.reports.guardsPosted(roomName(report.spaceId)),

  expelled: (report, { text, roomName }) =>
    text.reports.expelled(roomName(report.spaceId), roomName(report.toId)),

  unrecognised: (report, { text, personName, roomName }) =>
    text.reports.unrecognised(roomName(report.spaceId), personName(report.asId)),

  'card-blue': (report, { text, roomName }) => text.reports.cardBlue(roomName(report.spaceId)),

  'card-yellow': (report, { text, roomName }) => text.reports.cardYellow(roomName(report.spaceId)),

  'card-red': (report, { text, roomName }) => text.reports.cardRed(roomName(report.spaceId)),

  'vow-declared': (report, { text, subjectName }) =>
    text.reports.vowDeclared(subjectName(report.subjectId), report.rules),

  'vow-broken': (report, { text, subjectName }) =>
    text.reports.vowBroken(subjectName(report.subjectId)),

  'vow-locked': (_report, { text }) => text.vow.locked,

  'pact-taken': (report, { text, roomName }) => text.reports.pactTaken(roomName(report.spaceId)),

  'pact-met': (report, { text, roomName }) =>
    text.reports.pactMet(roomName(report.spaceId), report.released),

  'bait-set': (report, { text, roomName }) => text.reports.baitSet(roomName(report.spaceId)),

  trapped: (report, { text, roomName }) => text.reports.trapped(roomName(report.spaceId)),

  'held-fast': (report, { text, roomName }) => text.reports.heldFast(roomName(report.spaceId)),

  'snakes-loosed': (report, { text }) => text.reports.snakesLoosed(report.rooms),

  'snakes-fed': (report, { text, roomName }) => text.reports.snakesFed(roomName(report.spaceId)),

  'snakes-rebound': (_report, { text }) => text.reports.snakesRebound,

  'worm-set': (report, { text, roomName }) => text.reports.wormSet(roomName(report.spaceId)),

  'worm-open': (report, { text, roomName }) =>
    text.reports.wormOpen(roomName(report.a), roomName(report.b)),

  'worm-crossed': (report, { text, roomName }) =>
    text.reports.wormCrossed(roomName(report.spaceId), report.crossings),

  'worm-spent': (_report, { text }) => text.reports.wormSpent,

  'double-posted': (report, { text, roomName }) =>
    text.reports.doublePosted(roomName(report.spaceId)),

  'double-spent': (report, { text, roomName }) =>
    text.reports.doubleSpent(roomName(report.spaceId)),
} satisfies Partial<ReportLabels>
