import { treatmentMessage } from '$lib/tour/cookieTreatment'
import type { ReportLabels } from './labels'
export const bodyReports = {
  'double-mode-changed': (report, { text }) =>
    text.reports.doubleModeChanged(text.double[report.mode]),

  'owl-mode-changed': (report, { text }) => text.reports.owlModeChanged(text.owl[report.mode]),

  reinforced: (report, { text }) => text.reports.reinforced(report.committed),

  boarded: (_report, { text }) => text.reports.boarded,

  alighted: (report, { text, roomName }) =>
    text.reports.alighted(report.spaceId ? roomName(report.spaceId) : '—', report.passengers),

  loaded: (report, { text, solidName }) =>
    text.reports.loaded(solidName(report.solidId), report.passengers),

  'hold-full': (_report, { text }) => text.reports.holdFull,

  projected: (report, { text, roomName }) => text.reports.projected(roomName(report.spaceId)),

  returned: (report, { text, roomName }) => text.reports.returned(roomName(report.spaceId)),

  'body-disturbed': (report, { text, roomName }) =>
    text.reports.bodyDisturbed(roomName(report.spaceId)),

  reshaped: (report, { text }) => text.reports.reshaped(report.metres),

  massage: (report, { language }) => treatmentMessage(report.interrupted, language),

  rested: (report, { text }) => text.reports.rested(report.hours),

  mended: (report, { text, roomName }) => {
    if (report.healed) return text.reports.bodyMended(report.healed)
    return text.reports.mended(report.spaceId ? roomName(report.spaceId) : '', report.solids)
  },

  'dance-played': (report, { text }) => text.reports.dancePlayed(report.bars),

  'dance-needed': (_report, { text }) => text.reports.danceNeeded,

  mimicked: (report, { text, solidName }) => text.reports.mimicked(solidName(report.solidId)),

  unmimicked: (_report, { text }) => text.reports.unmimicked,

  soothed: (report, { text }) => text.reports.soothed(report.opened),

  'tune-played': (report, { text, roomName }) =>
    text.reports.tunePlayed({
      air: text.tunes[report.tune],
      room: roomName(report.spaceId),
      on: report.on,
      solids: report.solids,
    }),

  'flute-lowered': (report, { text, roomName }) =>
    text.reports.fluteLowered(text.tunes[report.tune], roomName(report.spaceId)),

  'ear-refused': (report, { text, roomName }) => text.reports.earRefused(roomName(report.spaceId)),

  // The Guardian Spirit Beasts. Every one of them says what it did to the
  // room rather than that it is there: the visitor can see that it is there.
  'beast-raised': (report, { text, roomName }) =>
    text.reports.beastRaised(roomName(report.spaceId), report.solids),

  'beast-dismissed': (report, { text, roomName }) =>
    text.reports.beastDismissed(roomName(report.spaceId), report.solids),

  'wheel-raised': (report, { text, roomName }) =>
    text.reports.wheelRaised(roomName(report.spaceId), report.coin),

  'wheel-dismissed': (report, { text, roomName }) =>
    text.reports.wheelDismissed(roomName(report.spaceId)),

  'coin-taken': (report, { text }) => text.reports.coinTaken(report.value, report.gilded),

  'lie-pushed': (report, { text, solidName }) =>
    text.reports.liePushed(solidName(report.solidId), report.metres),

  'lie-greened': (report, { text, solidName }) =>
    text.reports.lieGreened(solidName(report.solidId)),

  'lie-transformed': (report, { text, solidName }) =>
    text.reports.lieTransformed(solidName(report.solidId)),

  'gas-loosed': (report, { text, roomName }) =>
    text.reports.gasLoosed(roomName(report.spaceId), report.solids),

  'gas-lifted': (report, { text, roomName }) => text.reports.gasLifted(roomName(report.spaceId)),

  melted: (report, { text, roomName }) =>
    text.reports.melted(roomName(report.spaceId), report.melting, report.gone),

  'room-brightened': (report, { text, roomName }) =>
    text.reports.roomBrightened(roomName(report.spaceId), report.levied),

  'halo-raised': (report, { text }) => text.reports.haloRaised(report.levied, report.halo),

  reeled: (report, { text }) => text.reports.reeled(report.pulled, report.eaten),

  'smoke-loosed': (report, { text, roomName }) =>
    text.reports.smokeLoosed(roomName(report.spaceId)),

  'smoke-lifted': (report, { text, roomName }) =>
    text.reports.smokeLifted(roomName(report.spaceId), report.filled),

  'smoke-spread': (report, { text, roomName }) =>
    text.reports.smokeSpread(roomName(report.spaceId), report.filled, report.full),

  'flock-loosed': (report, { text }) => text.reports.flockLoosed(report.rooms, report.beasts),

  'flock-called-in': (report, { text }) => text.reports.flockCalledIn(report.rooms),

  'isolation-lifted': (report, { text, roomName }) =>
    text.reports.isolationLifted(roomName(report.spaceId)),

  'crushed-one': (report, { text, solidName }) =>
    text.reports.crushedOne(solidName(report.solidId), report.left),

  deduced: (report, { text }) => text.reports.deduced(report.what, report.strength),

  'nothing-to-deduce': (_report, { text }) => text.reports.nothingToDeduce,

  'armour-worn': (report, { text }) => text.reports.armourWorn(report.packed),

  'armour-holding': (report, { text }) => text.reports.armourHolding(report.packed),

  'sun-risen': (report, { text }) => text.reports.sunRisen(report.metres, report.solids),

  'owl-attached': (report, { text }) => text.reports.owlAttached(report.rooms),

  'owl-recalled': (report, { text }) => text.reports.owlRecalled(report.rooms),

  'owl-flown': (report, { text, roomName }) => text.reports.owlFlown(roomName(report.spaceId)),

  'owl-expired': (report, { text }) => text.reports.owlExpired(report.rooms),

  foreseen: (report, { text, roomName }) => text.reports.foreseen(roomName(report.spaceId)),

  diverged: (report, { text, roomName }) =>
    text.reports.diverged(roomName(report.spaceId), roomName(report.wentTo)),

  written: (report, { text, roomName }) => text.reports.written(roomName(report.spaceId)),

  'line-taken': (report, { text, roomName }) =>
    text.reports.lineTaken(roomName(report.spaceId), report.lines),

  'poem-read': (report, { text }) => text.reports.poemRead(report.strength),

  'dial-set': (report, { text, roomName }) => text.reports.dialSet(roomName(report.spaceId)),

  'dial-read': (report, { text, roomName }) =>
    text.reports.dialRead(roomName(report.spaceId), report.reading),

  'droplet-sent': (report, { text, roomName }) =>
    text.reports.dropletSent(roomName(report.spaceId), report.left),

  'droplets-dry': (_report, { text }) => text.reports.dropletsDry,

  'droplet-expired': (report, { text, roomName }) =>
    text.reports.dropletExpired(roomName(report.spaceId)),

  'name-taken': (report, { text, roomName }) => text.reports.nameTaken(roomName(report.spaceId)),

  counterattack: (report, { text, roomName }) =>
    text.reports.counterattack(roomName(report.spaceId), report.released),

  'marked-victim': (report, { text, roomName }) =>
    text.reports.markedVictim(roomName(report.spaceId)),

  'sacrifice-found': (report, { text, roomName }) =>
    text.reports.sacrificeFound(roomName(report.spaceId)),

  'curse-fell': (report, { text, roomName }) =>
    text.reports.curseFell(roomName(report.victim), roomName(report.sacrifice)),
} satisfies Partial<ReportLabels>
