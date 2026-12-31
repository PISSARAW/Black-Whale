import { declaredBlackWhaleProfile } from './blackWhaleAppearanceProfiles'
import appearanceFile from '../../../../data/characters/appearance.json'
import { MARAYAM_FRAME } from './mangaMarayamProfile'
import { ZHANG_LEI_FRAME } from './mangaZhangLeiProfile'
import type { Apparition } from './apparition'
import type { TwinCostume } from './mangaTwinWardrobe'
import type { HumanFaceFeatures } from './humanFaceFeatures'
import { SILENT_MAJORITY_PALETTE } from './silentMajorityPalette'

/**
 * What a body aboard looks like: the declaration first, the role second.
 *
 * ADR-005. Until it, this file was the whole answer — nine role profiles and a
 * hash of the person's own id, which meant Kurapika was drawn as "some hunter"
 * with a haircut nobody chose. The likeness is a fact of the catalogue now, so
 * what this file does is *project* one: `data/characters/appearance.json` says
 * what somebody looks like, and everything below turns that into the numbers
 * the figure builder consumes.
 *
 * The order is the whole doctrine, and it is `wardrobe.ts`'s order:
 *
 * 1. a declared likeness, if the catalogue holds one for this person;
 * 2. the role profile, hash variation included, if it does not.
 *
 * There is no third step and no merge. A guard nobody declared is drawn today
 * exactly as they were drawn yesterday — ADR-005 §5, "l'anonyme reste anonyme"
 * — and that is a promise about diffs, not a figure of speech.
 */

/**
 * The vocabularies below are `packages/contracts`' — written out rather than imported.
 *
 * The contracts are a lint tool run over `data/`, not a runtime dependency of
 * the site: importing them here would ship zod and a schema to every visitor so
 * the browser could re-learn what CI already checked. So the walk keeps its own
 * copy, and `scripts/likeness.test.ts` reads both files as text and fails the
 * build if they drift — the same arrangement `nenCreatureFigure.ts` has had for
 * the Nen creature silhouettes, and for the same reason.
 */
export const HAIR_STYLES = [
  'short',
  'military',
  'swept',
  'long',
  'ponytail',
  'spiked',
  'shaved',
  'bob',
  'bowl',
  'slicked-back',
  'pompadour',
  'drills',
  'chonmage',
  'hime',
  'curly',
  'afro',
  'wild',
  'bald-crown',
  'bun',
  'curtain',
] as const

export const ATTIRE = [
  'civilian',
  'uniform',
  'suit',
  'combat',
  'ritual',
  'gown',
  'changshan',
  'kimono',
  'kakin-robe',
] as const

export const SIGNATURES = [
  'glasses-round',
  'glasses-thin',
  'glasses-rectangular',
  'tiara',
  'crown',
  'beard-full',
  'moustache',
  'mutton-chops',
  'goatee',
  'forehead-cross',
  'face-paint-star-tear',
  'earrings',
  'chain-right-hand',
  'fur-collar',
  'katana',
  'umbrella',
  'fan',
  'flute',
  'bandages-full',
  'stitches',
  'lips-full',
  'frills',
  'tattooed-arms',
] as const

export const FRAMES = ['adult', 'child', 'infant'] as const
export const POSTURES = ['upright', 'neutral', 'relaxed', 'stooped'] as const

export type HairStyle = (typeof HAIR_STYLES)[number]
export type Attire = (typeof ATTIRE)[number]
export type Signature = (typeof SIGNATURES)[number]
export type Frame = (typeof FRAMES)[number]
export type HumanPosture = (typeof POSTURES)[number]

export interface HumanProportions {
  torso: number
  limbs: number
  hips: number
  shoulderSlope: number
  posture: HumanPosture
}

export const NEUTRAL_HUMAN_PROPORTIONS: HumanProportions = {
  torso: 1,
  limbs: 1,
  hips: 1,
  shoulderSlope: 0,
  posture: 'neutral',
}

export interface HumanProfile {
  /** Optional face shell only; eyes, hair, clothing and the body's rig retain their own identity. */
  faceLike?: string
  plainSuit?: boolean
  build: 'slim' | 'average' | 'broad'
  height: number
  shoulders: number
  /** Optional catalogue refinements; absent profiles retain the canonical silhouette. */
  proportions?: Partial<HumanProportions>
  skin: number
  hair: number
  hairStyle: HairStyle
  face: 'narrow' | 'round' | 'square'
  faceFeatures?: Partial<HumanFaceFeatures>
  expression: 'neutral' | 'severe' | 'tired' | 'anxious' | 'hostile'
  jacket: number
  trousers: number
  shirt: number
  accent: number
  clothing: Attire
  royalCostume?: TwinCostume
  /** Body plan; undeclared role profiles remain adults. */
  frame: Frame
  /** Annexe B pieces this body wears. Empty for everyone undeclared. */
  signatures: readonly Signature[]
  /** Catalogue id for authored likeness geometry, or `null`. */
  likeness: string | null
}

const ROLE_PROFILES: Record<
  Exclude<NonNullable<Apparition['human']>['role'], 'morena'>,
  HumanProfile
> = {
  witness: {
    build: 'average',
    height: 1,
    shoulders: 1,
    skin: 0xd8b49a,
    hair: 0x342820,
    hairStyle: 'swept',
    face: 'round',
    expression: 'anxious',
    jacket: 0x59636d,
    trousers: 0x29313a,
    shirt: 0xd8d3c8,
    accent: 0x8ba2b5,
    clothing: 'civilian',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
  guard: {
    build: 'broad',
    height: 1.04,
    shoulders: 1.12,
    skin: 0xc99473,
    hair: 0x201c1a,
    hairStyle: 'military',
    face: 'square',
    expression: 'severe',
    jacket: 0x475467,
    trousers: 0x273140,
    shirt: 0xd6d9dc,
    accent: 0xd3a742,
    clothing: 'uniform',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
  'nen-guard': {
    build: 'broad',
    height: 1.06,
    shoulders: 1.14,
    skin: 0xb8795d,
    hair: 0x171719,
    hairStyle: 'spiked',
    face: 'square',
    expression: 'hostile',
    jacket: 0x582d3b,
    trousers: 0x2c1d26,
    shirt: 0xd9d1cc,
    accent: 0xc95062,
    clothing: 'uniform',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
  hunter: {
    build: 'average',
    height: 1.05,
    shoulders: 1.06,
    skin: 0xc8906f,
    hair: 0x252129,
    hairStyle: 'spiked',
    face: 'narrow',
    expression: 'tired',
    jacket: 0x354356,
    trousers: 0x202a37,
    shirt: 0xc7d0d8,
    accent: 0x6f9fbd,
    clothing: 'combat',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
  fighter: {
    build: 'broad',
    height: 1.08,
    shoulders: 1.16,
    skin: 0xb9785d,
    hair: 0x241719,
    hairStyle: 'short',
    face: 'square',
    expression: 'hostile',
    jacket: 0x753e3c,
    trousers: 0x332426,
    shirt: 0xd9c9bf,
    accent: 0xc36f68,
    clothing: 'combat',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
  steward: {
    build: 'slim',
    height: 0.98,
    shoulders: 0.94,
    skin: 0xe0b894,
    hair: 0x4b3527,
    hairStyle: 'short',
    face: 'narrow',
    expression: 'neutral',
    jacket: 0x335d7d,
    trousers: 0x22384c,
    shirt: 0xeee8dc,
    accent: 0x69a7cf,
    clothing: 'suit',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
  victim: {
    build: 'slim',
    height: 1,
    shoulders: 0.96,
    skin: 0xb99b88,
    hair: 0x2e2928,
    hairStyle: 'shaved',
    face: 'narrow',
    expression: 'tired',
    jacket: 0x55565c,
    trousers: 0x303136,
    shirt: 0xbdbab3,
    accent: 0x6c2024,
    clothing: 'civilian',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
  'silent-majority': {
    build: 'slim',
    height: 0.96,
    shoulders: 0.94,
    skin: SILENT_MAJORITY_PALETTE.porcelain,
    hair: SILENT_MAJORITY_PALETTE.hair,
    // The puppet's helmet is its own shape — `silentMajorityHair` — and a cap
    // under it would only show through the opening left for the mask.
    hairStyle: 'shaved',
    face: 'narrow',
    expression: 'neutral',
    jacket: SILENT_MAJORITY_PALETTE.cloth,
    trousers: SILENT_MAJORITY_PALETTE.porcelain,
    shirt: 0x171717,
    accent: SILENT_MAJORITY_PALETTE.porcelain,
    clothing: 'ritual',
    frame: 'adult',
    signatures: [],
    likeness: null,
  },
}

/**
 * Every declared likeness, projected once at module load.
 *
 * `appearance.json` is validated by canon-lint before it ever reaches here, so
 * the cast is a statement about who checked rather than a shortcut: the shape
 * is guaranteed by `packages/contracts`, and re-parsing it in the browser would
 * ship a schema to every visitor to re-learn what CI already knows.
 */
const LIKENESSES: ReadonlyMap<string, HumanProfile> = new Map(
  (appearanceFile.declared as ReadonlyArray<DeclaredLikeness>).map((entry) => [
    entry.id,
    {
      build: entry.body.build,
      height: entry.body.height,
      shoulders: entry.body.shoulders ?? 1,
      proportions: entry.body.proportions,
      skin: Number(entry.colours.skin),
      hair: Number(entry.colours.hair),
      hairStyle: entry.head.hairStyle,
      face: entry.head.face,
      faceFeatures: entry.head.features,
      expression: entry.head.expression,
      jacket: Number(entry.colours.attire.jacket),
      trousers: Number(entry.colours.attire.trousers),
      shirt: Number(entry.colours.attire.shirt),
      accent: Number(entry.colours.attire.accent),
      clothing: entry.attire,
      frame: entry.body.frame,
      signatures: entry.signatures,
      likeness: entry.id,
    },
  ]),
)

/** The subset of an `appearance.json` entry the walk actually draws. */
interface DeclaredLikeness {
  id: string
  body: {
    build: HumanProfile['build']
    height: number
    frame: Frame
    shoulders?: number
    proportions?: Partial<HumanProportions>
  }
  head: {
    face: HumanProfile['face']
    hairStyle: HairStyle
    expression: HumanProfile['expression']
    features?: Partial<HumanFaceFeatures>
  }
  colours: {
    skin: string
    hair: string
    attire: { jacket: string; shirt: string; trousers: string; accent: string }
  }
  attire: Attire
  signatures: Signature[]
}

const MORENA = 'morena-prudo'

/** Whether this body is the one the walk draws Morena's own marks on. */
export function isMorena(profile: HumanProfile): boolean {
  return profile.likeness === MORENA
}

/** Whether a likeness was declared for this id — ADR-005's only lookup. */
export function hasLikeness(identity: string | null | undefined): boolean {
  return identity != null && Boolean(declaredBlackWhaleProfile(identity, undefined, LIKENESSES))
}

/**
 * What a gabarit does to the shared rig — ADR-005 §4-P2.
 *
 * The walk had one body plan and a height multiplier, which is a way of saying
 * it had one body plan: Marayam came out as a short man and Woble as a very
 * short man. What actually separates the three is proportion. A newborn's head
 * is roughly a quarter of its length and an adult's a seventh, the limbs go the
 * other way, and the neck all but disappears — get those three right and the
 * silhouette reads correctly before any face is drawn, which is §2.2's whole
 * claim about what recognition is made of.
 *
 * `adult` is all ones on purpose. Everyone the role profiles ever produced is
 * an adult, so this table cannot move a body nobody declared.
 */
export interface FrameShape {
  /** Multiplier on the head, which is what carries the whole read. */
  head: number
  /** Where the head and the shoulders sit, as a share of the adult height. */
  neck: number
  /** Multiplier on arm and leg length. Shorter limbs, rounder body. */
  limb: number
  /** Multiplier on the trunk's width: babies are barrels, children are not. */
  width: number
}

const FRAME_SHAPES: Record<Frame, FrameShape> = {
  adult: { head: 1, neck: 1, limb: 1, width: 1 },
  child: { head: 1.18, neck: 0.94, limb: 0.86, width: 1.04 },
  infant: { head: 1.42, neck: 0.84, limb: 0.66, width: 1.16 },
}

export function frameShape(frame: Frame, likeness?: string | null): FrameShape {
  if (likeness === 'prince-marayam') return MARAYAM_FRAME
  if (likeness === 'prince-zhanglei') return ZHANG_LEI_FRAME
  return FRAME_SHAPES[frame]
}

export function humanProportions(profile: HumanProfile): HumanProportions {
  return { ...NEUTRAL_HUMAN_PROPORTIONS, ...profile.proportions }
}

/** Combine the age/body plan with opt-in catalogue proportions. */
export function profileFrameShape(profile: HumanProfile): FrameShape {
  const frame = frameShape(profile.frame, profile.likeness)
  const proportions = humanProportions(profile)
  return {
    ...frame,
    neck: frame.neck * proportions.torso,
    limb: frame.limb * proportions.limbs,
  }
}

function identityHash(value: string): number {
  let hash = 2166136261
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return hash >>> 0
}

export function humanProfile(seen: Apparition): HumanProfile {
  const identity = seen.human?.identity ?? seen.id
  // The declaration first. Nothing below it runs for somebody the archive has
  // drawn: no hash, no role palette, and no wardrobe override — a face the
  // catalogue states is a face nothing else may edit.
  const declared = declaredBlackWhaleProfile(identity, seen.human, LIKENESSES)
  if (declared) return declared
  return roleProfile(seen, identity)
}

function roleProfile(seen: Apparition, identity: string): HumanProfile {
  const role = seen.human?.role ?? (seen.kind === 'combatant' ? 'fighter' : 'witness')
  // The one role that is a person rather than a job: the Morena game reaches
  // her through it, so it resolves to her declaration like any other name.
  if (role === 'morena') return LIKENESSES.get(MORENA) ?? ROLE_PROFILES.witness
  const base = ROLE_PROFILES[role]
  // The mask is a fixed face for the same reason a declared one is: it is the
  // whole point of the person wearing it.
  if (role === 'silent-majority') return base
  return varyProfile(seen, base, identity)
}

function varyProfile(seen: Apparition, base: HumanProfile, identity: string): HumanProfile {
  const role = seen.human?.role
  const hash = identityHash(identity)
  const hairs: HairStyle[] =
    role === 'guard' || role === 'nen-guard'
      ? ['military', 'short', 'shaved']
      : ['short', 'swept', 'long', 'ponytail', 'spiked', 'shaved']
  const skins = [0x8f5d45, 0xb8795d, 0xc99473, 0xd8b49a, 0xe4c3a5]
  return {
    ...base,
    height: base.height * (0.96 + ((hash >>> 5) % 9) / 100),
    skin: skins[(hash >>> 9) % skins.length],
    hairStyle: role === 'victim' ? base.hairStyle : hairs[(hash >>> 13) % hairs.length],
    // What the catalogue's own role says they are wearing, where it says so.
    clothing: seen.human?.dress ?? base.clothing,
  }
}

/**
 * The panels a face was written against — ADR-005 §6.
 *
 * The provenance card already answers "why is this body here" with the chapter
 * the catalogue dates their position to. It has to answer "why does this body
 * look like this" the same way, or the likeness becomes the one claim in the
 * walk that cites nothing: everything else a visitor can aim at hands back a
 * page number, and a face drawn from a declaration nobody can check is exactly
 * the thing ADR-001 exists to make impossible.
 *
 * `null` for anyone undeclared, which is the honest answer — there is no
 * likeness to source.
 */
export function likenessSource(identity: string | null | undefined): {
  chapterIds: string[]
  status: 'confirmed' | 'partial'
} | null {
  if (!identity) return null
  const entry = (appearanceFile.declared as ReadonlyArray<{ id: string; verified?: unknown }>).find(
    (row) => row.id === identity,
  )
  const verified = entry?.verified as
    { chapterIds: string[]; status: 'confirmed' | 'partial' } | undefined
  return verified ? { chapterIds: verified.chapterIds, status: verified.status } : null
}
