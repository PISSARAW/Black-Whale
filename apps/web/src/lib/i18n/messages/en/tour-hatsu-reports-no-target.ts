export const messagesTourHatsuReportsNoTarget = {
  noTarget: 'Nothing in reach to cast on',

  teleported: (room: string) => `Sent to ${room} — you did not choose where you landed`,

  doorArmed: (room: string) => `First frame installed in ${room} · arm a second to join them`,

  doorsPaired: (a: string, b: string) =>
    `${a} and ${b} are one threshold now · step into either and come out at the other`,

  doorsRearmed: (room: string) => `The old pair is down · first frame installed in ${room}`,

  phasingOn: 'Walls stopped being walls · walk through the ship',

  phasingOff: 'Back inside the geometry · the walls hold again',

  spatialOutside: 'Spatial Teleportation needs a room around you',

  spatialAnchorBurned: (room: string) =>
    `${room} was unsealed once · it can never be an anchor again`,

  spatialNeedsOneDoor: (room: string, doors: number) =>
    `${room} has ${doors} physical ways out · the anchor needs exactly one`,

  spatialDoorOpen: (room: string) =>
    `${room}'s sole door is open · close it and step away before anchoring`,

  spatialAnchored: (room: string) =>
    `${room} is sealed as the anchor · choose a room you have already visited`,

  spatialReturnToAnchor: (room: string) =>
    `The destination can only be changed from ${room} · take the return aperture`,

  spatialSameRoom: 'Choose a previously visited room beyond the anchor',

  spatialUnvisited: (room: string) => `${room} has not been visited · no route can open there`,

  spatialOpened: (anchor: string, destination: string) =>
    `${anchor} opens through the private space into ${destination}`,

  spatialCrossed: (from: string, to: string) => `${from} → private transit space → ${to}`,

  spatialBurned: (room: string) =>
    `${room}'s door opened · the route collapsed and this anchor is lost forever`,

  eyeSent: (room: string) => `The sphere is on a host in ${room} · its feed is in the corner`,

  eyeRecalled: (rooms: number) =>
    `The insect is back with you · ${rooms} room${rooms === 1 ? '' : 's'} filmed`,

  eyeModeChanged: (order: string) => `The insect has new orders · ${order}`,

  eyePiloted: (room: string) => `Flown through to ${room} · the feed follows it`,

  eyeFlown: (room: string) => `The insect has taken a door · it is in ${room} now`,

  eyeFilmed: (room: string, seen: number) =>
    `${room} recorded · ${seen} thing${seen === 1 ? '' : 's'} standing in it`,

  sealedSight: 'Sight sealed · the decks are still there and you cannot see them',

  sealedHearing: 'Hearing sealed as well · the ship has gone quiet',

  sealedSpeech: 'Speech sealed too · the walk will not say what room you are in',

  sealedReleased: 'The three released · sight, hearing and speech return',

  dowsed: (room: string, metres: number, decks: number) =>
    decks
      ? `${room} · ${metres} m away, ${decks} level${decks > 1 ? 's' : ''} off`
      : `${room} · ${metres} m away, on this level`,

  watching: (room: string) => `A paper doll is in ${room}, counting every arrival`,

  isolatedInside: (room: string) =>
    `${room} is isolated around you · you may leave, and you will not get back in`,

  isolatedOutside: (room: string) =>
    `${room} is isolated · from out here you can only reach an empty copy of it`,

  decipherOpened: (name: string, days: number) =>
    `SELECT · the console is reading ${name} · ${days} days`,

  decipherAdvanced: (name: string, days: number) => `Another day beside ${name} · ${days} left`,

  deciphered: (name: string, days: number) =>
    `${name}'s ability is decoded after ${days} days · SELECT to build against it`,

  fabricationStarted: (slot: string, days: number) =>
    `${slot} on the bench · ${days} days, and every one of them in this room`,

  fabricationLost: (slot: string, days: number) =>
    `The ${slot} is gone · ${days} day${days === 1 ? '' : 's'} of work, and you walked out of the room`,

  fabricated: (slot: string) => `The ${slot} comes off the bench, cut against what was decoded`,

  consoleLocked: (days: number) =>
    days
      ? `The console has all of it · ${days} days to go, and nothing else goes out until then`
      : 'The console has all of it · nothing else goes out while it works',

  affectedUsers: (attack: string, affected: number, unreadable: number) =>
    `${attack} · ${affected} affected user${affected === 1 ? '' : 's'}${unreadable ? ` · ${unreadable} signature${unreadable === 1 ? '' : 's'} it cannot read` : ''}`,

  blastSolidRefused: (solid: string) =>
    `You hold the palm on ${solid} and nothing follows. Air Blow's rate and reach are not given: the catalogue concedes an emission from the left palm and says the precise functioning remains unknown, so the walk will not draw you a second gust it has no authority for.`,

  stripped: (room: string, _count: number) =>
    `Left palm aimed at ${room}. The outcome remains unknown.`,

  laidOpen: (spaces: number, decks: number) =>
    `Every category at 100% · ${spaces} rooms across ${decks} levels held open at once`,

  eyesTurned: (who: string | null) =>
    who
      ? `${who}’s eyes go scarlet · under the emotion of the moment, and at their own cost`
      : 'Your eyes go scarlet · every category at 100%, and an hour of life a second',

  eyesHeld: (hours: number | string) => `${hours} h of life spent`,

  eyesOut: (hours: number) =>
    hours ? `The scarlet goes out · ${Math.floor(hours)} h of life spent` : 'Scarlet eyes off',

  zetsuForced: (seconds: number) => `Forced Zetsu · ${seconds} s`,

  inForcedZetsu: (left: number) =>
    `Nothing goes out · ${left} s of forced Zetsu, Emperor Time included`,

  emptied: (room: string, structures: number) =>
    structures
      ? `${structures} solid${structures > 1 ? 's' : ''} swallowed out of ${room}`
      : `${room} was already bare`,

  swallowed: (solid: string, held: number) => `${solid} goes into the bag · ${held} held`,

  coughedUp: (solid: string, room: string, held: number) =>
    `${solid} comes back out in ${room} · ${held} left in the bag`,

  bagEmpty: 'The bag is empty · aim at something to swallow it',

  refused: (room: string) =>
    `Blinky refuses ${room} · Nen is holding it, which is how the trap shows`,

  dispatched: (room: string) => `A bird is back from ${room} with what the room rests on`,

  flockGathered: (room: string, birds: number) =>
    `The flock closes on you in ${room} · ${birds} birds, ${birds} threads · Gyo counts them`,

  flockDispersed: (room: string) => `The flock breaks off ${room} and goes back out`,

  flockSurveyRefused:
    'The birds will not be made to look. Every panel of this ability is a bird carrying something to somebody — none is a bird reporting what it saw, and the walk will not source a room from a survey nobody drew.',

  // On the solids. A room is a place and a solid is a thing: these all
  // say what happened to a thing, and never what happened to a page.
  nothingToSteal: (room: string) => `Nothing is holding ${room}, so there is nothing in it to take`,

  takenIntoTheBook: (room: string, technique: string) =>
    `${technique} is in the book · ${room} is let go of, because its owner cannot use it while it is held`,

  needsTwoPages: 'One page is not two · take a second before marking one',

  bookmarked: (technique: string) => `${technique} kept live beside the open page`,

  acquisitionFailed: (room: string) =>
    `${room} has been through the arrow · nothing acquires anything from it`,

  carded: (room: string, technique: string) =>
    `${technique} acquired as a card · ${room} keeps it too, and the card is spent by playing it`,

  notEligible: (room: string) => `${room} is not dead · only what was killed passes anything on`,

  inherited: (room: string, technique: string) =>
    `${room} was killed by ${technique}, and that is what it hands over`,

  drained: (room: string, technique: string) =>
    `${technique} pulled out of ${room} · nothing reaches that room until the book returns it`,

  needsEmperorTime: 'Requires Emperor Time',

  dolphinLoaded: 'Emperor Time stays active until the loaded ability is used.',

  bodyMended: (healed: number) => `Holy Chain restores your body · ${healed}`,

  nothingToLend: 'The book is empty · there is nothing to explain and nothing to lend',

  lent: (technique: string) =>
    `${technique} explained and opened · the next cast consumes the loan`,

  pageSpent: (technique: string) => `${technique} is spent`,

  inZetsu: (room: string) => `${room} has no aura left to reach · the chain drained it`,

  owlAttached: (rooms: number) =>
    `The owl is with you · ${rooms} room${rooms === 1 ? '' : 's'} already on the trail, and it keeps them`,

  owlRecalled: (rooms: number) => `The owl is off · ${rooms} kept anyway, as the walk always does`,

  foreseen: (room: string) => `Ten seconds on: ${room} · the vision does not revise itself`,

  laplaceEnded: (reason: 'range' | 'zetsu' | 'battery'): string =>
    reason === 'range'
      ? "Laplace Devil breaks · you left the beast's 36-metre field"
      : reason === 'battery'
        ? "Laplace Devil breaks · the beast's reserve is empty"
        : 'Laplace Devil breaks · Zetsu was released',

  diverged: (room: string, went: string) =>
    `The prediction still reads ${room}; you went to ${went}`,

  written: (room: string) => `The pen has written ${room} down`,

  lineTaken: (room: string, lines: number) => `${room} taken · line ${lines} of 3`,

  poemRead: (strength: number) =>
    strength
      ? `The three read as one route · ${strength} of them actually adjoin, and it carries`
      : `Three lines that do not meet · it will carry you, and badly`,

  dialSet: (room: string) => `The dial is set to ${room}`,

  dialRead: (room: string, reading: number) => `${room} · reading ${reading}`,

  dropletSent: (room: string, metres: number) =>
    `A droplet found ${room}, ${metres} m off — nowhere the walk has been`,

  dropletsDry: 'Every room has been walked into · there is nothing left to look for',

  dropletExpired: (room: string) => `The droplet on ${room} has dried up`,

  nameTaken: (room: string) => `${room} has the cat's name · kill it and it answers`,

  counterattack: (room: string, released: number) =>
    `${room} was killed, and answered · ${released} hold${released === 1 ? '' : 's'} taken off whoever did it`,

  markedVictim: (room: string) =>
    `${room} is marked · the sacrifice was chosen among its own and hidden from you`,

  sacrificeFound: (room: string) => `The sacrifice is in ${room}`,

  curseFell: (victim: string, sacrifice: string) =>
    `The sacrifice was spent in ${sacrifice} · ${victim} is gone with it`,

  soulsSwapped: (a: string, b: string) =>
    `${a} and ${b} woke as each other · both walls stand where they stood`,

  arrowDrawn: (room: string) => `The bow is drawn on ${room} · strike a second`,

  reinforced: (committed: number) =>
    `Aura committed · ${committed} of 6 · you go further and faster for it`,

  boarded: 'Boarded · load up to five and they are what fuels the run',

  alighted: (room: string, passengers: number) =>
    passengers ? `Set down in ${room} · ${passengers} put down with you` : `Set down in ${room}`,

  loaded: (solid: string, passengers: number) => `${solid} aboard · ${passengers} of 5`,

  holdFull: 'The hold takes five, and it has five',

  projected: (room: string) => `The body stays in ${room} · the double goes on without it`,

  returned: (room: string) => `Back in the body, in ${room}`,

  bodyDisturbed: (room: string) =>
    `Something reached the body in ${room} · you are pulled back into it`,

  reshaped: (metres: number) =>
    `Eyes at ${metres.toFixed(2)} m · the shape changed and nothing underneath did`,

  rested: (hours: number) => `${hours} hours of rest in a short treatment · the strain is gone`,

  mended: (room: string, solids: number) =>
    solids
      ? `${solids} mended${room ? ` in ${room}` : ' across the whole ship'}`
      : `Nothing here was hurt`,

  dancePlayed: (bars: number) => `The prologue, bar ${bars} · the music is what the rest runs on`,

  danceNeeded: 'No music yet · play the prologue first',

  mimicked: (solid: string) => `You are ${solid}, to the eye`,

  unmimicked: 'Your own shape again',

  soothed: (opened: boolean): string =>
    opened ? 'The three open again, and the music holds them open' : 'The music plays on',

  fluteLowered: (air: string, room: string) =>
    `${air} stops · the flute comes down, ${room} is as it was, and the ship closes over again`,

  earRefused: (room: string) =>
    `The ear turns on ${room} and the walk stops it there. She hears through a bulkhead — that much is attested — but a room you are not standing in is one the reconstruction cannot check, and it will not source one off a sense nobody can.`,

  tunePlayed: ({
    air,
    room,
    on,
    solids,
  }: {
    air: string
    room: string
    on: boolean
    solids: number
  }): string => {
    if (!on) return `${air} ends · ${room} is as it was`
    return solids
      ? `${air} in ${room} · ${solids} thing${solids === 1 ? '' : 's'} took it up and danced`
      : `${air} in ${room} · the room heard it and kept it`
  },

  // The Guardian Spirit Beasts. Each says what its animal did, never that
  // an animal turned up: the visitor is looking at it.
  beastRaised: (room: string, solids: number) =>
    solids
      ? `The beast hangs over ${room} · ${solids} thing${solids === 1 ? '' : 's'} off the deck and turning`
      : `Camilla’s guardian in ${room} · trigger unknown`,

  beastDismissed: (room: string, solids: number) =>
    solids
      ? `The beast lets ${room} go · ${solids} thing${solids === 1 ? '' : 's'} back on the floor`
      : `The beast lets ${room} go`,

  wheelRaised: (room: string, coin: number) =>
    `The wheel is turning over ${room} · a coin worth ${coin} at its mouth, and worth nothing until somebody takes it`,

  wheelDismissed: (room: string) => `The wheel goes out of ${room}, coin and all`,

  coinTaken: (value: number, gilded: number) =>
    `Taken: ${value} · you carry ${gilded} of it now, the next coin is due tomorrow`,

  liePushed: (solid: string, metres: number) =>
    metres
      ? `First contact · ${solid} is shoved, and marked for a second`
      : `First contact · ${solid} had nowhere to be shoved to, and is marked anyway`,

  lieGreened: (solid: string) => `Second contact · the green is in ${solid} and stays there`,

  lieTransformed: (solid: string) =>
    `Third contact · whatever is standing there, it is not ${solid} any more`,
}
