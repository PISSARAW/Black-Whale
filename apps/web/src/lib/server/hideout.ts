import { nenTransits, type NenCatalogue } from '@black-whale/world-model'
import type { Locale } from '$lib/i18n/config'
import type { HideoutClue } from '$lib/war/hideout'
import { visiblePlace } from './positionStages'
import { readDataFile } from './data-files'

export async function hideoutClues(limit: number, locale: Locale): Promise<HideoutClue[]> {
  if (!Number.isSafeInteger(limit) || limit < 394) return []
  const t = (fr: string, en: string) => (locale === 'fr' ? fr : en)
  const chapters = await readDataFile<NenCatalogue['chapters']>('chapters/chapters.json')
  const clues: HideoutClue[] = []
  function add(clue: HideoutClue) {
    if (
      clue.chapter <= limit &&
      chapters.some((c) => c.number === clue.chapter && c.timeline?.length)
    )
      clues.push(clue)
  }
  add({
    chapter: 394,
    title: t('Le seuil de la 3101', 'The threshold of 3101'),
    detail: t(
      'Tassi franchit la porte et réapparaît devant Bille dans une autre pièce. La cabine sert de point de départ.',
      'Tassi crosses the doorway and appears in front of Bille in another room. The cabin is the departure point.',
    ),
    excludes: ['room'],
  })
  add({
    chapter: 398,
    title: t('Le signal de l’huître', 'The oyster signal'),
    detail: t(
      'Phinks estime la distance à 500–1 000 m quand Hinrigh arrive. Sans direction fiable, plusieurs niveaux restent possibles.',
      'Phinks estimates a distance of 500–1,000 m when Hinrigh arrives. Without a reliable bearing, several tiers remain possible.',
    ),
    excludes: ['room'],
  })
  add({
    chapter: 399,
    title: t('La balise change de place', 'The transmitter moves'),
    detail: t(
      'Hinrigh quitte la salle aux sept portes et cache la balise dans la laverie avant de revenir en 3101. Le premier relevé ne situe donc pas la laverie.',
      'Hinrigh leaves the seven-door room and hides the transmitter in the laundry before returning to 3101. The first reading cannot locate the laundry.',
    ),
    excludes: ['room'],
  })
  if (
    visiblePlace('tier-2-heilly-secret-hideout', limit) &&
    chapters
      .find((c) => c.number === 400)
      ?.timeline?.some((row) => row.eventId === 'day10-transmitter-triangulation')
  ) {
    add({
      chapter: 400,
      title: t('Le test de la Brigade', 'The Troupe’s test'),
      detail: t(
        'Au niveau 3, le récepteur indique 100 à 200 m et la direction fluctue. En descendant au niveau 4, la Brigade situe la balise au-dessus du 3, du côté du niveau 2.',
        'On Tier 3 the receiver reads 100–200 m with an unstable bearing. Descending to Tier 4 places the transmitter above Tier 3, on the Tier 2 side.',
      ),
      excludes: ['room', 'station', 'elsewhere'],
    })
  }
  add({
    chapter: 406,
    title: t('La piste des déchets', 'The waste route'),
    detail: t(
      'Les Heil-Ly contrôlent la station entre les niveaux 4 et 5. Tajao décrit un passage logistique. Cette activité ne suffit pas à y situer la salle aux sept portes.',
      'The Heil-Ly control the station between Tiers 4 and 5. Tajao describes a supply route. This does not place the seven-door room inside the station.',
    ),
  })
  if (limit >= 409) {
    const abilities = await readDataFile<NenCatalogue['abilities']>('abilities/abilities.json')
    const crossings = nenTransits({ chapters, abilities }, limit).filter(
      (x) => x.abilityId === 'voconte-hideout-doors' && x.status === 'TRAVERSED',
    )
    const names = new Map([
      ['tassi', 'Tassi'],
      ['hinrigh-biganduffno', 'Hinrigh'],
      ['nobunaga-hazama', 'Nobunaga'],
    ])
    const travellers = [
      ...new Set(
        crossings
          .filter((x) => x.chapter === 394 || x.chapter === 398)
          .map((x) => names.get(x.characterId))
          .filter(Boolean),
      ),
    ].join(', ')
    if (travellers)
      add({
        chapter: 409,
        title: t('Les portes de Voconte', 'Voconte’s doors'),
        detail:
          t('Passages identifiés par le World Model', 'Crossings identified by the World Model') +
          ' · ' +
          travellers +
          '. ' +
          t(
            'La téléportation explique le passage instantané. Le temps de trajet ne donne aucune distance.',
            'Teleportation accounts for instant travel. Travel time gives no distance.',
          ),
      })
    add({
      chapter: 409,
      title: t('La réponse de Morena', 'Morena’s answer'),
      detail: t(
        'Morena confirme à Borksen que le repaire se trouve entre les niveaux 2 et 3. Elle ne précise pas où sur cet axe.',
        'Morena confirms to Borksen that the hideout is between Tiers 2 and 3. She gives no exact location along that deck.',
      ),
      excludes: ['room', 'station', 'elsewhere', 'tier2'],
    })
    add({
      chapter: 409,
      title: t('La vibration de la porte', 'The vibration of the gate'),
      detail: t(
        'Borksen entend et ressent la fermeture de la porte centrale. Elle en déduit que le centre est proche. La portée des vibrations reste inconnue.',
        'Borksen hears and feels the central gate close. She suspects the centre is nearby. How far the vibrations travel is unknown.',
      ),
      suggests: 'centre',
    })
  }
  return clues
}
