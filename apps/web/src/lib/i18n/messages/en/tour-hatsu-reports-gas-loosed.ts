export const messagesTourHatsuReportsGasLoosed = {
  gasLoosed: (room: string, solids: number) =>
    solids
      ? `The beast is squatting in ${room} · ${solids} thing${solids === 1 ? '' : 's'} in the gas with it`
      : `The beast is squatting in ${room} · nothing in there to take`,

  gasLifted: (room: string) => `The beast leaves ${room} · what it had already taken it keeps`,

  melted: (room: string, melting: number, gone: number) =>
    gone
      ? `${gone} gone in ${room}, ${melting} still going down`
      : `${melting} going down in ${room}`,

  roomBrightened: (room: string, levied: number) =>
    levied
      ? `${levied} taken off you, and ${room} is lit with it`
      : `${room} is lit · you had nothing committed, and it was returned anyway`,

  haloRaised: (levied: number, halo: number) =>
    `The room is already light, so it goes on you: ${levied} taken, ${halo} carried`,

  reeled: (pulled: number, eaten: number) =>
    eaten
      ? `${eaten} reached you and ${eaten === 1 ? 'was' : 'were'} swallowed${pulled ? ` · ${pulled} still coming` : ''}`
      : `${pulled} thing${pulled === 1 ? '' : 's'} being dragged towards you`,

  smokeLoosed: (room: string) =>
    `Every mouth on it opens · ${room} begins to fill, a colour at a time`,

  smokeLifted: (room: string, filled: number) =>
    `The beast leaves ${room} · it was ${filled} parts of the way through it`,

  smokeSpread: (room: string, filled: number, full: boolean) =>
    full
      ? `${room} is full · the mouths close`
      : `${room} takes another part · ${filled} of them in it now`,

  flockLoosed: (rooms: number, beasts: number) =>
    `${beasts} of them, over ${rooms} rooms · they do not stay in the rooms`,

  flockCalledIn: (rooms: number) => `Called back in from ${rooms} rooms · the ship is quiet`,

  isolationLifted: (room: string) => `The beast stands out of the doorway · ${room} lets you leave`,

  crushedOne: (solid: string, left: number) =>
    left
      ? `${solid} goes under its paws · ${left} left in the room`
      : `${solid} goes under its paws · nothing left standing`,

  deduced: (what: string, strength: number) =>
    `Condition read — ${what} · ${strength} named, and stronger for each`,

  nothingToDeduce: 'Nothing left to read: every hold has been named',

  armourWorn: (packed: number) =>
    `The wrapping is on · ${packed} damage committed, without healing the injuries`,

  armourHolding: (packed: number) =>
    packed
      ? `The wrapping holds ${packed} blow${packed === 1 ? '' : 's'} · nothing comes back until the sun rises on them`
      : 'The wrapping holds nothing yet · walk into what the aura has set against you',

  selfInjured: (damage: number, total: number, packed: boolean) =>
    `${damage} damage taken · ${total} injury carried${packed ? ' · added to the wrapping' : ''}`,

  sunRisen: (metres: number, solids: number) =>
    `The sun rose where you stand · ${metres} m of it, and ${solids} thing${solids === 1 ? '' : 's'} burnt with no regard for whose they were`,

  jailSelfRefused: () =>
    'Chain Jail refused · Judgment Chain guarantees the vow on yourself, rather than executing it',

  fishLoosed: (room: string) => `The fish are in ${room} · nothing will show while you are`,

  fishFed: (room: string, solid: string) =>
    `${solid} was not there when you looked back into ${room}`,

  guardsPosted: (room: string) => `Guards on ${room} · an intruder is put out, not hurt`,

  expelled: (room: string, back: string) => `Put out of ${room}, back into ${back}`,

  unrecognised: (room: string, face: string) =>
    `The guards of ${room} look straight at you and see ${face} · the mask holds`,

  cardBlue: (room: string) => `Blue: ${room} is admitted, and warned`,

  cardYellow: (room: string) => `Yellow: ${room} holds you where you stand`,

  cardRed: (room: string) => `Red: ${room} is dismissed and shut behind you`,

  vowDeclared: (subject: string, rules: string[]) =>
    `The rule is set on ${subject}: ${rules.join(' · ')}`,

  vowBroken: (subject: string) =>
    `The rule on ${subject} is broken · the chain takes the aura for it`,

  pactTaken: (room: string) => `The terms are taken: reach ${room}`,

  pactMet: (room: string, released: number) =>
    released
      ? `${room} reached · the contract closes and lets ${released} hold${released === 1 ? '' : 's'} go`
      : `${room} reached · the contract closes with nothing owed`,

  baitSet: (room: string) => `What you wanted is standing in ${room}`,

  trapped: (room: string) => `You took it · ${room} does not let you back out`,

  heldFast: (room: string) => `${room} will not let you leave`,

  snakesLoosed: (rooms: number) =>
    `Four snakes, ${rooms} rooms in range · one of them has to be entered`,

  snakesFed: (room: string) => `The curse found its victim in ${room}`,

  snakesRebound: 'Dismissed with no victim · the curse comes back on the one who set it',

  puppeted: (solid: string) => `The antenna is planted · ${solid} is now under control`,

  puppetReleased: (solid: string) => `The antenna is withdrawn · ${solid} is no longer controlled`,

  autopilotStarted: 'Autopilot engaged · the body moves on its own to complete the task',

  wormSet: (room: string) => `One end of the tunnel in ${room} · name the other`,

  wormOpen: (a: string, b: string) =>
    `You take Fugetsu’s role · the Outgoing Door joins ${a} to ${b}, and Kacho accompanies you`,

  wormCrossed: (room: string, crossings: number) =>
    `Out in ${room} · Kacho now opens the Return Door (${crossings}/1 outward trip)`,

  wormSpent: 'Return complete · Kacho closes the door and Magical Worm disappears',

  wormRefused: {
    outside: 'Magical Worm must start inside a room of the Black Whale',
    sameRoom: 'The destination must differ from the starting point',
    unvisited: 'Fugetsu can only target a place already visited',
    active: 'A Magical Worm trip is already open',
  },

  doublePosted: (room: string) => `The double stands in ${room}, beside whoever is left`,

  doubleSpent: (room: string) => `The double took it in your place, and is gone from ${room}`,

  doubleModeChanged: (watch: string) => `The double changes her watch · ${watch}`,

  owlModeChanged: (flight: string) => `The owl is sent differently · ${flight}`,

  owlFlown: (room: string) => `The owl has taken a door · it is in ${room} now`,

  owlExpired: (rooms: number) =>
    `The owl is gone · the last ten seconds of it, over ${rooms} room${rooms === 1 ? '' : 's'}, are playing in the corner`,

  noSolid: 'Nothing solid down the reticle',

  boundFast: (solid: string) => `${solid} is held fast · nothing but the chain gets it back`,

  solidPaired: (solid: string) => `${solid} is held · take hold of a second thing to join them`,

  gumSet: (solid: string, metres: number) =>
    `Gum on ${solid} at ${metres.toFixed(1)} m · cast again to bring it in, or take hold of a second thing to pull them together`,

  gumReeled: (solid: string, metres: number) =>
    `${solid} crossed ${metres.toFixed(1)} m in one snap · the strand let go where it stopped`,

  gumTaut: (solid: string) =>
    `The strand goes taut on ${solid} · it is through a bulkhead, and gum does not drag furniture through steel`,

  gumPulled: (solid: string, other: string) => `${solid} snapped across to ${other}`,

  gumTrapSet: (room: string) =>
    `Gum strung across ${room} · nothing shows it but Gyo, and it is still there`,

  gumRebound: (room: string) =>
    `${room} threw you back the way you came · the gum gave, and then it took`,

  gumPropulsion: 'The gum pulls you along · you walk the ship faster than you can',

  gumHealed: (healed: number) =>
    `The gum closes what was open · ${healed} blow${healed === 1 ? '' : 's'} out of the armour`,

  forged: (solid: string) =>
    `${solid} is wearing another surface · what it is, and what it stops, are unchanged`,

  maskRefused: (solid: string) =>
    `${solid} is round · the mask takes a flat surface, and a limited one`,

  signForged: (room: string, as: string) =>
    `The door of ${room} now reads ${as} · only the plate changed, and the card still knows`,

  signRestored: (room: string) => `The plate on ${room} is its own again`,

  wrapped: (solid: string) =>
    `${solid} folded into the cloth · it leaves the room with you, and nothing about it is damaged`,

  unwrapped: (solid: string, room: string) =>
    `${solid} out of the cloth in ${room}, the size it was and exactly where you opened it`,

  copiesFaded: (solids: number) =>
    `${solids} cop${solids === 1 ? 'y is' : 'ies are'} gone · a day was all they had, and nothing is left where they stood`,

  nothingInTheCloth: 'The cloth is empty · nothing is folded away',

  inTheCloth: (solid: string) =>
    `${solid} is folded away · everything comes out of the cloth whole, which is the rule`,

  pushed: (solid: string, metres: number) =>
    metres
      ? `${solid} pushed ${metres} m · it is a thing, so it moves like one`
      : `${solid} is against the wall of its room and goes no further`,

  stamped: (solid: string, puppets: number) =>
    `人 on ${solid} · ${puppets}/20 puppets · click it again to lock it`,

  stampLocked: (solid: string, locked: boolean, locks: number) =>
    locked
      ? `${solid} locked · ${locks} puppet${locks === 1 ? '' : 's'} will hear the next order`
      : `${solid} unlocked · it hears nothing until it is locked again`,

  ordered: (room: string, puppets: number) =>
    `“Go to ${room}” · simple enough for all ${puppets} locked puppet${puppets === 1 ? '' : 's'} to follow it`,

  noLock: (stamped: number) =>
    stamped
      ? `None of the ${stamped} puppets is locked · the order is spoken to nobody`
      : `Nothing is stamped · the order is spoken to nobody`,

  copyOutOfReach: 'Get close enough to touch the original with your left hand.',

  copyNeedsBookmark: 'Bookmark Gallery Fake to free both hands.',

  copyNoSpace: 'There is no room for the copy to your right.',

  copied: (solid: string, hours: number) =>
    `A copy of ${solid} stands beside it · ${hours} h before it goes, and it is drawn cold because no page supports it`,

  crushed: (solid: string) => `${solid} is flat under the weight`,

  volley: (solid: string, hits: number) => `${solid} driven back · volley ${hits} of 3`,

  shattered: (solid: string) => `${solid} does not stand any more`,

  woundUp: (turns: number, who: string | null) =>
    who
      ? `${who} winds their arm · ${turns} rotation${turns > 1 ? 's' : ''}`
      : `${turns} rotation${turns > 1 ? 's' : ''} wound into the next punch`,

  swept: (room: string, solids: number, broken: number) =>
    broken
      ? `${room} swept · ${solids} thing${solids === 1 ? '' : 's'} in the arc, ${broken} down`
      : `${room} swept · ${solids} thing${solids === 1 ? '' : 's'} in the arc, all still standing`,

  nothingThere: (room: string) => `The arc crosses ${room} and finds nothing standing in it`,

  noPacket: 'Nothing to raise · Pain Packer and Rising Sun go together, and one pays for the other',

  noInjury: 'Nothing to pack · take a physical injury before putting the wrapping on',

  fingersIntact:
    'Not without the fingers · the restriction is not the price of this ability, it is the ability — see Restrictions & vows',

  limbArmed: (tool: string) =>
    `Your arm is a ${tool} · which one answers is not yours to pick, and it is drawn again each time`,

  limbHuman: 'The tool goes back into the body · the arm is an arm again',

  notWound: (solid: string) =>
    `The arm has nothing in it · wind it first, and it all goes into ${solid} at once`,

  launched: (solid: string, metres: number) =>
    metres ? `${solid} sent ${metres} m across the room` : `${solid} had nowhere to go`,

  struck: (solid: string) => `The staff comes down on ${solid} and turns it`,

  lashed: (solid: string, hits: number) =>
    hits > 1
      ? `The chain cracks across ${solid} · ${hits} times now`
      : `The chain cracks across ${solid} and comes back`,

  bound: (solid: string) => `The snake has ${solid} · nothing else moves it now`,

  released: (solid: string) => `${solid} is let go`,

  armsFull: (solids: string) => `Both snakes are out · they have ${solids}, and you have two arms`,

  punchRefused: (room: string) =>
    `Nothing joins you to ${room} but air. The blow goes through matter — a deck, a bulkhead, the leaf of a shut door — and it will not cross an open well. Get onto something that touches it.`,

  punchThroughDoor: (solid: string, room: string) =>
    `The aura runs into the shut door of ${room} and the fist comes out of the leaf, under ${solid}`,

  cameUpUnder: (solid: string, other: string) =>
    `The aura ran out of ${solid} along the floor and came up under ${other}`,

  cameUpEmpty: (room: string) =>
    `The aura ran along the floor and came up out of the deck in ${room}`,

  stitched: (solid: string) => `${solid} is back as the blueprint has it`,

  nothingToStitch: (solid: string) => `Nothing was done to ${solid} to undo`,

  animated: (solid: string) => `${solid} is awake, and no less solid for it`,

  shredStuck: (solid: string) => `The confetti sticks in ${solid} · every volley now goes there`,

  shredCut: (solid: string, left: number) => `${solid} is cut down to ${left}% of itself`,

  hammered: (solid: string) => `The arm was a hammer · ${solid} is driven into the deck`,

  bored: (solid: string) =>
    `The arm was a drill · there is a hole through ${solid}, and you can walk it`,

  halved: (solid: string, apart: boolean) =>
    apart
      ? `The arm was an axe · ${solid} is in two pieces, side by side`
      : `The arm was an axe · ${solid} is in two pieces, with nowhere to lay the second`,

  grown: (solid: string) => `${solid} has grown out of all proportion`,

  growthRefused: (solid: string) => `${solid} barely stirs · Nen is already in it`,

  marked: (solid: string, sun: boolean) => `${sun ? 'Sun' : 'Moon'} on ${solid}`,

  detonated: (solid: string, other: string) => `${solid} and ${other} met, and neither is left`,

  swapped: (solid: string, other: string) =>
    `${solid} and ${other} have exchanged appearances, and nothing else`,

  cargoTaken: (solid: string) => `${solid} is loaded · name the relay it comes out at`,

  cargoLanded: (solid: string, room: string) => `${solid} is standing in ${room}`,
}
