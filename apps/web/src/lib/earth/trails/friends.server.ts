import { medical } from './passengers/zodiacs.server'
import { archive } from './audit/archive.server'
import { scene } from './audit/scene.server'
import { fieldwork, withdrawal, infiltration, assault } from './audit/ants.server'
import { account } from './clues/reviewed.server'
import { stories } from '../history/stories'
import type { Guide } from '../journey/guide.server'
import { tower, event, point as p, trip } from './define.server'
import type { Entry } from './types'
const boarding = event(p(115, 359), 'ch-359-ship-departs')
const extra: Record<string, Entry[]> = {
  Gon: [
    ...fieldwork(),
    ...withdrawal(),
    ...infiltration('gon'),
    ...assault(),
    { ...p(105, 339), sourceChapter: 333 },
    scene(104, 335, {
      en: 'Gon meets Ging at the election hall.',
      fr: 'Gon rencontre Ging dans la salle de l’élection.',
    }),
    { ...p(108, 339), sourceChapter: 338 },
    scene(14, 345, {
      en: 'Gon returns to Whale Island. Ging is only heard on the phone.',
      fr: 'Gon retourne sur l’île de la Baleine. Ging est au téléphone.',
    }),
    scene(16, 345, {
      en: 'Gon has dinner with Mito and his great-grandmother.',
      fr: 'Gon dîne avec Mito et son arrière-grand-mère.',
    }),
  ],
  Killua: [
    ...fieldwork(),
    ...withdrawal(),
    ...infiltration('killua'),
    ...assault(),
    { ...p(97, 318), sourceChapter: 307 },
    scene(36, 322, {
      en: 'Killua returns to the family estate.',
      fr: 'Kirua revient au domaine familial.',
    }),
    { ...p(43, 324), sourceChapter: 322 },
    scene(106, 328, {
      en: 'Killua reaches Parasta with Alluka.',
      fr: 'Kirua rejoint Parasta avec Alluka.',
    }),
    scene(107, 328, {
      en: 'They board an airship at the airport.',
      fr: 'Ils embarquent dans un dirigeable à l’aéroport.',
    }),
    { ...p(105, 339), sourceChapter: 333 },
    {
      ...scene(108, 338, {
        en: 'Killua says goodbye near the tree. He does not climb it with Gon.',
        fr: 'Kirua prend congé au pied de l’arbre. Gon poursuit seul son ascension.',
      }),
      kind: 'context',
    },
  ],
  Kurapika: [
    archive(104, 'ch-343-leorio-and-kurapika-are-recruited-as-zodiacs', {
      en: 'Recruitment establishes membership, not physical attendance.',
      fr: 'Le recrutement établit une affiliation. La présence au siège reste incertaine.',
      kind: 'context',
    }),
    boarding,
    archive(116, 'ch-360-kurapika-interrogates-the-detail', {
      en: 'Kurapika questions the guards in suite 1014.',
      fr: 'Kurapika interroge les gardes dans la suite 1014.',
    }),
    event(p(116, 366), 'ch-366-the-fourteen-suites-one-by-one'),
    archive(116, 'ch-366-kurapika-brings-the-woble-camp-home', {
      en: 'Kurapika returns with Oito after visiting Zhang Lei.',
      fr: 'Kurapika revient avec Oito après leur visite à Zhang Lei.',
    }),
    archive(116, 'ch-369-kurapika-lays-down-the-rules-of-the-nen-class', {
      en: 'Kurapika begins teaching Nen in suite 1014.',
      fr: 'Kurapika commence son cours de Nen dans la suite 1014.',
    }),
    archive(116, 'ch-412-kurapika-postpones-the-second-nen-class', {
      en: 'Kurapika postpones the lesson.',
      fr: 'Kurapika reporte le cours.',
    }),
    archive(116, 'ch-415-kurapika-and-oito-prepare-a-message-for-the-mainland', {
      en: 'The postcards are prepared on board before martial law. There is no return to the mainland.',
      fr: 'Les cartes sont préparées à bord avant la loi martiale. Aucun retour à terre n’est établi.',
      kind: 'memory',
    }),
  ],
  Leorio: [{ ...p(104, 339), sourceChapter: 325 }, p(105, 339), boarding, medical],
}
function stages(name: string, stops: { id: string; ch: number }[]): Entry[] {
  return stops.flatMap((s) => {
    const site = Number(s.id.slice(3))
    const entry = p(site, s.ch)
    if (name === 'Gon' && (site === 44 || site === 45)) return [tower(entry, 'with-killua')]
    if (name !== 'Killua' || (site !== 44 && site !== 45)) return [entry]
    const current = tower(entry, 'with-gon')
    if (site !== 44) return [current]
    return [
      current,
      tower(
        account(
          {
            id: 'killua-training',
            chapter: 44,
            speaker: 'Killua',
            text: 'I was at Heavens Arena from ages 6 to 8.',
          },
          {
            actor: 'killua',
            site: 44,
            note: [
              'Killua recalls entering at six and reaching floor 200 at eight.',
              'Kirua raconte être arrivé à six ans et avoir atteint le 200e étage à huit ans.',
            ],
          },
        ),
        'childhood',
      ),
    ]
  })
}
export function friends(places: Guide) {
  const fr = stories(places, true)
  return stories(places, false).map(({ name, stops }, i) =>
    trip(name.toLowerCase(), [name, fr[i]!.name], [...stages(name, stops), ...extra[name]!]),
  )
}
