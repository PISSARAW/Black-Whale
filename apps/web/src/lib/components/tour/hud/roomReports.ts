import type { ReportLabels } from './labels'
export const roomReports = {
  'no-target': (_report, { text }) => text.reports.noTarget,

  inert: (_report, { text }) => text.inertShort,

  teleported: (report, { text, roomName }) => text.reports.teleported(roomName(report.spaceId)),

  'door-armed': (report, { text, roomName }) => text.reports.doorArmed(roomName(report.spaceId)),

  'doors-paired': (report, { text, roomName }) =>
    text.reports.doorsPaired(roomName(report.spaceId), roomName(report.otherId)),

  'doors-rearmed': (report, { text, roomName }) =>
    text.reports.doorsRearmed(roomName(report.spaceId)),

  phasing: (report, { text }) => (report.on ? text.reports.phasingOn : text.reports.phasingOff),

  'eye-sent': (report, { text, roomName }) => text.reports.eyeSent(roomName(report.spaceId)),

  'eye-recalled': (report, { text }) => text.reports.eyeRecalled(report.rooms),

  'eye-mode-changed': (report, { text }) => text.reports.eyeModeChanged(text.insect[report.mode]),

  'eye-piloted': (report, { text, roomName }) => text.reports.eyePiloted(roomName(report.spaceId)),

  'eye-flown': (report, { text, roomName }) => text.reports.eyeFlown(roomName(report.spaceId)),

  'eye-filmed': (report, { text, roomName }) =>
    text.reports.eyeFilmed(roomName(report.spaceId), report.seen),

  sealed: (report, { text }) =>
    [
      text.reports.sealedReleased,
      text.reports.sealedSight,
      text.reports.sealedHearing,
      text.reports.sealedSpeech,
    ][report.stage],

  dowsed: (report, { text, roomName }) =>
    text.reports.dowsed(roomName(report.spaceId), report.distance, report.decks),

  watching: (report, { text, roomName }) => text.reports.watching(roomName(report.spaceId)),

  isolated: (report, { text, roomName }) =>
    report.occupant
      ? text.reports.isolatedInside(roomName(report.spaceId))
      : text.reports.isolatedOutside(roomName(report.spaceId)),

  stripped: (report, { text, roomName }) =>
    text.reports.stripped(roomName(report.spaceId), report.count),

  'decipher-opened': (report, { text, personName }) =>
    text.reports.decipherOpened(personName(report.characterId), report.left),

  'decipher-advanced': (report, { text, personName }) =>
    text.reports.decipherAdvanced(personName(report.characterId), report.left),

  deciphered: (report, { text, personName }) =>
    text.reports.deciphered(personName(report.characterId), report.days),

  'fabrication-started': (report, { text }) =>
    text.reports.fabricationStarted(report.slot, report.days),

  'fabrication-lost': (report, { text }) => text.reports.fabricationLost(report.slot, report.days),

  fabricated: (report, { text }) => text.reports.fabricated(report.slot),

  'console-locked': (report, { text }) => text.reports.consoleLocked(report.left),

  'affected-users': (report, { text }) =>
    text.reports.affectedUsers(report.attack, report.affected, report.unreadable),

  'blast-solid-refused': (report, { text, solidName }) =>
    text.reports.blastSolidRefused(solidName(report.solidId)),

  'laid-open': (report, { text }) => text.reports.laidOpen(report.spaces, report.decks),

  'eyes-turned': (report, { text, personName }) =>
    text.reports.eyesTurned(report.by ? personName(report.by) : null),

  'eyes-held': (report, { text }) => text.reports.eyesHeld(report.hours),

  'eyes-out': (report, { text }) => text.reports.eyesOut(report.hours),

  'zetsu-forced': (report, { text }) => text.reports.zetsuForced(report.seconds),

  'in-forced-zetsu': (report, { text }) => text.reports.inForcedZetsu(report.left),

  swallowed: (report, { text, solidName }) =>
    text.reports.swallowed(solidName(report.solidId), report.held),

  'coughed-up': (report, { text, roomName, solidName }) =>
    text.reports.coughedUp(solidName(report.solidId), roomName(report.spaceId), report.held),

  'bag-empty': (_report, { text }) => text.reports.bagEmpty,

  emptied: (report, { text, roomName }) =>
    text.reports.emptied(roomName(report.spaceId), report.structures),

  refused: (report, { text, roomName }) => text.reports.refused(roomName(report.spaceId)),

  dispatched: (report, { text, roomName }) => text.reports.dispatched(roomName(report.spaceId)),

  'flock-gathered': (report, { text, roomName }) =>
    text.reports.flockGathered(roomName(report.spaceId), report.birds),

  'flock-dispersed': (report, { text, roomName }) =>
    text.reports.flockDispersed(roomName(report.spaceId)),

  'flock-survey-refused': (_report, { text }) => text.reports.flockSurveyRefused,

  'no-solid': (_report, { text }) => text.reports.noSolid,

  'bound-fast': (report, { text, solidName }) => text.reports.boundFast(solidName(report.solidId)),

  'solid-paired': (report, { text, solidName }) =>
    text.reports.solidPaired(solidName(report.solidId)),

  'gum-set': (report, { text, solidName }) =>
    text.reports.gumSet(solidName(report.solidId), report.metres),

  'gum-reeled': (report, { text, solidName }) =>
    text.reports.gumReeled(solidName(report.solidId), report.metres),

  'gum-taut': (report, { text, solidName }) => text.reports.gumTaut(solidName(report.solidId)),

  'gum-pulled': (report, { text, solidName }) =>
    text.reports.gumPulled(solidName(report.solidId), solidName(report.otherId)),

  'gum-trap-set': (report, { text, roomName }) => text.reports.gumTrapSet(roomName(report.spaceId)),

  'gum-rebound': (report, { text, roomName }) => text.reports.gumRebound(roomName(report.spaceId)),

  'gum-propulsion': (_report, { text }) => text.reports.gumPropulsion,

  'gum-healed': (report, { text }) => text.reports.gumHealed(report.healed),

  forged: (report, { text, solidName }) => text.reports.forged(solidName(report.solidId)),

  'mask-refused': (report, { text, solidName }) =>
    text.reports.maskRefused(solidName(report.solidId)),

  'sign-forged': (report, { text, roomName }) =>
    text.reports.signForged(roomName(report.spaceId), roomName(report.asId)),

  'sign-restored': (report, { text, roomName }) =>
    text.reports.signRestored(roomName(report.spaceId)),

  wrapped: (report, { text, solidName }) => text.reports.wrapped(solidName(report.solidId)),

  unwrapped: (report, { text, roomName, solidName }) =>
    text.reports.unwrapped(solidName(report.solidId), roomName(report.spaceId)),

  'copies-faded': (report, { text }) => text.reports.copiesFaded(report.solids),

  'nothing-in-the-cloth': (_report, { text }) => text.reports.nothingInTheCloth,

  'in-the-cloth': (report, { text, solidName }) =>
    text.reports.inTheCloth(solidName(report.solidId)),

  pushed: (report, { text, solidName }) =>
    text.reports.pushed(solidName(report.solidId), report.metres),

  stamped: (report, { text, solidName }) =>
    text.reports.stamped(solidName(report.solidId), report.puppets),

  'stamp-locked': (report, { text, solidName }) =>
    text.reports.stampLocked(solidName(report.solidId), report.locked, report.locks),

  ordered: (report, { text, roomName }) =>
    text.reports.ordered(roomName(report.spaceId), report.puppets),

  'no-lock': (report, { text }) => text.reports.noLock(report.stamped),
} satisfies Partial<ReportLabels>
