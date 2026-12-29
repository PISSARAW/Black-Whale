import { expect, it } from 'vitest'
import { compareBackup } from './backup'

const account = { favorites: ['one', 'two'], chapter: 370 }

it('ignores the order of the favorites when displaying the backup status', () => {
  const local = { ...account, favorites: ['two', 'one'] }
  expect(compareBackup(local, account, true)).toMatchObject({
    current: true,
    missing: 0,
    effect: '',
  })
})

it('identifies different lists even when their lengths match', () => {
  const local = { ...account, favorites: ['one', 'other'] }
  const result = compareBackup(local, account, true)
  expect(result).toMatchObject({ current: false, sameSizeMismatch: true, missing: 1 })
  expect(result.effect).toBe('Les favoris du compte seront remplacés par ceux de cet appareil.')
})

it('distinguishes removing a limit from setting one', () => {
  const local = { ...account, chapter: null }
  expect(compareBackup(local, account, true).effect).toBe(
    'La limite du chapitre 370 sera supprimée.',
  )
  expect(compareBackup(account, local, false).effect).toBe(
    'Reading will be limited to chapter 370.',
  )
})

it('keeps both differences visible, in device then account order', () => {
  const local = { chapter: null, favorites: ['one', 'two', 'three'] }
  const status = compareBackup(local, account, true)
  expect(status.rows).toEqual([
    { label: 'Cet appareil', limit: 'Sans limite', total: 3, favorites: '3 favoris' },
    { label: 'Hunter ID', limit: 'Ch. 370', total: 2, favorites: '2 favoris' },
  ])
  expect(status.effect).toBe(
    'Ton compte passera de 2 à 3 favoris. La limite du chapitre 370 sera supprimée.',
  )
})

it('describes just the favorites when the chapter is unchanged', () => {
  const local = { ...account, favorites: ['one'] }
  expect(compareBackup(local, account, false).effect).toBe(
    'Your account will go from 2 to 1 favorite.',
  )
  expect(compareBackup(local, account, true).effect).toBe('Ton compte passera de 2 à 1 favori.')
})

it('keeps chapter zero distinct from no limit', () => {
  const local = { ...account, chapter: 0 }
  const status = compareBackup(local, account, true)
  expect(status.rows[0].limit).toBe('Ch. 0')
  expect(status.effect).toBe('La limite passera du chapitre 370 au chapitre 0.')
})

it('shows both consequences when the counts match but the saved items differ', () => {
  const local = { chapter: null, favorites: ['one', 'new'] }
  const result = compareBackup(local, account, false)
  expect(result.sameSizeMismatch).toBe(true)
  expect(result.effect).toBe(
    'The favorites on this device will replace those on your account. The limit at chapter 370 will be removed.',
  )
})

it('separates the three groups in reading order and counts the union once', () => {
  const local = { chapter: null, favorites: ['three', 'one', 'four'] }
  const status = compareBackup(local, account, true)
  expect(status.lists).toEqual({
    common: ['one'],
    deviceOnly: ['three', 'four'],
    accountOnly: ['two'],
    total: 4,
  })
  expect(status.titleLimit).toBe(370)
  expect(compareBackup(account, local, true).titleLimit).toBe(370)
  expect(compareBackup({ ...local, chapter: 0 }, account, true).titleLimit).toBe(0)
  expect(compareBackup(account, { ...local, chapter: 365 }, false).titleLimit).toBe(365)
})
