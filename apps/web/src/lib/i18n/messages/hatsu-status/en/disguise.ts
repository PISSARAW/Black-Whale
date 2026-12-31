export const messagesDisguise = {
  disguise: {
    forged: (a0: string, a1: string) =>
      `${a0}'s real information concealed beneath “${a1}” · its original function remains underneath`,
  },

  scarlet: {
    swept: (a0: string, a1: number, a2: number) =>
      a1
        ? `${a0} at 100% in every category · ${a1} sealed element${a1 > 1 ? 's' : ''} answered · ${a2} hours of life spent`
        : `${a0} was already running at full efficiency · ${a2} hours of life spent for nothing`,
  },

  'chain-rule': {
    nothingToTake: (a0: string) =>
      `${a0}'s aura is draining out of the syringe, but there was no ability in it to take`,
    drained: (a0: string, a1: string) =>
      `${a0} pulled out of ${a1} · it is held in Zetsu and does not get it back until the chain returns it`,
  },

  'chain-bind': {
    vowViolated: (a0: string) => `Vow violated on ${a0} · Chain Jail rejects non-Spider target`,
    bound: (a0: string) => `${a0} bound in forced Zetsu · all actions sealed`,
  },

  dowsing: {
    probed: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} · pendulum detects uncertainty or deception (${a2}%)`
        : `${a1} located · signal ${a2}%`,
  },

  enhance: {
    reinforced: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} at full Ren · there is more aura in it than it can hold and the mantle spills onto everything beside it`
        : `${a1} reinforced · aura output ${a2}/5`,
  },

  growth: {
    grown: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} Nen growth ${a2}/10 · progress is slow on an untrained person`
        : `${a1} germinated to growth stage ${a2}/10`,
  },

  vehicle: {
    launched: (a0: number, a1: number) =>
      `Vehicle launched · ${a0} passengers burning ${a1}% of their own aura to move the hull`,
    boarding: (a0: number) => `${a0}/5 passengers aboard · click a passenger to depart`,
    alreadyAboard: (a0: string) =>
      `${a0} is already aboard · the vehicle needs a second passenger before it departs`,
    full: (a0: string) => `${a0} refused · the transformed hull is full at 5 passengers`,
  },

  scout: {
    conjured: (a0: string) =>
      `${a0} is made of aura · Little Eye cannot take hold of a conjured creature`,
    tooBig: (a0: number, a1: string) =>
      `${a1} is ${a0}× bigger than a hamster · the ball has nothing it can hold`,
    taken: (a0: number) =>
      `A host of ${a0}px² taken · what it sees and hears comes back, and it keeps seeing aura while it lasts`,
  },

  tribunal: {
    blue: (a0: string) => `BLUE · ${a0} is admitted and answers to the court from now on`,
    yellow: (a0: string) =>
      `YELLOW · ${a0} is under the court's control and did as it was told · flip the card if it stops`,
    yellowReversed: (a0: string) =>
      `YELLOW REVERSED · ${a0} is boxed in and can still speak · the box does not hold long`,
    released: (a0: string) =>
      `${a0} is out of the box · the court can restrain it as many times as it needs to`,
    red: (a0: string) => `RED · ${a0} is dismissed and no longer answers to this court`,
  },

  curse: {
    victim: (a0: string) =>
      `${a0} was named the victim · a sacrifice among its own was chosen at the same moment and marked where nothing shows`,
    noKin: (a0: string) =>
      `${a0} has nobody of its own aboard · there is no one for the mark to have been put on`,
    searched: (a0: boolean, a1: string) =>
      a0
        ? `Gyo catches the birthmark burning close to ${a1} · the carrier is one of the passengers around it`
        : `Gyo finds nothing on ${a1} · whoever cast this masked their own aura in it`,
    spent: (a0: string) =>
      `The sacrifice died · the curse crossed the whole page and took ${a0}, and nothing on it says who cast it`,
  },

  blast: {
    fired: (_count: number, label: string) => `Left palm aimed at ${label}. Outcome unknown.`,
  },

  surveillance: {
    recorded: (a0: boolean, a1: boolean, a2: string) =>
      a0
        ? `${a2} · owl recorded impending death`
        : a1
          ? `${a2} · owl recorded a location change`
          : `${a2} · live feed stable, earlier footage retained`,
  },

  future: {
    predicted: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} added to the immutable ten-second prediction · choose a different real action`
        : `Prediction ended · ${a2} actions remain as afterimages`,
  },

  resurrection: {
    killed: (a0: string) => `${a0} killed Camilla · post-mortem counterattack materializing`,
    absorbed: (a0: string) => `${a0}'s life force absorbed · Camilla fully resurrected`,
  },

  poetry: {
    line: (a0: number) => `Line ${a0}/3 written · the words chosen are what decides the effect`,
    light: ({
      target,
      verse,
      cleared,
      seasonal,
    }: {
      target: string
      verse: string
      cleared: number
      seasonal: boolean
    }) =>
      `“${verse}” · the word for light purified ${target} and lifted ${cleared} thing${cleared === 1 ? '' : 's'} off it${seasonal ? ', and the season carried it further' : ''}`,
    fire: (a0: string, a1: string, a2: boolean) =>
      `“${a0}” · whatever the fist strikes burns, and ${a1} was what it struck${a2 ? ' · the season made it burn through' : ''}`,
    inert: (a0: string) =>
      `“${a0}” · there is no word of invocation anywhere in it · the strip stays a strip of paper`,
  },

  restoration: {
    restored: (done: number, label: string) =>
      done
        ? `Treatment of ${label} complete. Eight simulated hours of rest.`
        : `Cookie starts treating ${label}. Thirty simulated minutes in three seconds.`,
  },

  transformation: {
    toggled: ({
      active,
      disabled,
      total,
      label,
    }: {
      active: boolean
      disabled: number
      total: number
      label: string
    }) =>
      active
        ? `${label} in the harmless form · ${disabled} of its ${total} controls are past what that body can do`
        : `${label} back to its true form · everything within reach again`,
  },

  rhythm: {
    armed: (a0: number, a1: string) =>
      `${a1} wears the conjured attire and holds the spear · its reach covers ${a0} neighbour${a0 === 1 ? '' : 's'}, and the attire covers it`,
  },

  impact: {
    escaped: (a0: string) => `${a0} got out of earshot before the sphere closed on it`,
    caught: (a0: string) => `Jupiter caught ${a0} and closed`,
    chasing: (a0: string, a1: number) => `Jupiter is still chasing ${a0} · pass ${a1}/4`,
    conjured: (a0: string) =>
      `Jupiter conjured over ${a0} · the dance is done, so it will not stop now`,
  },

  mimicry: {
    studied: (a0: number, a1: string) =>
      `${a0} seconds spent with ${a1} · that is exactly how long its form will hold`,
    copied: (a0: string, a1: string, a2: number) =>
      `${a1} took ${a0}'s form · ${a2} seconds of it, whatever the difference in size`,
    expired: (a0: string, a1: string) =>
      `The time bought with ${a0} ran out and ${a1} is itself again`,
  },

  theft: {
    needsControl: () => 'Skill Hunter requires an exposed button or link',
    sealed: (a0: string) => `${a0} sealed in Skill Hunter`,
  },

  bookmark: {
    alreadyHeld: (a0: string) => `${a0} is already the held page · the other hand holds the book`,
    twoOnly: (a0: string) => `Two open pages is the whole of it · ${a0} would need a third hand`,
    pinned: (a0: boolean, a1: string, a2: string) =>
      a0
        ? `${a2} held open by the bookmark · the book is free to open somewhere else`
        : `Both pages are open at once · ${a1} and ${a2} can be used together`,
  },

  devour: {
    notSealed: (a0: string) =>
      `${a0} is not a sealed room · the fish suffocates among all those open doors`,
    eaten: (a0: string) =>
      `${a0} has been eaten through · it still stands, still answers, and still does not know`,
    biting: (a0: string, a1: number) =>
      `${a0} being eaten · bite ${a1}/4 · no pain, no blood, no mark on it`,
  },

  pocket: {
    wrapped: (a0: boolean, a1: string) =>
      a0
        ? `${a1} wrapped up · it fits in a palm now, and nothing about it is damaged`
        : `${a1} let back out of the cloth at its original size`,
  },

  teleport: {
    nowhere: (a0: string) =>
      `${a0} stayed where it was · there is nowhere else on this page to put it`,
    moved: (a0: string, a1: string) =>
      `${a1} is no longer where it stood · it is beside ${a0}, and it was not asked`,
  },

  polarity: {
    marked: (a0: boolean, a1: string) =>
      a0
        ? `Sun and plus pressed onto ${a1} · touch it again to hold the contact, or place the Moon`
        : `Moon and minus pressed onto ${a1} · the pair is placed but nothing has touched yet`,
    charging: (a0: number, a1: string) =>
      `Contact held on ${a1} for ${a0} second${a0 > 1 ? 's' : ''} · ${a0 >= 4 ? 'fully charged' : 'three to five is full power'}`,
    closing: (a0: number) =>
      `${a0}px between the two marks · they were carried together and have still not met`,
    detonated: (a0: boolean, a1: number, a2: number) =>
      a0
        ? `Fully charged marks met · ${a1} bodies went up, not just the two bearing them`
        : `The marks touched at charge ${a2} · only the two bearers went up`,
  },

  command: {
    noHead: (a0: string) => `${a0} has no head · there is nothing on it to stamp`,
    alive: (a0: string) =>
      `${a0} is not an object · the stamp refuses it, though a Nen copy of it would do`,
    stamped: (a0: number, a1: string) =>
      `人 on ${a1}'s head · ${a0}/20 puppets · click a stamped one again to lock it`,
    lockedToggle: (a0: string, a1: boolean, a2: number) =>
      a1
        ? `${a0} locked · ${a2} puppet${a2 === 1 ? '' : 's'} listening · click anywhere else to order them`
        : a2
          ? `${a0} unlocked · ${a2} puppet${a2 === 1 ? '' : 's'} still listening`
          : `${a0} unlocked · nothing is listening, so clicks stamp heads again`,
    noPuppetsLocked: (a0: number) =>
      a0
        ? `None of the ${a0} puppets is locked · the order is spoken to nobody`
        : `Nothing is stamped · the order is spoken to nobody`,
    order: (a0: string, a1: number) =>
      `“Go to ${a0}” · simple enough for all ${a1} locked puppet${a1 === 1 ? '' : 's'} to follow it`,
  },

  'identity-swap': {
    leftHand: (a0: string) =>
      `Left hand on ${a0} · its likeness is taken, its destination is not · now choose who wears it`,
    ownFace: (a0: string) => `${a0} cannot wear its own face · touch a second identity`,
    swapped: (a0: string, a1: string) =>
      `${a0} and ${a1} are wearing each other's faces · both still lead exactly where they always led`,
  },

  divination: {
    sameArea: () =>
      'The dial will not take another call from this area · move somewhere else first',
    noCalls: () => 'No calls left today · the handset has its allowance and that was it',
    guideTitle: (a0: number) => `Love Dial 6700 · call ${a0}/4`,
    reading: (a0: string, a1: string, a2: number) =>
      `Dialled ${a0} · the ideal partner is ${a1} (${a2}%) · that is all the handset will say`,
  },

  prophecy: {
    ownFuture: () => 'Lovely Ghostwriter cannot write the fortune of whoever is holding the pen',
    incomplete: (a0: string, a1: string) =>
      `${a0} did not write down ${a1} · the quill will not move on an incomplete slip`,
    consulting: (a0: string) =>
      `The quill is still moving over ${a0}'s slip · the trance has not broken yet`,
    guideTitle: () => 'Lovely Ghostwriter · foretold paths',
    written: (a0: string, a1: number) =>
      `Four quatrains written for ${a0} in a trance · the first one is the past, the ${a1} routes after it are not`,
  },

  clone: {
    copyOfCopy: () => 'A copy has nothing left to copy · touch an original object',
    noBody: (a0: string) => `${a0} has no visible body to copy`,
    copied: (a0: boolean, a1: string) =>
      a0
        ? `${a1} copied · what came out of the right hand is a body, and it does none of what the original does`
        : `${a1} copied · the replica lies beside the original with none of its function`,
    expired: (a0: string) => `The copy of ${a0} reached its twenty-four hours and went`,
  },

  puppet: {
    needsControl: () => 'Black Voice needs a button or link for its antenna',
    bothPlanted: () => 'Both antennae are in use. Select a marked target.',
    planted: (label: string) => `Antenna planted on ${label}. Click again to issue an order.`,
    ordered: (a0: string, a1: string | null) =>
      `The order went into ${a0}${a1 ? `, not into ${a1}` : ''}`,
  },

  barrage: {
    fired: (a0: number, a1: string, a2: number) =>
      `${a0} bullets across ${a1} and what stood beside it${a2 ? ` · ${a2} Nen construct${a2 > 1 ? 's' : ''} torn straight through` : ''}`,
  },

  projection: {
    recalled: (a0: string) => `${a0} was touched · the double is gone and he is back inside it`,
    passedThrough: (a0: string) =>
      `The double passed straight through ${a0} without opening anything on the way`,
    left: (a0: string) =>
      `The double left ${a0} behind · the body does nothing while he is out, and touching it ends this`,
  },

  animate: {
    noAura: (a0: string, a1: boolean) =>
      `${a0} refused · there is no aura left today for ${a1 ? 'a third large body' : 'an eleventh small one'}`,
    touched: (a0: string) => `${a0} touched · the change takes a few seconds to come through`,
    alive: (a0: string, a1: boolean) =>
      `${a0} is alive and still doing its job · ${a1 ? 'a large body, so' : 'small, so'} its aura will not last long`,
    spent: (a0: string) => `${a0} used up its aura and is an object again`,
  },

  needle: {
    crippled: (a0: string) => `${a0} already survived an order · it is crippled and takes no more`,
    inserted: (a0: string) =>
      `A needle into ${a0} and one order given · there is nothing left in it that could stop`,
    straining: (a0: string, a1: number) =>
      `${a0} is still carrying out its order · ${a1}/3 before the body gives`,
    burntOut: (a0: string) =>
      `${a0} carried the order out and burnt itself doing it · crippled from here on`,
  },
}
