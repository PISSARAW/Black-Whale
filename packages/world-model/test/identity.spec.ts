import { describe, expect, it } from 'vitest'
import { resolveBodyIdentities, type IdentitySnapshot } from '../src/identity.js'

const world: IdentitySnapshot = {
  characters: [
    { id: 'a', slug: 'alice' },
    { id: 'b', slug: 'bob' },
  ],
  bodies: [
    { id: 'body-a', bodyType: 'ORIGINAL', originalCharacterId: 'a' },
    { id: 'body-b', bodyType: 'ORIGINAL', originalCharacterId: 'b' },
  ],
  appearances: [],
  consciousnesses: [{ id: 'mind-a', consciousnessType: 'ORIGINAL', originCharacterId: 'a' }],
  occupancies: [],
}
const face = {
  id: 'face',
  entityId: 'body-a',
  entityType: 'BODY',
  appearanceCharacterId: 'a',
  cause: 'NATURAL',
} as const
const occupant = {
  id: 'seat',
  bodyId: 'body-a',
  consciousnessId: 'mind-a',
  occupancyType: 'ORIGINAL',
  certainty: 'CONFIRMED',
} as const

describe('resolving character sightings to original bodies', () => {
  it('accepts a natural face and the original occupant', () => {
    const result = resolveBodyIdentities({ ...world, appearances: [face], occupancies: [occupant] })
    expect(result[0]).toMatchObject({
      slug: 'alice',
      reasons: [],
      appearanceIds: ['face'],
      consciousnessIds: ['mind-a'],
    })
    expect(result[1]?.slug).toBe('bob')
  })

  it('withholds both a borrowed face and the person it imitates', () => {
    const appearances = [{ ...face, entityId: 'body-b', cause: 'DISGUISE' as const }]
    expect(resolveBodyIdentities({ ...world, appearances })).toMatchObject([
      { slug: null, reasons: ['IMPERSONATED'], appearanceIds: ['face'] },
      { slug: null, reasons: ['MASKED'], appearanceIds: ['face'] },
    ])
  })

  it('handles a Nen imitator without assigning it a human body', () => {
    const appearances = [{ ...face, entityType: 'NEN_ENTITY' as const, entityId: 'body-b' }]
    expect(resolveBodyIdentities({ ...world, appearances })).toMatchObject([
      { slug: null, reasons: ['IMPERSONATED'] },
      { slug: 'bob' },
    ])
  })

  it('excludes the original as well as a visible clone', () => {
    const bodies = [
      ...world.bodies,
      { id: 'copy', bodyType: 'CLONE' as const, originalCharacterId: 'a' },
    ]
    expect(resolveBodyIdentities({ ...world, bodies })).toMatchObject([
      { slug: null, reasons: ['MULTIPLE_BODIES'] },
      { slug: 'bob' },
      { slug: null, reasons: ['NON_ORIGINAL', 'MULTIPLE_BODIES'] },
    ])
  })

  it('does not equate the host, transferred consciousness and original body', () => {
    const occupancies = [{ ...occupant, bodyId: 'body-b', occupancyType: 'TRANSFERRED' as const }]
    expect(resolveBodyIdentities({ ...world, occupancies })).toMatchObject([
      { slug: null, reasons: ['DISPLACED_CONSCIOUSNESS'], occupancyIds: ['seat'] },
      { slug: null, reasons: ['UNCERTAIN_OCCUPANCY'], consciousnessIds: ['mind-a'] },
    ])
  })

  it('does not recover a masked owner or reveal an unlisted mind', () => {
    const [result] = resolveBodyIdentities({
      ...world,
      characters: [],
      consciousnesses: [],
      occupancies: [occupant],
    })
    expect(result).toMatchObject({
      slug: null,
      consciousnessIds: [],
      reasons: ['UNKNOWN_OWNER', 'UNCERTAIN_OCCUPANCY'],
    })
  })
})
