import { scene } from '../audit/scene.server'
import { archive } from '../audit/archive.server'
import { trip } from '../define.server'
const protection = scene(47, 79, {
  en: 'The Nostrade team protects Neon in Yorknew. The pin covers the city.',
  fr: 'L’équipe Nostrade protège Neon à York Shin. Le repère couvre la ville.',
})
const suites = 'ch-366-the-fourteen-suites-one-by-one'
export const guards = [
  trip(
    'melody',
    ['Melody', 'Senritsu'],
    [
      protection,
      archive(116, suites, {
        en: 'Melody is with Kacho during her meal.',
        fr: 'Senritsu accompagne Kacho pendant son repas.',
      }),
      archive(115, 'ch-383-melody-covers-the-twins-escape', {
        en: 'Melody plays while the twins try to escape. She does not board their boat.',
        fr: 'Senritsu joue pendant la fuite des jumelles. Elle ne monte pas dans leur canot.',
      }),
    ],
  ),
  trip(
    'basho',
    ['Basho', 'Bashô'],
    [
      protection,
      archive(116, suites, {
        en: 'Basho serves in Luzurus’s guard.',
        fr: 'Bashô est affecté à la garde de Luzurus.',
      }),
    ],
  ),
  trip(
    'hanzo',
    ['Hanzo', 'Hanzo'],
    [
      scene(29, 23, {
        en: 'Hanzo completes the Trick Tower trial.',
        fr: 'Hanzo termine l’épreuve de la Tour des astuces.',
      }),
      scene(31, 33, {
        en: 'Hanzo reaches the final phase of the Hunter Exam.',
        fr: 'Hanzo participe à la phase finale de l’examen Hunter.',
      }),
      archive(115, 'ch-372-hanzo-avenges-momoze', {
        en: 'Biscuit watches over Hanzo’s body. Only his double enters the cell.',
        fr: 'Biscuit veille sur le corps de Hanzo. Seul son double entre dans la cellule.',
      }),
    ],
  ),
]
