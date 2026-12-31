import { scene } from './scene.server'
import { island } from './island.server'
import type { Entry, Trip } from '../types'

// The source chapter identifies a scene. The resolver can still hold its pin back.
function expand(key: string, e: Entry): Entry[] {
  const trio = ['gon', 'leorio', 'kurapika'].includes(key)
  return (
    arrival(key, e, trio) ??
    exam(key, e) ??
    estate(key, e, trio) ??
    arena(key, e) ??
    auction(key, e) ??
    hostages(key, e) ??
    fortunes(key, e)
  )
}
function arrival(key: string, e: Entry, trio: boolean): Entry[] | undefined {
  if (trio && e.site === 22)
    return [
      e,
      scene(23, 5, {
        en: 'A Kiriko guides the three to Zaban.',
        fr: 'Un Kiriko conduit le trio à Zaban.',
      }),
    ]
  if (e.site === 26 && (trio || key === 'killua' || key === 'hisoka' || key === 'arc-exam')) {
    const eggs = scene(28, 12, {
      en: 'The airship takes the candidates to the mountain for the egg test.',
      fr: 'Le dirigeable conduit les candidats au mont pour l’épreuve des œufs.',
    })
    if (key === 'arc-exam') return [e]
    return [
      e,
      scene(27, 11, {
        en: 'The second phase begins with the cooking test.',
        fr: 'La deuxième phase commence par l’épreuve de cuisine.',
      }),
      eggs,
    ]
  }
}
function exam(key: string, e: Entry): Entry[] | undefined {
  if (key === 'arc-exam' && e.site === 27)
    return [
      e,
      scene(28, 12, {
        en: 'Follow the candidates to the egg test.',
        fr: 'Suis les candidats jusqu’à l’épreuve des œufs.',
      }),
    ]
  if (key === 'netero' && e.site === 31)
    return [
      scene(27, 12, {
        en: 'Netero intervenes after Menchi’s verdict.',
        fr: 'Netero intervient après la décision de Menchi.',
      }),
      scene(28, 12, {
        en: 'Netero oversees the new test.',
        fr: 'Netero supervise la nouvelle épreuve.',
      }),
      e,
    ]
  if (key === 'hisoka' && e.site === 30)
    return [
      scene(29, 23, {
        en: 'Hisoka finished the tower first and draws first.',
        fr: 'Premier à terminer la tour, Hisoka tire au sort en premier.',
      }),
      e,
      scene(31, 33, { en: 'Hisoka joins the finalists.', fr: 'Hisoka rejoint les finalistes.' }),
    ]
}
function estate(key: string, e: Entry, trio: boolean): Entry[] | undefined {
  if ((trio || key === 'killua') && e.site === 30)
    return [
      e,
      scene(31, 33, {
        en: 'Netero presents the final tournament bracket.',
        fr: 'Netero présente le tableau de la phase finale.',
      }),
    ]
  if (trio && e.site === 38)
    return [
      scene(36, 39, {
        en: 'The three approach the mountain after landing in Padokea.',
        fr: 'Le trio rejoint la montagne après son arrivée en Padokia.',
      }),
      e,
      scene(39, 40, {
        en: 'Zebro explains how to enter the estate.',
        fr: 'Zebro explique comment entrer dans le domaine.',
      }),
    ]
  if (key === 'killua' && e.site === 41)
    return [
      scene(42, 42, {
        en: 'Milluki confronts Killua before the conversation with Silva.',
        fr: 'Kirua retrouve Milluki avant sa conversation avec Silva.',
      }),
      e,
      scene(40, 43, { en: 'Killua rejoins his friends.', fr: 'Kirua retrouve ses amis.' }),
    ]
}
function arena(key: string, e: Entry): Entry[] | undefined {
  if (key === 'troupe' && e.site === 47)
    return [
      {
        ...scene(44, 55, {
          en: 'Machi treats Hisoka here. This only locates one member.',
          fr: 'Machi soigne Hisoka ici. Seule sa présence est établie.',
        }),
        kind: 'context',
      },
      e,
    ]
  if (key === 'arc-arena' && e.site === 44)
    return [
      e,
      scene(44, 47, {
        en: 'Hisoka blocks the corridor before registration.',
        fr: 'Hisoka bloque le couloir avant l’inscription.',
      }),
      scene(44, 52, {
        en: 'Kastro faces Hisoka again.',
        fr: 'Kastro retrouve Hisoka pour la revanche.',
      }),
    ]
  if ((key === 'gon' || key === 'killua') && e.site === 45 && e.from === 63)
    return [
      e,
      scene(14, 64, {
        en: 'Gon returns to Whale Island with Killua.',
        fr: 'Gon retourne sur l’île de la Baleine avec Kirua.',
      }),
      scene(16, 64, {
        en: 'Gon and Killua stay with Mito.',
        fr: 'Gon et Kirua séjournent chez Mito.',
      }),
    ]
}
function auction(key: string, e: Entry): Entry[] | undefined {
  if (key === 'kurapika' && e.site === 40)
    return [
      e,
      scene(128, 67, {
        en: 'Kurapika attends the bodyguard selection. The city is unspecified.',
        fr: 'Kurapika se présente au recrutement des gardes. La ville reste inconnue.',
      }),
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
      scene(58, 75, {
        en: 'Follow the robbers to the desert. The entire Troupe is not shown here.',
        fr: 'Suis les voleurs dans le désert. Seule une partie de la Brigade y est montrée.',
      }),
    ]
}
function hostages(key: string, e: Entry): Entry[] | undefined {
  if ((key === 'gon' || key === 'killua') && e.site === 51)
    return [
      e,
      scene(148, 87, {
        en: 'The boys meet Zepile at the market.',
        fr: 'Les garçons rencontrent Zepile au marché.',
      }),
      scene(59, 93, {
        en: 'Nobunaga watches the two captives before their escape.',
        fr: 'Nobunaga surveille les deux captifs avant leur évasion.',
      }),
    ]
  if (key === 'chrollo' && e.site === 47)
    return [
      e,
      scene(49, 98, {
        en: 'Chrollo confronts Zeno and Silva at the auction building.',
        fr: 'Chrollo affronte Zeno et Silva dans le bâtiment des enchères.',
      }),
    ]
}
function fortunes(key: string, e: Entry): Entry[] {
  if (key === 'chrollo' && e.site === 59)
    e = {
      ...e,
      sourceChapter: 104,
      note: ['Chrollo reads fortunes at the hideout.', 'Chrollo lit les prédictions au repaire.'],
    }
  if (key === 'hisoka' && e.site === 47)
    return [
      e,
      scene(59, 106, {
        en: 'The Troupe examines Hisoka’s fortune.',
        fr: 'La Brigade examine la prédiction de Hisoka.',
      }),
    ]
  return exchange(key, e)
}
function exchange(key: string, e: Entry): Entry[] {
  if (
    (key === 'chrollo' || key === 'arc-yorknew' || key === 'kurapika') &&
    e.site === (key === 'kurapika' ? 49 : 59)
  )
    return [
      e,
      scene(56, 113, {
        en: 'The pursuit reaches the hotel during the storm.',
        fr: 'La poursuite atteint l’hôtel sous l’orage.',
      }),
      scene(57, 117, {
        en: 'The hostage exchange moves to the airship at Lingon.',
        fr: 'L’échange des otages se poursuit à bord du dirigeable à Lingon.',
      }),
    ]
  return [e]
}
export function audited(trip: Trip): Trip {
  return {
    ...trip,
    entries: island(
      trip.key,
      trip.entries.flatMap((e) => expand(trip.key, e)),
    ),
  }
}
