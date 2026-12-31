// The colours the techniques are already published in, as numbers.
/**
 * Musse's owl, in the pale grey-blue the walk has always perched it in.
 *
 * Exported for the same reason the insect's blue is: the bird is stuck to a
 * bulkhead over Morena's table as well as to the ones in the corridors, and a
 * bird that was one colour on the walk and another in the office would read as
 * two techniques rather than as one technique in two rooms.
 */
export const OWL = 0xa8b7d8
/**
 * Cluck's pigeons, in the grey the birds are drawn in.
 *
 * This flock is
 * ordinary birds under somebody's control, and the thing that marks them as
 * Nen is the thread each one is on rather than a colour no pigeon has.
 */
export const BIRDS = 0xb9bec6
export const AVATAR = 0x888888
export const CARDS = [0x4d8ff0, 0xf0c94d, 0xe5484d]
export const CURSE = 0x9d65d0
export const STAR = 0xffd166
/**
 * Kacho's double, in the pink the registry publishes Without You in.
 *
 * Exported because it sits down at Morena's table as well: it is the one proxy
 * there that answers a death rather than avoiding one, and it takes the chair
 * the moment the guest dies in it.
 */
export const DOUBLE = 0xf6b8d1
export const PORTAL = 0x80edc7
export const FISH = 0x78b6c9
export const PAPER = 0xefb9c8
export const CARGO = 0xe2b86e
export const HOOVER = 0x9fb3c8
/** Order Stamp's own red, the one the technique is published in. */
export const STAMP = 0xcf6d62
/** And the red a locked puppet wears, which is the red of the web's outline. */
export const STAMP_LOCKED = 0xff2d2d
/** Kalluto is drawn in ink: a black kimono, a bob, and a painted face. */
export const PUPPET = 0x1b1b22
/** Bungee Gum is Hisoka's own pink, the same the web draws his filament in. */
export const GUM = 0xf06bb5
/**
 * Little Eye's blue, which is the sphere rather than the animal inside it.
 *
 * Exported because the walk is not the only room the insect is flown in:
 * `$lib/tour/morena` sends the same one over a card table, and a sphere that
 * was one blue in the corridors and another over the wood would read as two
 * techniques.
 */
export const INSECT = 0x55c2ff
/** The Dowsing Chain is steel: the pale blue the dock already publishes it in. */
export const CHAIN = 0x8ecae6
/**
 * Which of the five chains is in the hand, by the technique being held.
 *
 * One hand, five fingers, five chains — and the walk knows the difference
 * between them by the tip alone, which is how the source distinguishes them
 * too: the archive's own entries name the cross on the thumb chain and the
 * blade on the judgment one, and the dock names the syringe on the index and
 * the claw on the middle. The number is the tip `apparitionObjectView`
 * builds, and it is the whole of the vocabulary the two modules share.
 */
export const CHAIN_TIPS: Record<string, number> = {
  dowsing: 0, // the pendulum ball
  'chain-rule': 1, // Steal Chain's syringe
  'chain-bind': 2, // Chain Jail's claw
  healing: 3, // Holy Chain's cross
  'heart-vow': 4, // Judgment Chain's blade
}
/**
 * The heart the vow is sworn on, and the links wound round it.
 *
 * Two colours rather than one, because the whole of this manifestation is the
 * difference between them: meat, and the thing holding it. The flesh is the
 * dark red the source draws it in and the chain is white — not the Dowsing
 * Chain's steel blue, which is a tool, but the light Kurapika's chains are
 * drawn in when one of them is a judgment. Exported for the same reason the
 * insect's blue is: `$lib/tour/morena` swears the same vow over a card table.
 */
export const HEART = 0x7d2338
/**
 * Double Face's violet, the one the registry publishes the bookmark in.
 *
 * Exported because the same boards are opened at Morena's table: Skill Hunter
 * lies on the wood there, and a book that was one colour in the corridors and
 * another on a card table would read as two books.
 */
export const BOOK = 0x9c7ac4
/**
 * Snake Arm is two colours and a ribbon, and it is drawn as it is drawn in the
 * source: an arm of flat black, a violet head at the end of it, and the pink
 * bow at the join that is the whole reason the thing is recognisable. Only the
 * arm is the apparition's own colour — the head and the bow are the scene's,
 * the way the owl's eyes and Kalluto's painted face are.
 */
export const SNAKE = 0x14141a
/** Halkenburg's collective aura, which is the gold of the whole ship's will. */
export const ARROW = 0xf7e27d
/** Rising Sun is the one technique whose colour is a temperature. */
export const SUN = 0xf2a63b
/**
 * And The Sun and Moon's other half, which is the cold end of the same pair.
 *
 * The sun's mark is drawn in the heat above, because the two are the same
 * light: what tells them apart across a promenade is the shape — a disc with
 * rays, and a crescent — and the colour only seconds that.
 */
export const MOON = 0xbcd2f5

/**
 * Enchanting Music: the instrument, and the two airs that leave something in
 * the room to see.
 *
 * The flute is silver because it is the one apparition in the walk that is a
 * made object rather than aura — Melody carries it, and what the technique does
 * is play it. The flowers are the pink the registry publishes the technique in;
 * the notes are paler, because ink hanging in the air of a dark ship has to be
 * legible before it is pretty. The heart of a flower is the walk's own gold.
 */
export const FLUTE = 0xe6e0cf
export const BLOOM = 0xf2a0c8
export const BLOOM_HEART = 0xffd166
export const BLOOM_LEAF = 0x7fc8a0
export const NOTE = 0xd7c6f7

/**
 * The five Guardian Spirit Beasts, each in the colour the registry already
 * publishes its ability in.
 *
 * They are the one family of apparitions in the walk that are animals rather
 * than marks, and the walk has no business inventing a palette for them: the
 * dock draws Camilla's ability in that pink and the archive has done so since
 * the abilities page was built, so the thing that turns up in the room is that
 * pink too, and a visitor who has met the technique on the web recognises it
 * aboard without being told.
 *
 * The coin is the exception that is not one: it is gold because it is a coin,
 * and it has to be told from the wheel that produced it at a glance.
 */
export const MEDUSA = 0xd98cae
/**
 * Tserriednich's, in the violet the walk has always stood it in.
 *
 * Exported for the reason the owl's grey-blue and the insect's blue are: the
 * same beast stands in the hideout's office when somebody sits down at Morena's
 * table carrying Three-Lie Transformation, and a Guardian Spirit Beast that was
 * one colour in the corridors and another over the wood would read as two.
 */
export const CHIMERA = 0x9e6d89
export const TOAD = 0x7fb08a
/** The gas, which is the one thing in the walk that is meant to look wrong. */
export const GAS = 0xb9e08f
export const WHEEL = 0xd7b34f
export const COIN = 0xf4d67a
export const WOG = 0xe8c4d8
export const CENTIPEDE = 0xc98a5e
export const DRAGON = 0x8fb8c9
/** Camilla's cat is drawn in her own pink, like the jellyfish: they are hers. */
export const CAT = 0xd98cae
export const MOUTHS = 0xb9a6d8

/**
 * The six colours Salé-salé's mouths put out, one per mouth.
 *
 * The ability is one influence and the drawing is one head with a dozen mouths
 * on it, so what tells the parts apart has to be the colour: each mouth is
 * breathing out something of its own, and the room ends up holding all of them.
 * Six because that is how many steps the room takes to fill — the nth part of
 * the room is the nth mouth's, and a visitor watching it fill sees a new colour
 * arrive each time rather than more of the last one.
 */
export const FUME_COLOURS = [0xc9a0e8, 0x8fd5e0, 0xe8c48f, 0x9fe0a8, 0xe89fb8, 0xd8d88f]

/** Momoze's guardian and its replicas share one neutral, chosen palette. */
export const SPRITES = [0xd3c9c3]
/**
 * How many puffs of gas a room gets, and how many tentacles the jellyfish has.
 *
 * Both are a handful for the shoal's reason: what the visitor has to read
 * across a promenade is *this room is full of it*, and the twentieth puff says
 * that no better than the tenth.
 */
export const PUFFS = 10

/**
 * How many flowers a room in bloom gets, and how many notes are left hanging.
 *
 * Both are a handful rather than a census, for the shoal's reason: what the
 * visitor has to read across a promenade is *this room has been played into*,
 * and two hundred flowers say that no better than sixteen while costing a
 * hundred and eighty more meshes.
 */
export const FLOWERS = 16
export const LOOSE_NOTES = 12

/** How many fish a room gets, whatever its size. A shoal, not a census. */
export const SHOAL = 7
/** How many dolls a room gets over and above one per thing standing in it. */
export const LOOSE_DOLLS = 5
/** Air Blow is a palm blast of pale air; Remote Punch is a fist of blue aura. */
export const GUST = 0xc6f1ff
export const PUNCH = 0x55a7ff
/** Ripper Cyclotron's own gold, as the dock publishes the technique. */
export const CYCLOTRON = 0xf2c34f
/** Double Machine Gun's own amber, as the dock publishes the technique. */
export const VOLLEY = 0xe6ad57
