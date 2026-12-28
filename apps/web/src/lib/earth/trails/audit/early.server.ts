import { guide, point } from '../define.server'
import type { Entry, Trip } from '../types'

// The source chapter identifies a scene. The resolver can still hold its pin back.
export function scene(site: number, chapter: number, en: string, fr: string): Entry {
  return { ...guide(point(site, chapter), en, fr), sourceChapter: chapter }
}
function expand(key: string, e: Entry): Entry[] {
  const trio = ['gon', 'leorio', 'kurapika'].includes(key)
  if (trio && e.site === 22)
    return [
      e,
      scene(23, 5, 'A Kiriko guides the three to Zaban.', 'Un Kiriko conduit le trio à Zaban.'),
    ]
  if (e.site === 26 && (trio || key === 'killua' || key === 'hisoka' || key === 'arc-exam')) {
    const eggs = scene(
      28,
      12,
      'The airship takes the candidates to the mountain for the egg test.',
      'Le dirigeable conduit les candidats au mont pour l’épreuve des œufs.',
    )
    if (key === 'arc-exam') return [e]
    return [
      e,
      scene(
        27,
        11,
        'The second phase begins with the cooking test.',
        'La deuxième phase commence par l’épreuve de cuisine.',
      ),
      eggs,
    ]
  }
  if (key === 'arc-exam' && e.site === 27)
    return [
      e,
      scene(
        28,
        12,
        'Follow the candidates to the egg test.',
        'Suis les candidats jusqu’à l’épreuve des œufs.',
      ),
    ]
  if (key === 'netero' && e.site === 31)
    return [
      scene(
        27,
        12,
        'Netero intervenes after Menchi’s verdict.',
        'Netero intervient après la décision de Menchi.',
      ),
      scene(28, 12, 'Netero oversees the new test.', 'Netero supervise la nouvelle épreuve.'),
      e,
    ]
  if (key === 'hisoka' && e.site === 30)
    return [
      scene(
        29,
        23,
        'Hisoka finished the tower first and draws first.',
        'Premier à terminer la tour, Hisoka tire au sort en premier.',
      ),
      e,
      scene(31, 33, 'Hisoka joins the finalists.', 'Hisoka rejoint les finalistes.'),
    ]
  if ((trio || key === 'killua') && e.site === 30)
    return [
      e,
      scene(
        31,
        33,
        'Netero presents the final tournament bracket.',
        'Netero présente le tableau de la phase finale.',
      ),
    ]
  if (trio && e.site === 38)
    return [
      scene(
        36,
        39,
        'The three approach the mountain after landing in Padokea.',
        'Le trio rejoint la montagne après son arrivée en Padokia.',
      ),
      e,
      scene(
        39,
        40,
        'Zebro explains how to enter the estate.',
        'Zebro explique comment entrer dans le domaine.',
      ),
    ]
  if (key === 'killua' && e.site === 41)
    return [
      scene(
        42,
        42,
        'Milluki confronts Killua before the conversation with Silva.',
        'Kirua retrouve Milluki avant sa conversation avec Silva.',
      ),
      e,
      scene(40, 43, 'Killua rejoins his friends.', 'Kirua retrouve ses amis.'),
    ]
  if (key === 'troupe' && e.site === 47)
    return [
      {
        ...scene(
          44,
          55,
          'Machi treats Hisoka here. This only locates one member.',
          'Machi soigne Hisoka ici. Seule sa présence est établie.',
        ),
        kind: 'context',
      },
      e,
    ]
  if (key === 'arc-arena' && e.site === 44)
    return [
      e,
      scene(
        44,
        47,
        'Hisoka blocks the corridor before registration.',
        'Hisoka bloque le couloir avant l’inscription.',
      ),
      scene(44, 52, 'Kastro faces Hisoka again.', 'Kastro retrouve Hisoka pour la revanche.'),
    ]
  if ((key === 'gon' || key === 'killua') && e.site === 45 && e.from === 63)
    return [
      e,
      scene(
        14,
        64,
        'Gon returns to Whale Island with Killua.',
        'Gon retourne sur l’île de la Baleine avec Kirua.',
      ),
      scene(16, 64, 'Gon and Killua stay with Mito.', 'Gon et Kirua séjournent chez Mito.'),
    ]
  if (key === 'kurapika' && e.site === 40)
    return [
      e,
      scene(
        128,
        67,
        'Kurapika attends the bodyguard selection. The city is unspecified.',
        'Kurapika se présente au recrutement des gardes. La ville reste inconnue.',
      ),
    ]
  if (key === 'kurapika' && e.site === 47)
    return [
      {
        ...e,
        sourceChapter: 71,
        note: [
          'Gon says Kurapika arrived the previous day.',
          'Gon indique que Kurapika est arrivé la veille.',
        ],
        clue: {
          id: 'gon-yorknew',
          actor: key,
          site: 47,
          chapter: 71,
          witness: 'Gon',
          basis: 'reported',
          action: 'arrive',
        },
      },
    ]
  if (key === 'arc-yorknew' && e.site === 47)
    return [
      e,
      scene(
        58,
        75,
        'Follow the robbers to the desert. The entire Troupe is not shown here.',
        'Suis les voleurs dans le désert. Seule une partie de la Brigade y est montrée.',
      ),
    ]
  if ((key === 'gon' || key === 'killua') && e.site === 51)
    return [
      e,
      scene(
        148,
        87,
        'The boys meet Zepile at the market.',
        'Les garçons rencontrent Zepile au marché.',
      ),
      scene(
        59,
        93,
        'Nobunaga watches the two captives before their escape.',
        'Nobunaga surveille les deux captifs avant leur évasion.',
      ),
    ]
  if (key === 'chrollo' && e.site === 47)
    return [
      e,
      scene(
        49,
        98,
        'Chrollo confronts Zeno and Silva at the auction building.',
        'Chrollo affronte Zeno et Silva dans le bâtiment des enchères.',
      ),
    ]
  if (key === 'chrollo' && e.site === 59)
    e = {
      ...e,
      sourceChapter: 104,
      note: ['Chrollo reads fortunes at the hideout.', 'Chrollo lit les prédictions au repaire.'],
    }
  if (key === 'hisoka' && e.site === 47)
    return [
      e,
      scene(
        59,
        106,
        'The Troupe examines Hisoka’s fortune.',
        'La Brigade examine la prédiction de Hisoka.',
      ),
    ]
  if (
    (key === 'chrollo' || key === 'arc-yorknew' || key === 'kurapika') &&
    e.site === (key === 'kurapika' ? 49 : 59)
  )
    return [
      e,
      scene(
        56,
        113,
        'The pursuit reaches the hotel during the storm.',
        'La poursuite atteint l’hôtel sous l’orage.',
      ),
      scene(
        57,
        117,
        'The hostage exchange moves to the airship at Lingon.',
        'L’échange des otages se poursuit à bord du dirigeable à Lingon.',
      ),
    ]
  return [e]
}
export function audited(trip: Trip): Trip {
  return { ...trip, entries: trip.entries.flatMap((e) => expand(trip.key, e)) }
}
