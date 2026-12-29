import type { Profile } from './account'

type Reading = Pick<Profile, 'chapter' | 'favorites'>

function count(n: number, fr: boolean) {
  if (fr) return n + (n === 1 ? ' favori' : ' favoris')
  return n + (n === 1 ? ' favorite' : ' favorites')
}

function limitText(chapter: number | null, fr: boolean) {
  if (chapter === null) return fr ? 'aucune limite' : 'no limit'
  return (fr ? 'le chapitre ' : 'chapter ') + chapter
}

function limits(device: Reading, account: Reading, fr: boolean) {
  const local =
    device.chapter === null ? (fr ? 'Sans limite' : 'No limit') : 'Ch. ' + device.chapter
  const saved =
    account.chapter === null ? (fr ? 'sans limite' : 'no limit') : 'ch. ' + account.chapter
  return fr
    ? local + ' ici, ' + saved + ' sur le compte'
    : local + ' here, ' + saved + ' on your account'
}

function favoriteCounts(device: Reading, account: Reading, fr: boolean) {
  const local = count(device.favorites.length, fr)
  const saved = account.favorites.length
  if (device.favorites.length === saved) {
    return fr ? 'Listes de favoris différentes' : 'Different favorites lists'
  }
  return fr
    ? local + ' ici, ' + saved + ' sur le compte'
    : local + ' here, ' + saved + ' on your account'
}

function summary(reading: Reading, fr: boolean) {
  return (
    count(reading.favorites.length, fr) + (fr ? ' et ' : ' and ') + limitText(reading.chapter, fr)
  )
}

function favoritesOnly(device: Reading, account: Reading, fr: boolean) {
  const short = favoriteCounts(device, account, fr)
  const hint =
    device.favorites.length === account.favorites.length
      ? fr
        ? 'Les deux listes ont la même taille, mais leur contenu diffère.'
        : 'The lists are the same size but contain different favorites.'
      : short
  return {
    current: false,
    title: fr ? 'Tes favoris diffèrent' : 'Your favorites differ',
    hint,
    short,
  }
}

function bothChanged(device: Reading, account: Reading, fr: boolean) {
  const here = summary(device, fr)
  const saved = summary(account, fr)
  return {
    current: false,
    title: fr
      ? 'Tes favoris et ta limite de lecture diffèrent'
      : 'Your favorites and reading limit differ',
    hint: fr
      ? 'Sur cet appareil, ' + here + '. Sur ton compte, ' + saved + '.'
      : 'On this device, ' + here + '. On your account, ' + saved + '.',
    short: favoriteCounts(device, account, fr),
  }
}

export function compareBackup(device: Reading, account: Reading, fr: boolean) {
  const ids = new Set(device.favorites)
  const differentFavorites =
    ids.size !== account.favorites.length || account.favorites.some((id) => !ids.has(id))
  const differentLimit = device.chapter !== account.chapter
  if (differentFavorites) {
    return differentLimit ? bothChanged(device, account, fr) : favoritesOnly(device, account, fr)
  }
  if (differentLimit) {
    const hint = limits(device, account, fr)
    return {
      current: false,
      title: fr ? 'Ta limite de lecture diffère' : 'Your reading limit differs',
      hint,
      short: hint,
    }
  }
  const hint = fr ? 'Favoris et limite de lecture identiques' : 'Favorites and reading limit match'
  return { current: true, title: fr ? 'Sauvegarde à jour' : 'Backup up to date', hint, short: hint }
}
