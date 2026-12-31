export const messagesPaperSpy = {
  'paper-spy': {
    reported: (a0: string, a1: number) => `${a0} · ${a1} changes reported by paper doll`,
    deployed: (a0: string) => `Paper doll deployed inside ${a0}`,
  },

  shred: {
    stuck: (a0: string, a1: number, a2: number) =>
      `One piece stuck in ${a0} at ${a1}%, ${a2}% · every stream from here finds it again`,
    tracking: ({
      anchor,
      onTarget,
      cuts,
      label,
    }: {
      anchor: string
      onTarget: boolean
      cuts: number
      label: string
    }) =>
      `The stream came back into the same wound in ${anchor} · pass ${cuts}${onTarget ? '' : ` · you aimed at ${label} and it went there anyway`}`,
  },

  'remote-strike': {
    alone: (a0: string) =>
      `${a0} is alone on its surface · the aura has nowhere along it to travel`,
    emerged: ({
      surface,
      destination,
      label,
      hits,
    }: {
      surface: string
      destination: string
      label: string
      hits: number
    }) =>
      `Struck at ${label}, ran along ${surface}, and came up under ${destination} · ${hits} fist${hits > 1 ? 's' : ''} out of this surface`,
  },

  spatial: {
    burnt: (a0: string) => `${a0} was unsealed once · the passage will never open there again`,
    tooManyDoors: (a0: string, a1: number) =>
      `${a0} has ${a1} ways out · that is not a sealed room, and now it is a burnt one`,
    carried: (a0: string) =>
      `${a0} carried through the sealed room into the space behind it · it comes back out anywhere, as long as this room stays shut`,
  },

  stitch: {
    threadOut: (a0: string) =>
      `Thread out of ${a0} · the closer the second edge, the stronger the seam`,
    reattached: (a0: number, a1: string) =>
      a0
        ? `${a0} severed part${a0 > 1 ? 's' : ''} sewn back onto ${a1}, moving again straight away`
        : `${a1} has nothing torn off it to sew back`,
    strong: (a0: string, a1: number, a2: string) =>
      `${a1}px of thread · short enough to hold ${a0} and ${a2} together as one body`,
    slack: (a0: number) =>
      `${a0}px of thread · at that length it is cotton, and the seam does not hold`,
  },

  melody: {
    playing: (a0: number) =>
      `Note ${a0} of the piece · so far it is only calming whoever can hear it`,
    landed: (a0: number, a1: string) =>
      `The piece landed · ${a0} section${a0 === 1 ? '' : 's'} are oblivious to everything but ${a1} for the next three minutes`,
    ended: () => 'The piece ended · they notice the room again',
  },

  infection: {
    holdingKnife: (a0: string, a1: string | number) =>
      `${a0} is the one holding the knife now · level ${a1}`,
    kissed: (a0: string) =>
      `${a0} kissed into the group · level 0, and it stays there until it kills something`,
    killed: ({
      killer,
      target,
      worth,
      level,
      note,
    }: {
      killer: string
      target: string
      worth: number
      level: number
      note: string
    }) => `${killer} killed ${target} for ${worth} · level ${level}${note}`,
  },

  windup: {
    winding: (a0: number) =>
      `Rotation ${a0} · ×${a0} in the fist · hit something else to let it go`,
    tooFew: (a0: number, a1: string) =>
      `×${a0} into ${a1} and it is still standing · not enough rotations, and now the arm is empty`,
    landed: (power: number, label: string) => `Hit ${label} after ${power} rotation(s).`,
  },

  predator: {
    nothingToRead: (a0: string) =>
      `${a0} has no ability to read · there is nothing for a Predator to grow against`,
    tooMany: (a0: number, a1: string) =>
      `${a1} carries ${a0} abilities · Predator is at a disadvantage there and will not form`,
    working: (a0: string, a1: number) =>
      `Working ${a0} out alone · ${a1}/3 · being told the answer would only make it weaker`,
    countered: (a0: string, a1: number) =>
      `Predator swallowed ${a0} wherever it was carried (${a1}) · and now there is no Nen at all for forty-eight hours`,
  },

  staff: {
    reached: (a0: number, a1: number, a2: string) =>
      `The staff is out to ${a1} · from ${a2} it a1ed ${a0} bod${a0 === 1 ? 'y' : 'ies'} on either side`,
  },

  senses: {
    stage: (a0: number) =>
      [
        'All senses restored',
        'Sight sealed',
        'Sight + hearing sealed',
        'Sight + hearing + speech sealed',
      ][a0],
  },

  vacuum: {
    alive: (a0: number, a1: string) =>
      a0
        ? `${a1} is alive, so it is not swallowed · ${a0} foreign substance${a0 > 1 ? 's were' : ' was'} drawn out of it instead`
        : `${a1} refused · Blinky considers the target alive`,
    nenTrap: (a0: string) =>
      `${a0} will not go in · it is made of Nen, and that is how you know it is a trap`,
    swallowed: (a0: string, a1: number) =>
      `“${a0}” named aloud and swallowed · ${a1} in the tank, and only the last one ever comes back`,
  },

  snakes: {
    outOfRange: (a0: string) =>
      `${a0} is outside the ten · the snakes only go to someone already in range`,
    building: (a0: number) =>
      `${a0}/10 in range · the user is one of them and cannot be picked out`,
    alreadySuspect: (a0: string, a1: number) =>
      `${a0} is already one of the suspects · the field is only at ${a1}/10`,
    spent: () => 'One of the ten has already been drained · the marionette only ever points once',
    drained: (a0: string) =>
      `Four snakes on ${a0} · eleven seconds and it is empty · the curse is spent and has nothing to rebound onto`,
  },

  'training-shot': {
    sealed: () =>
      `Maintain perfect focus for 3 seconds · the trainee's site action is sealed in Zetsu`,
    held: (a0: string) =>
      `${a0} maintained Zetsu · controlled shot survived and its action was restored`,
  },

  serpent: {
    released: (a0: string) => `${a0} released · the arm uncoils all at once`,
    coiling: ({
      fullyBound,
      pinned,
      coils,
      label,
    }: {
      fullyBound: boolean
      pinned: boolean
      coils: number
      label: string
    }) =>
      fullyBound
        ? `${label} fully constricted · nothing gets through the coils now`
        : `Coil ${coils}/3 around ${label} · ${pinned ? 'its controls are pinned' : 'it can still move'}`,
  },

  flock: {
    dispatched: (a0: number, a1: string) => `Pigeon ${a0} dispatched with ${a1}`,
  },

  relay: {
    staged: (a0: string, a1: boolean, a2: number) =>
      `Cargo ${a0} · relay leg ${a2}/3${a1 ? ' · delivered into relay storage without teleportation' : ''}`,
  },

  healing: {
    unhurt: (a0: string) => `${a0} carries no wound · the cross finds nothing on it to close`,
    mending: (a0: boolean, a1: string) =>
      a0
        ? `Holy Chain closed ${a1} · it answers again`
        : `Enhancement drawn into ${a1} · the wound is half shut, and one more pass finishes it`,
  },

  'heart-vow': {
    staked: (a0: string) =>
      `The stake is around ${a0}'s heart · touch it again to declare a rule, touch anything else and the rule is broken`,
    twoRules: (a0: string) => `${a0} already carries two rules · one stake will not hold a third`,
    declared: (a0: number, a1: string) =>
      `Rule ${a0}/2 declared onto ${a1} · it stays alive as long as it obeys them`,
    broken: (a0: string, a1: string) =>
      `${a1} was touched instead · the rule was broken and the stake went through ${a0}'s heart`,
  },

  'ability-loan': {
    empty: () =>
      'The dolphin is empty · Steal Chain has to take something before there is anything to loan',
    readOut: (a0: string, a1: string) => `${a0} read out in full: ${a1}`,
    spent: (a0: string, a1: string, a2: boolean) =>
      `${a0} used once by ${a1}${a2 ? ', whose nodes were forced open by using it' : ''} · it has already gone back to its owner`,
  },

  contract: {
    signed: (a0: boolean, a1: string) =>
      a0
        ? `${a1} read the terms and signed · one more voluntary signature and it stands`
        : `Both parties have signed · touch either of them to honour it, touch anyone else and it is a breach`,
    honoured: () =>
      `Terms honoured · both signatories collected the agreed reward, and everything they promised each other is open`,
    breached: (a0: string, a1: string) =>
      `${a1} was never party to this · ${a0} breached, and the penalty is a week of Zetsu`,
    served: (a0: string) => `${a0} served its week and is out of Zetsu`,
  },

  'truth-punch': {
    answered: (a0: boolean, a1: number, a2: string) =>
      a0
        ? `${a2}'s own voice answered, and it kept it short · ask again with another blow`
        : `Blow ${a1} · same question, and ${a2} expanded on what it had already said`,
  },

  'blood-search': {
    guideTitle: () => 'Bloody Mary · drops still wet',
    released: (a0: string) =>
      `A drop released into ${a0} · it goes looking by itself and reports back as it finds things`,
    found: (a0: string, a1: number) => `Drop ${a1} found ${a0}`,
    dried: (a0: number) =>
      `Drop ${a0} dried out · about forty minutes was all its aura had, and what it found went with it`,
  },

  'legal-defense': {
    declared: (a0: string) =>
      `${a0} declared the hideout · LSDF answers nowhere else, and only while Morena is here`,
    outside: (a0: string) =>
      `${a0} is outside the hideout · Yokotani has no standing there and nothing happens`,
    guarded: (a0: number, a1: string) =>
      `A level ${a0} guard is standing on ${a1} · it cannot act, and nothing can reach it either`,
  },

  'damage-transfer': {
    resting: (a0: string) =>
      `Left hand resting on ${a0} · every blow taken from now on arrives here instead`,
    noSink: (a0: string) =>
      `The left hand was struck with nothing to pass it on to · ${a0} took all of it itself`,
    transferred: ({
      sink,
      exhausted,
      label,
      load,
    }: {
      sink: string
      exhausted: boolean
      label: string
      load: number
    }) =>
      `${label} was struck and did not feel it · blow ${load} landed on ${sink}${exhausted ? ', which has taken all it can' : ''}`,
  },

  'door-network': {
    nenConstruct: (a0: string) =>
      `${a0} is a Nen construct · it walks through Voconte's frame without being moved at all`,
    trapArmed: (a0: string) =>
      `${a0} armed as the trapped frame · whoever steps into it comes out in the hideout`,
    returnArmed: (a0: string) =>
      `${a0} is the return frame · the pair only works one way through each of them`,
    notADoor: (a0: string) =>
      `${a0} is not a doorframe · walking past one of them does nothing at all`,
    crossed: (a0: string, a1: string) => `${a1} was stepped into and came out at ${a0}`,
  },

  'weapon-body': {
    hammer: (a0: string) => `Hammer · ${a0} flattened where it stood`,
    drill: (a0: unknown, a1: string) =>
      a0
        ? `Drill · ${a1} bored through, and what it was keeping shut is open`
        : `Drill · there was nothing shut inside ${a1} to get at`,
    axe: (a0: boolean, a1: string, a2: string) =>
      a0 ? `Axe · ${a1} taken off ${a2}` : `Axe · ${a2} has nothing left on it to cut off`,
  },

  'coercive-beast': {
    obeyed: (a0: string) => `${a0} did it without being asked`,
    taken: (a0: string) =>
      `${a0} satisfied it three times and is completely the Beast's · nobody is going to say what it satisfied`,
    probed: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} satisfies the condition · ${a2}/3`
        : `${a1} does not satisfy the condition, and that is all anyone will tell you`,
  },

  'coin-growth': {
    awakened: (a0: string) =>
      `${a0} has held the same coin long enough to be awakened by it · what was dormant in it is open`,
    kept: (a0: string, a1: number) => `${a0} keeps the coin · observed value after ten days, ${a1}`,
    transferred: (a0: unknown, a1: string, a2: string) =>
      a0
        ? `The coin was given to ${a2} · its back changed, its value fell to 1, and ${a1} kept none of it`
        : `A coin minted into ${a2} at value 1`,
  },

  'lie-marks': {
    truthful: (a0: string) =>
      `${a0} answered straight · the beast brought its face back without marking it`,
    marked: (a0: number, a1: string) =>
      [
        `A cut opened on ${a1} for the first lie`,
        `The cut on ${a1} went septic for the second · it was warned aloud not to try a third`,
        `Third lie · nobody knows what ${a1} is now, only that it is not what it was`,
      ][a0],
  },

  'drug-synthesis': {
    partner: (a0: string) =>
      `${a0} entered the contract · the beast does not appear at all without a second party`,
    selfPartner: (a0: string) => `${a0} cannot collaborate with itself`,
    guideTitle: () => 'Tubeppa synthesis · route compound',
    routes: (a0: string, a1: string) =>
      `Both partners brought routes · what came out of the beast is a shortcut between ${a0} and ${a1}`,
    material: () =>
      `Both partners brought material · the compound opened what each of them was holding back`,
    inert: (a0: string, a1: string) =>
      `${a0} and ${a1} have nothing in common to work with · the batch is inert`,
  },

  'aura-levy': {
    taboo: (a0: string) =>
      `${a0} came back for a second helping · that is the doctrine's one taboo, and the punishment for it is not gentle`,
    guideTitle: () => 'Tyson · happiness in return',
    read: (a0: string, a1: number, a2: number) =>
      `${a0} read ${a1} characters of the Book · ${a2}% happiness back, and one control taken as the levy`,
  },

  'desire-trap': {
    bait: (a0: string) =>
      `The centipede read ${a0} and put out what it wants as bait · taking the bait is what springs this`,
    sprung: (a0: string) =>
      `The bait was taken · the coercion only started then, and it carried the site to ${a0}`,
  },

  'diffusive-smoke': {
    released: (a0: number) =>
      `Smoke out · ${a0} within seven metres are breathing it, and each of them will be emitting inside two`,
  },

  solicitation: {
    alreadyHeld: (a0: string) =>
      `${a0} is already being held · one body at a time is all she can carry`,
    asked: (a0: string) =>
      `“${a0}, are you free?” · touch it again for yes, or touch anything else to refuse for it`,
    saidYes: (a0: number, a1: string) =>
      `${a1} said yes · the spider is in its ear and the body is not its own · ${a0} others are still being asked`,
    exhausted: (a0: string) =>
      `${a0} had no aura left to feed it · the spider left at speed and it has itself back`,
  },
}
