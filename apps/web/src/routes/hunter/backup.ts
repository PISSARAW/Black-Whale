import type { Profile } from './account'

type Reading = Pick<Profile, 'chapter' | 'favorites'>

function count(n: number, fr: boolean) {
  if (fr) return n + (n < 2 ? ' favori' : ' favoris')
  return n + (n === 1 ? ' favorite' : ' favorites')
}

function row(label: string, reading: Reading, fr: boolean) {
  const full = fr ? 'Sans limite' : 'No limit'
  return {
    label,
    limit: reading.chapter === null ? full : 'Ch. ' + reading.chapter,
    total: reading.favorites.length,
    favorites: count(reading.favorites.length, fr),
  }
}

function title(favorites: boolean, limit: boolean, fr: boolean) {
  if (favorites && limit)
    return fr ? 'Limite et favoris différents' : 'Different reading limit and favorites'
  if (favorites) return fr ? 'Favoris différents' : 'Different favorites'
  if (limit) return fr ? 'Limite de lecture différente' : 'Different reading limit'
  return fr ? 'Sauvegarde à jour' : 'Backup up to date'
}

function limitEffect(before: number | null, after: number | null, fr: boolean) {
  if (before === after) return ''
  if (after === null) {
    return fr
      ? `La limite du chapitre ${before} sera supprimée.`
      : `The limit at chapter ${before} will be removed.`
  }
  if (before === null) {
    return fr
      ? `La lecture sera limitée au chapitre ${after}.`
      : `Reading will be limited to chapter ${after}.`
  }
  return fr
    ? `La limite passera du chapitre ${before} au chapitre ${after}.`
    : `The reading limit will change from chapter ${before} to chapter ${after}.`
}

function favoritesEffect(before: number, after: number, fr: boolean) {
  if (before === after) {
    return fr
      ? 'Les favoris du compte seront remplacés par ceux de cet appareil.'
      : 'The favorites on this device will replace those on your account.'
  }
  return fr
    ? `Ton compte passera de ${before} à ${count(after, fr)}.`
    : `Your account will go from ${before} to ${count(after, fr)}.`
}

function compareFavorites(local: string[], saved: string[]) {
  const device = new Set(local)
  const account = new Set(saved)
  const common = local.filter((id) => account.has(id))
  const deviceOnly = local.filter((id) => !account.has(id))
  const accountOnly = saved.filter((id) => !device.has(id))
  return { common, deviceOnly, accountOnly, total: device.size + accountOnly.length }
}

export type BackupStatus = ReturnType<typeof compareBackup>

export function compareBackup(device: Reading, account: Reading, fr: boolean) {
  const lists = compareFavorites(device.favorites, account.favorites)
  const missing = lists.accountOnly.length
  const sameCount = device.favorites.length === account.favorites.length
  const favorites = !sameCount || missing > 0
  const limit = device.chapter !== account.chapter
  const rows = [row(fr ? 'Cet appareil' : 'This device', device, fr), row('Hunter ID', account, fr)]
  const effects = [
    favorites ? favoritesEffect(rows[1].total, rows[0].total, fr) : '',
    limitEffect(account.chapter, device.chapter, fr),
  ]
  return {
    current: !favorites && !limit,
    lists,
    differentFavorites: favorites,
    differentLimit: limit,
    titleLimit: Math.min(device.chapter ?? Infinity, account.chapter ?? Infinity),
    missing,
    sameSizeMismatch: sameCount && favorites,
    title: title(favorites, limit, fr),
    rows,
    effect: effects.filter(Boolean).join(' '),
  }
}
