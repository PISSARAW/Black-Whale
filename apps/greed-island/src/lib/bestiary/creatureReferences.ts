import type { CreatureAction, CreatureCue, Reference } from './creatureProfiles'

const hunterpedia = 'https://hunterxhunter.fandom.com/wiki/'
export const ref = (label: string, page: string): Reference => ({
  label,
  url: hunterpedia + page,
})
export const officialEpisode = (episode: number): Reference => ({
  label: `Épisode ${episode} de 2011 · Nippon TV`,
  url: `https://www.ntv.co.jp/hunterhunter/story/${String(episode).padStart(3, '0')}.html`,
})
export const routeToMasadora = [
  ref('Chapitres 135–136 · Canyon', 'Greed_Island_Badlands'),
  ref('OAV 77', 'Episode_77_(1999)'),
  officialEpisode(62),
]
export const chapter = (number: number) => ref(`Chapitre ${number}`, `Chapter_${number}`)
export const cards = [
  {
    label: 'Cartes de Greed Island · Nippon TV',
    url: 'https://www.ntv.co.jp/hunterhunter/dictionary/gi.html',
  },
  ref('Catalogue des cartes', 'Greed_Island_Card_Lists'),
]
export const dodgeball = [chapter(161), ref('OAV 85', 'Episode_85_(1999)'), officialEpisode(69)]
type CueDetails = Pick<CreatureCue, 'label' | 'result' | 'motion' | 'voice'>

export function cue({ label, result, motion, voice }: CueDetails): CreatureCue {
  return voice ? { label, result, motion, voice } : { label, result, motion }
}

export function actionCue(action: CreatureAction, details: CueDetails): CreatureCue {
  return { ...cue(details), action }
}
