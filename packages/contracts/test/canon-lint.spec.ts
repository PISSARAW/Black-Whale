import { describe, expect, it } from 'vitest'
import { canonLint, findDataRoot, formatFindings } from '../src/lint'
import { INVARIANTS } from '../src/invariants'
import { appearanceSchema } from '../src/appearance'
import { characterSchema } from '../src/schemas'
import type { Catalogue } from '../src/types'

/**
 * A lint that never fails proves nothing, so each rule is shown refusing
 * something as well as accepting the archive as it stands.
 */
const { catalogue, findings } = canonLint(findDataRoot(import.meta.dirname))

function run(name: string, mutate: (catalogue: Catalogue) => void) {
  const invariant = INVARIANTS.find((entry) => entry.name === name)
  if (!invariant) throw new Error(`No invariant named ${name}`)
  const copy = structuredClone(catalogue!) as Catalogue
  mutate(copy)
  return invariant.run(copy)
}

describe('the archive as it stands', () => {
  it('parses', () => {
    expect(catalogue).not.toBe(null)
  })

  it('has nothing to report', () => {
    expect(formatFindings(findings)).toContain('consistent')
    expect(findings).toEqual([])
  })
})

describe('unique-ids', () => {
  it('refuses two characters with the same id', () => {
    const found = run('unique-ids', (copy) => {
      copy.characters.push({ ...copy.characters[0]! })
    })
    expect(found).toHaveLength(1)
    expect(found[0]!.message).toBe('duplicate id')
  })
})

describe('references-resolve', () => {
  it('refuses an ability whose owner is not a character', () => {
    const found = run('references-resolve', (copy) => {
      copy.abilities[0]!.ownerId = 'nobody-at-all'
    })
    expect(found).toEqual([
      expect.objectContaining({
        rule: 'ability-owner',
        message: 'unknown reference nobody-at-all',
      }),
    ])
  })

  it('refuses a character in a faction that does not exist', () => {
    const found = run('references-resolve', (copy) => {
      copy.characters[0]!.factionId = 'the-ninth-prince'
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'character-faction' })])
  })

  it('refuses an aura object sighting in an unknown location', () => {
    const found = run('references-resolve', (copy) => {
      const object = copy.objects.find((entry) => entry.aura)!
      object.sightings[0]!.locationSlug = 'tier-9-nowhere'
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'object-location' })])
  })
})

describe('chapter-references-are-well-formed', () => {
  it('accepts the explicit ch-unknown', () => {
    const found = run('chapter-references-are-well-formed', (copy) => {
      copy.characters[0]!.firstAppearanceChapterId = 'ch-unknown'
    })
    expect(found).toEqual([])
  })

  it('refuses a reference that is not ch-<number>', () => {
    const found = run('chapter-references-are-well-formed', (copy) => {
      copy.characters[0]!.firstAppearanceChapterId = 'chapitre-quarante'
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'chapter-reference' })])
  })

  it('refuses a chapter past the end of the arc', () => {
    const found = run('chapter-references-are-well-formed', (copy) => {
      copy.characters[0]!.firstAppearanceChapterId = 'ch-9999'
    })
    expect(found[0]!.message).toContain('past the last catalogued chapter')
  })

  it('refuses an unknown dated Nen conduct chapter', () => {
    const found = run('chapter-references-are-well-formed', (copy) => {
      const character = copy.characters.find((entry) => entry.nen?.tourConduct?.length)!
      character.nen!.tourConduct![0]!.fromChapterId = 'ch-9999'
    })
    expect(found).toEqual([
      expect.objectContaining({ where: expect.stringContaining('.nen.tourConduct') }),
    ])
  })

  it('refuses an aura object sourced from an unknown chapter', () => {
    const found = run('chapter-references-are-well-formed', (copy) => {
      const object = copy.objects.find((entry) => entry.aura)!
      object.aura!.sourceChapterId = 'ch-9999'
    })
    expect(found).toEqual([
      expect.objectContaining({ where: expect.stringContaining('.aura.sourceChapterId') }),
    ])
  })
})

describe('nen-conduct-is-coherent', () => {
  it('refuses snapshots written out of chronological order', () => {
    const found = run('nen-conduct-is-coherent', (copy) => {
      const character = copy.characters.find((entry) => entry.nen?.tourConduct?.length)!
      const first = character.nen!.tourConduct![0]!
      character.nen!.tourConduct!.push({ ...first, fromChapterId: 'ch-397' })
    })
    expect(found).toEqual([
      expect.objectContaining({ rule: 'nen-conduct', message: 'snapshot 1 is out of order' }),
    ])
  })

  it('refuses an En radius when En is absent from the declared techniques', () => {
    const found = run('nen-conduct-is-coherent', (copy) => {
      const character = copy.characters.find((entry) =>
        entry.nen?.tourConduct?.some((snapshot) => snapshot.enRadius !== null),
      )!
      character.nen!.techniques = character.nen!.techniques?.filter((name) => name !== 'En')
    })
    expect(found).toEqual([
      expect.objectContaining({
        rule: 'nen-conduct',
        message: 'declares a tour En radius without En in nen.techniques',
      }),
    ])
  })

  it('refuses a non-positive En radius at the schema boundary', () => {
    const character = structuredClone(
      catalogue!.characters.find((entry) =>
        entry.nen?.tourConduct?.some((snapshot) => snapshot.enRadius !== null),
      )!,
    )
    character.nen!.tourConduct![0]!.enRadius = 0
    const parsed = characterSchema.safeParse(character)
    expect(parsed.success).toBe(false)
    if (!parsed.success)
      expect(parsed.error.issues).toEqual([
        expect.objectContaining({ path: ['nen', 'tourConduct', 0, 'enRadius'] }),
      ])
  })
})

describe('events-are-ordered', () => {
  it('refuses two events in the same place in the story', () => {
    const found = run('events-are-ordered', (copy) => {
      copy.events.push({ ...copy.events[0]!, title: 'A second telling' })
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'event-order' })])
  })

  it('refuses an event outside the arc', () => {
    const found = run('events-are-ordered', (copy) => {
      copy.events[0]!.chapter = 12
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'event-chapter' })])
  })
})

describe('ranked-claims-cite-a-source', () => {
  it('refuses a panel-ranked space with no source', () => {
    const found = run('ranked-claims-cite-a-source', (copy) => {
      const space = copy.blueprint.spaces.find((entry) => entry.provenance === 'panel')!
      space.source = '   '
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'provenance-source' })])
  })

  it('lets an inferred space stand without one', () => {
    const found = run('ranked-claims-cite-a-source', (copy) => {
      const space = copy.blueprint.spaces[0]!
      space.provenance = 'inferred'
      space.source = ''
    })
    expect(
      found.filter((entry) => entry.where.includes(catalogue!.blueprint.spaces[0]!.id)),
    ).toEqual([])
  })
})

describe('structures-fit-their-space', () => {
  it('refuses a structure that reaches through the ceiling', () => {
    const found = run('structures-fit-their-space', (copy) => {
      copy.blueprint.structures[0]!.height = 500
    })
    expect(found[0]!.message).toContain('through a')
  })

  it('refuses a structure sunk below its own floor', () => {
    const found = run('structures-fit-their-space', (copy) => {
      copy.blueprint.structures[0]!.base = -3
    })
    expect(found).toEqual([expect.objectContaining({ message: 'stands below its own floor' })])
  })
})

describe('links-join-real-spaces', () => {
  it('refuses a door to nowhere', () => {
    const found = run('links-join-real-spaces', (copy) => {
      copy.blueprint.links[0]!.to = 'tier-9-nowhere'
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'link-endpoint' })])
  })
})

describe('positions-name-a-room', () => {
  it('refuses a passenger standing on a bare deck', () => {
    const found = run('positions-name-a-room', (copy) => {
      copy.characters[0]!.shipLocation = { tier: 3, room: null, status: 'actif', role: 'passager' }
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'bare-tier' })])
  })

  it('refuses a royal-sector room filed on the wrong deck', () => {
    const found = run('positions-name-a-room', (copy) => {
      copy.characters[0]!.shipLocation = { tier: 4, room: '1011', status: 'actif', role: 'garde' }
    })
    expect(found[0]!.message).toContain('room 1011 is on tier 1')
  })

  it('refuses a trajectory leg that stops on a deck', () => {
    const found = run('positions-name-a-room', (copy) => {
      const character = copy.characters.find((entry) => entry.mapTrajectory?.length)!
      character.mapTrajectory![0]!.location = 'tier-3'
    })
    expect(found).toEqual([
      expect.objectContaining({ message: 'leg 0 stops on a deck, not in a room' }),
    ])
  })

  it('refuses a route written out of order', () => {
    const found = run('positions-name-a-room', (copy) => {
      const character = copy.characters.find((entry) => (entry.mapTrajectory?.length ?? 0) > 1)!
      character.mapTrajectory![1]!.fromChapterId = 'ch-341'
    })
    expect(found[0]!.message).toContain('starts before leg 0')
  })

  // Momoze dies in her room at 368 and is carried to the burial chamber at 371.
  // Nothing may draw her in either place in between, so the gap has to survive.
  it('lets a leg end before the next one begins', () => {
    const found = run('positions-name-a-room', (copy) => {
      const character = copy.characters.find((entry) => (entry.mapTrajectory?.length ?? 0) > 1)!
      character.mapTrajectory![0]!.untilChapterId = character.mapTrajectory![0]!.fromChapterId
    })
    expect(found).toEqual([])
  })

  it('refuses a leg still open once the next one has begun', () => {
    const found = run('positions-name-a-room', (copy) => {
      const character = copy.characters.find((entry) => (entry.mapTrajectory?.length ?? 0) > 1)!
      character.mapTrajectory![0]!.untilChapterId = 'ch-416'
      character.mapTrajectory![1]!.fromChapterId = 'ch-400'
    })
    expect(found.map((entry) => entry.message)).toContain('leg 0 ends after leg 1 has begun')
  })
})

describe('spoiler-coverage', () => {
  it('refuses an undated character that is not a databook entry', () => {
    const found = run('spoiler-coverage', (copy) => {
      const character = copy.characters.find((entry) => entry.firstAppearanceChapterId)!
      character.firstAppearanceChapterId = null
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'spoiler-coverage' })])
  })
})

describe('trajectories-reach-the-ship', () => {
  it('refuses a leg the blueprint has no room under', () => {
    const found = run('trajectories-reach-the-ship', (copy) => {
      const placed = copy.characters.find((entry) => (entry.mapTrajectory ?? []).length > 0)!
      placed.mapTrajectory![0]!.location = 'tier-3-cineplex-projection-booth'
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'trajectory-reaches-the-ship' })])
  })

  it('accepts a sector whose rooms are on the blueprint', () => {
    const found = run('trajectories-reach-the-ship', (copy) => {
      const placed = copy.characters.find((entry) => (entry.mapTrajectory ?? []).length > 0)!
      placed.mapTrajectory![0]!.location = 'tier-3-political-ward'
    })
    expect(found).toEqual([])
  })

  // Aboard, room unknown: the announcers are recorded on the ship itself, and
  // the walk answers that by drawing nobody rather than by inventing a post.
  it('accepts the ship itself', () => {
    const found = run('trajectories-reach-the-ship', (copy) => {
      const placed = copy.characters.find((entry) => (entry.mapTrajectory ?? []).length > 0)!
      placed.mapTrajectory![0]!.location = 'black-whale-1'
    })
    expect(found).toEqual([])
  })
})

describe('placed-bodies-declare-a-role', () => {
  it('refuses a placed body with no role to dress it in', () => {
    const found = run('placed-bodies-declare-a-role', (copy) => {
      const placed = copy.characters.find((entry) => (entry.mapTrajectory ?? []).length > 0)!
      placed.shipLocation!.role = '  '
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'wardrobe-input' })])
  })
})

describe('nen-claims-say-what', () => {
  it('refuses an aura claimed with neither a category nor a confirmation', () => {
    const found = run('nen-claims-say-what', (copy) => {
      const user = copy.characters.find((entry) => entry.nen?.type)!
      user.nen = { overview: 'something about aura' }
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'nen-claim' })])
  })

  it('accepts a confirmed user whose category canon never names', () => {
    expect(catalogue!.characters.find((entry) => entry.id === 'babimyna')?.nen).toMatchObject({
      confirmed: true,
    })
    expect(run('nen-claims-say-what', () => {})).toEqual([])
  })
})

describe('guardian-beasts-are-sourced', () => {
  it('refuses a beast sourced past the end of the arc', () => {
    const found = run('guardian-beasts-are-sourced', (copy) => {
      const owner = copy.characters.find((entry) => entry.guardianBeast)!
      owner.guardianBeast!.sourceChapterId = 'ch-999'
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'guardian-beast' })])
  })

  it('refuses a beast whose owner is nowhere and stands with nobody', () => {
    const found = run('guardian-beasts-are-sourced', (copy) => {
      const woble = copy.characters.find((entry) => entry.id === 'prince-woble')!
      woble.guardianBeast = { silhouette: 'medusa', sourceChapterId: 'ch-362' }
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'guardian-beast' })])
  })

  it('does not assign a visible anatomy to Woble before it has been revealed', () => {
    const woble = catalogue!.characters.find((entry) => entry.id === 'prince-woble')
    expect(woble?.mapTrajectory ?? []).toHaveLength(0)
    expect(woble?.guardianBeast).toBeUndefined()
    expect(run('guardian-beasts-are-sourced', () => {})).toEqual([])
  })
})

describe('what the schemas are allowed to drop', () => {
  // A closed schema is a silent data loss: zod strips whatever it does not
  // name. `occurredAt` was written closed once, and the voyage clock lost the
  // upper bound of every ranged hour — "12:15-12:30" came out as "12:15".
  it('keeps the fields the voyage clock reads', () => {
    const ranged = catalogue!.events.find((event) => event.occurredAt?.hours !== undefined)
    expect(ranged?.occurredAt).toBeDefined()
    const woody = catalogue!.events.find((event) => event.id === 'ch-359-woody-is-found-dead')
    expect(woody?.occurredAt).toMatchObject({ hours: 0.25, hoursUntil: 0.5 })
  })
})

describe('likeness-names-somebody-real', () => {
  it('refuses a likeness for somebody the catalogue has never heard of', () => {
    const found = run('likeness-names-somebody-real', (copy) => {
      copy.appearance.deferred.push({ id: 'a-guard-nobody-drew', reason: 'invented' })
    })
    expect(found).toEqual([expect.objectContaining({ rule: 'likeness-names-somebody-real' })])
  })

  // Across the two lists rather than within one: a face declared *and*
  // deferred is the contradiction that reads as a deferral in the ledger and
  // draws anyway in the walk, which is the worst of the two failures.
  it('refuses the same person declared and deferred at once', () => {
    const found = run('likeness-names-somebody-real', (copy) => {
      copy.appearance.deferred.push({ id: 'kurapika', reason: 'no usable panel' })
    })
    expect(found).toEqual([
      expect.objectContaining({ where: 'appearance#kurapika', message: 'declared more than once' }),
    ])
  })
})

describe('likeness-covers-the-roster', () => {
  it('refuses an annexe A id that is neither declared nor deferred', () => {
    const found = run('likeness-covers-the-roster', (copy) => {
      copy.appearance.declared = copy.appearance.declared.filter((entry) => entry.id !== 'kurapika')
    })
    expect(found).toEqual([expect.objectContaining({ where: 'appearance#kurapika' })])
  })

  it('accepts a deferral in place of a likeness', () => {
    const found = run('likeness-covers-the-roster', (copy) => {
      copy.appearance.declared = copy.appearance.declared.filter((entry) => entry.id !== 'kurapika')
      copy.appearance.deferred.push({ id: 'kurapika', reason: 'no usable panel' })
    })
    expect(found).toEqual([])
  })
})

describe('what a likeness may and may not say', () => {
  it('accepts bounded silhouette proportions and rejects invented posture names', () => {
    const entry = catalogue!.appearance.declared.find((row) => row.id === 'kurapika')!
    const valid = appearanceSchema.safeParse({
      ...entry,
      body: {
        ...entry.body,
        proportions: { torso: 1.04, limbs: 0.98, hips: 1.06, posture: 'upright' },
      },
    })
    const invalid = appearanceSchema.safeParse({
      ...entry,
      body: { ...entry.body, proportions: { torso: 1.5, posture: 'heroic' } },
    })
    expect(valid.success).toBe(true)
    expect(invalid.success).toBe(false)
  })

  it('accepts bounded face features and rejects unsupported eye geometry', () => {
    const entry = catalogue!.appearance.declared.find((row) => row.id === 'kurapika')!
    const valid = appearanceSchema.safeParse({
      ...entry,
      head: {
        ...entry.head,
        features: { eyes: 'narrow', cheek: 0.18, jaw: 0.12, nose: 1.4, headY: 1.7 },
      },
    })
    const invalid = appearanceSchema.safeParse({
      ...entry,
      head: { ...entry.head, features: { eyes: 'laser', cheek: 0.4, headY: 2.1 } },
    })
    expect(valid.success).toBe(true)
    expect(invalid.success).toBe(false)
  })

  // The vocabularies are closed, and the closure is the whole mechanism: a
  // hairstyle outside the list has to be an amendment to annexe B rather than
  // a string somebody typed, or the archive quietly grows a second way of
  // describing hair and nothing can be compared to anything.
  it('refuses a hairstyle nobody can draw', () => {
    const entry = catalogue!.appearance.declared.find((row) => row.id === 'kurapika')!
    const parsed = appearanceSchema.safeParse({
      ...entry,
      head: { ...entry.head, hairStyle: 'undercut' },
    })
    expect(parsed.success).toBe(false)
  })

  it('refuses a signature that is not in annexe B', () => {
    const entry = catalogue!.appearance.declared.find((row) => row.id === 'kurapika')!
    const parsed = appearanceSchema.safeParse({ ...entry, signatures: ['monocle'] })
    expect(parsed.success).toBe(false)
  })

  // A basis with no source is a claim, which is exactly what the date
  // convention this mirrors refuses to let `occurredAt` be.
  it('refuses a colour block that cites nothing', () => {
    const entry = catalogue!.appearance.declared.find((row) => row.id === 'kurapika')!
    const { source: _dropped, ...rest } = entry.colours
    const parsed = appearanceSchema.safeParse({ ...entry, colours: rest })
    expect(parsed.success).toBe(false)
  })

  it('holds every attested palette to a named source', () => {
    const attested = catalogue!.appearance.declared.filter(
      (row) => row.colours.basis === 'attested',
    )
    expect(attested.length).toBeGreaterThan(0)
    for (const row of attested) expect(row.colours.source.length).toBeGreaterThan(10)
  })
})
