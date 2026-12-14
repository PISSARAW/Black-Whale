import { describe, expect, it } from 'vitest'
import { huntContractById } from './registry'
import type { HuntContractV3 } from './types'
import { decodeContract, editContract, encodeContract } from './share'

describe('contract editor and sharing', () => {
  it('round-trips a valid edited contract', () => {
    const edited = editContract(huntContractById('royal-apartments')!, {
      id: 'my-pursuit',
      title: { en: 'My pursuit', fr: 'Ma traque' },
      description: { en: 'A shared challenge.', fr: 'Un défi partagé.' },
      durationSeconds: 720,
    })
    expect(decodeContract(encodeContract(edited))).toEqual(edited)
  })

  it('rejects malformed shared contracts', () => {
    expect(decodeContract('not-a-contract')).toBeNull()
  })
})

it('rejects unsupported objective types, rooms and missing durations in shared links', () => {
  const template = huntContractById('royal-apartments')!
  const invalid = [
    { ...template, objectives: [{ kind: 'unknown' }] },
    { ...template, objectives: [{ kind: 'reach', terrain: 'woble', spaceId: 'missing' }] },
    { ...template, durationSeconds: undefined },
  ]
  for (const value of invalid) {
    const serialized = encodeContract(value as unknown as HuntContractV3)
    expect(decodeContract(serialized)).toBeNull()
  }
})
