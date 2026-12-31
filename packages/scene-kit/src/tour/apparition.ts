import type { HumanAppearance } from './humanAppearance'
import type { Vec2 } from './types'
import type { CardFace } from './cardFace'

export type ApparitionKind =
  /** A live opponent supplied by a game played inside the walk. */
  | 'combatant'
  | 'lsdf-guard'
  | 'benjamin-guardian'
  | 'halkenburg-guardian'
  | 'nasubi-guardian'
  | 'tserriednich-second'
  | 'dolphin'
  | 'predator-salesale'
  | 'blood-snake'
  | 'nen-spider'
  | 'cookie'
  | 'phone'
  | 'cloth'
  | 'staff'
  | 'jupiter'
  | 'pain-armour'
  | 'animal-object'
  /** Musse's owl, perched where Secret Window attached it. */
  | 'owl'
  /** Mizaistom's card, laid on the room: blue, yellow, then red. */
  | 'card'
  /** Beyond's mark, on the victim and on the sacrifice hidden among its own. */
  | 'mark'
  /** Benjamin's palm star, over a room whose Hatsu the baton took. */
  | 'star'
  /** Kacho's double, standing in the room it was left to guard. */
  | 'double'
  /** One mouth of Fugetsu's tunnel. */
  | 'portal'
  /** One of Chrollo's fish, swimming the room it was loosed in. */
  | 'fish'
  /** One of Kalluto's dolls, stuck to something in the room it watches. */
  | 'paper'
  /** Order Stamp's 人, on the head of a thing it has made a puppet of. */
  | 'stamp'
  /** Cargo a relay is holding, waiting to be advanced to the next one. */
  | 'cargo'
  /** Blinky himself: the vacuum, carried at the visitor's side. */
  | 'hoover'
  /** Kalluto, stood in a room the snakes are loose in. */
  | 'puppet'
  /** A strand of Bungee Gum strung across a room, waiting to be walked into. */
  | 'gum'
  /** Sayird's insect, flying the room the sphere was sent to. */
  | 'insect'
  /** Shalnark's antenna, stuck into a solid. */
  | 'antenna'
  /** The Dowsing Chain: links off the visitor's hand, with the ball on the end. */
  | 'chain'
  /** Skill Hunter, held open in front of the visitor with a ribbon on one page. */
  | 'book'
  /** Snake Arm, wound round the thing it is holding fast. */
  | 'snake'
  /** The Sun and Moon's sun, burning over the thing one hand marked. */
  | 'sun-mark'
  /** And its moon, over the thing the other hand marked. */
  | 'moon-mark'
  /** Melody's flute, materialized in the visitor's hands. */
  | 'flute'
  /** One flower of the room the soft air put in bloom. */
  | 'bloom'
  /** One note of the sharp air, loose in the room it was played into. */
  | 'note'
  /** Camilla's Guardian Spirit Beast, hung under the deckhead of one room. */
  | 'medusa'
  /** Tserriednich's, stood beside the last thing it touched. */
  | 'chimera'
  /** And what its third contact left standing where a fitting used to be. */
  | 'monster'
  /** Tubeppa's, squatting in the room it is filling. */
  | 'toad'
  /** One puff of what it is filling the room with. */
  | 'gas'
  /** Zhang Lei's, turning over the room it was raised in. */
  | 'wheel'
  /** And the coin at its mouth, worth nothing to anybody who does not take it. */
  | 'coin'
  /** Tyson's heart-shaped Guardian Spirit Beast, which produces Eye-wogs. */
  | 'tyson-guardian'
  /** One of Tyson's Eye-wogs, attached to the reader it is levying. */
  | 'wog'
  /** Luzurus's, coiled in the room it baited. */
  | 'centipede'
  /** Salé-salé's, hanging in the room its mouths are filling. */
  | 'mouths'
  /** One part of what those mouths have put into the room. */
  | 'fume'
  /** One of Momoze's, wherever it has got to. */
  | 'sprite'
  /** One of Cluck's, circling whoever called the flock in. */
  | 'bird'
  /** Marayam's, filling the doorway of the room it shut you into. */
  | 'dragon'
  /** Camilla's other one, taking apart the room that wears her name. */
  | 'cat'
  /**
   * Lovely Ghostwriter's beast, at the elbow of whoever it is writing for.
   *
   * Neon's, and Chrollo's since he took it: a pale animal with its mouth open
   * and a pen in one hand, which does the writing while its owner does not.
   * The only manifestation in the archive that belongs to the person rather
   * than to the room they are standing in.
   */
  | 'ghost'
  /**
   * Morena Prudo, seated behind her fan in the hideout's office.
   *
   * A person rather than a technique, as in the manga: a game master who does
   * nothing until you sit down. Laid out by `$lib/tour/morena`, not here.
   */
  | 'dealer'
  /** One card of that game, face up or face down on the table between them. */
  | 'game-card'
  /** Aura left on a seam a technique forced, seen only in Gyo. `cast/residue`. */
  | 'residue'
  /**
   * The visitor's own heart, worn where it is, with the vow wound round it.
   *
   * Judgment Chain is the one capability in the archive that is not aimed at
   * the room: Kurapika's chain goes into a chest, and the chest it goes into
   * here is the reader's. So this is the only apparition in the walk that is
   * *inside* the person carrying it — worn like the Dowsing Chain and the open
   * book, but at the sternum rather than in a hand, and visible by looking
   * down at yourself, which is the only direction the vow points.
   */
  | 'vow-heart'
  /**
   * Moonlight Act's pen and paper, and the contract they become.
   *
   * The one ability in the archive whose manifestation is stationery: Longhi
   * transmutes her aura into a pen and a sheet, and what the technique does is
   * done by writing on the one with the other. Blank and held up between the
   * two parties while the terms are being stated; signed, and lying in the
   * corner of the table, once they have agreed to them.
   */
  | 'contract'
  /** A canonical character represented in the living reconstruction. */
  | 'avatar'

/**
 * One thing Nen has left standing in the ship.
 *
 * `id` is stable across frames — the scene keys its meshes on it, so a card
 * that goes from blue to yellow is the same card turned over rather than a new
 * one built and the old one thrown away.
 */
export interface Apparition {
  id: string
  kind: ApparitionKind
  spaceId: string
  tierId: string
  /** Where it stands, in the coordinates of the deck it is on. */
  at: Vec2
  /** Direction of travel for moving humans, in radians around the vertical axis. */
  heading?: number
  /** Attested design variant, independent of animation stage or heading. */
  variant?: 'slender' | 'enlarged' | 'aggressive'
  /** Presentation attachment: room apparitions must never snap to the camera. */
  carried?: boolean
  /** Original object's silhouette retained by an animal-object hybrid. */
  objectShape?: { size: Vec2; height: number; kind: string }
  /** How high its centre is, in metres above sea level, like every other Y. */
  y: number
  /** Its size in metres: what that measures is the kind's own business. */
  size: number
  /** What it is drawn in, as three.js takes a colour. */
  colour: number
  /** How far the technique has got: the card's three stages, and nothing else. */
  stage: number
  /** Visual direction for the shared human figure used by tour-derived games. */
  human?: HumanAppearance
  /**
   * Whether only Gyo shows it.
   *
   * One thing in the walk is deliberately hidden — the sacrifice Beyond chose
   * among the victim's own — and Emperor Time is what finds it, exactly as the
   * technique says. The scene draws it faintly rather than not at all when the
   * ship is laid open.
   */
  hidden: boolean
  /** The other mouth of the tunnel, for the portal that has to see through it. */
  pair?: { spaceId: string; tierId: string; at: Vec2; y: number }
  /**
   * How far up something wound round a solid has to climb, in metres.
   *
   * Only Snake Arm has one. Everything else in this list stands beside a thing
   * or over it; the arm is wrapped *around* it, so it needs the height of what
   * it is holding as well as the width, and one `size` cannot say both.
   */
  climb?: number
  /**
   * What is printed on it, for the one apparition that has a front and a back.
   *
   * Only a game card has one, and only while it is lying face up: the drawing
   * is the difference between a card somebody has read and a card somebody has
   * been *told about*, which is the whole of what reading a hand buys. A card
   * face down has no face here, because it has none on the table either.
   */
  face?: CardFace
  /**
   * Whether the visitor may take hold of it.
   *
   * Nothing the ship or a technique leaves standing is: an aura shell is a
   * thing to walk past. Morena's table is the exception the walk sits down at,
   * and there a card is not scenery — it is the move. The scene answers what is
   * down the reticle and reports the `id`; what taking hold of it *does* is
   * decided where the game is, which is never here.
   */
  pick?: boolean
  /**
   * How far from `at` the thing may wander, in metres.
   *
   * The fish have one, and so does everything that was sent somewhere with
   * instructions to move about once it got there: the free bird, a double
   * posted to wander, and Sayird's insect, which never holds still at all.
   * Everything else in this list is nailed to a point, and an aquarium is the
   * size of the room it is in.
   */
  spread?: number
}

export const VOW_CHAIN = 0xf4f4ff
/** And the ribbon, which has to be the one thing in the book that is not violet. */
export const BOOKMARK_RIBBON = 0xffd166
export const SNAKE_HEAD = 0xa06ad4
export const SNAKE_BOW = 0xef7ac8
export const TENTACLES = 12
