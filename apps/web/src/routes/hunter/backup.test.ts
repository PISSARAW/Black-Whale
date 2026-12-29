import { expect, it } from 'vitest'
import { compareBackup } from './backup'

const account = { favorites: ['one', 'two'], chapter: 370 }

it('ignores the order of the favorites when displaying the backup status', () => {
  const local = { ...account, favorites: ['two', 'one'] }
  expect(compareBackup(local, account, true).current).toBe(true)
})

it('identifies different lists even when their lengths match', () => {
  const local = { ...account, favorites: ['one', 'other'] }
  const result = compareBackup(local, account, true)
  expect(result.current).toBe(false)
  expect(result.short).toBe('Listes de favoris différentes')
})

it('distinguishes no reading limit from a chapter and reports the two sides in order', () => {
  const local = { ...account, chapter: null }
  expect(compareBackup(local, account, true).short).toBe('Sans limite ici, ch. 370 sur le compte')
  expect(compareBackup(account, local, false).short).toBe('Ch. 370 here, no limit on your account')
})

it('summarizes the local and saved values when both have changed', () => {
  const local = { chapter: null, favorites: ['one', 'two', 'three'] }
  const status = compareBackup(local, account, true)
  expect(status.short).toBe('3 favoris ici, 2 sur le compte')
  expect(status.hint).toBe(
    'Sur cet appareil, 3 favoris et aucune limite. Sur ton compte, 2 favoris et le chapitre 370.',
  )
})

it('reports just the counts when only the favorites changed', () => {
  const local = { ...account, favorites: ['one'] }
  const status = compareBackup(local, account, false)
  expect(status.hint).toBe('1 favorite here, 2 on your account')
  expect(compareBackup(local, account, true).short).toBe('1 favori ici, 2 sur le compte')
  expect(status.hint).toBe(status.short)
})
