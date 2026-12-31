import { point } from '../define.server'
import { scene } from './scene.server'
import type { Entry } from '../types'
const exit = scene(79, 185, {
  en: 'Elena checks the selected cards before departure.',
  fr: 'Elena vérifie les cartes choisies avant le départ.',
})
export function island(key: string, entries: Entry[]): Entry[] {
  const boys = key === 'gon' || key === 'killua'
  // The regional guide omits the island until 185. Resolve each independently
  // so already visible shops and Killua's mainland detour survive earlier caps.
  if (boys && !entries.some((e) => e.site === 70)) {
    entries = entries.flatMap((e) => (e.site === 59 ? [e, point(68, 185), point(70, 185)] : [e]))
  }
  const guided = key === 'arc-greed'
  const team = boys || key === 'biscuit' || guided
  return entries.flatMap((entry) => {
    const site = entry.site
    return (
      departure(entry, site) ??
      recruitment(entry, site) ??
      training(entry, site) ??
      pirates(entry, site) ??
      ending(entry, site)
    )
  })
  function departure(entry: Entry, site: Entry['site']): Entry[] | undefined {
    if (boys && site === 59)
      return [
        entry,
        scene(56, 113, {
          en: 'The boys are taken hostage again at the hotel.',
          fr: 'Les garçons sont de nouveau pris en otage à l’hôtel.',
        }),
        scene(48, 121, {
          en: 'Gon and Killua approach Battera at the auction.',
          fr: 'Gon et Kirua abordent Battera aux enchères.',
        }),
        scene(151, 126, {
          en: 'The recruits assemble at Tarsetol station.',
          fr: 'Les recrues se rassemblent à la gare de Tarsetol.',
        }),
        scene(152, 126, {
          en: 'The selected players gather at Battera’s castle.',
          fr: 'Les joueurs sélectionnés rejoignent le château de Battera.',
        }),
      ]
  }
  function recruitment(entry: Entry, site: Entry['site']): Entry[] | undefined {
    if ((boys || guided) && site === 67)
      return [{ ...entry, sourceChapter: key === 'killua' ? 128 : 127 }]
    if ((boys || guided) && site === 68)
      return [
        { ...entry, sourceChapter: 129 },
        scene(157, 134, {
          en: 'Gon and Killua sell cards before leaving town.',
          fr: 'Gon et Kirua vendent des cartes avant de quitter la ville.',
        }),
        ...(boys
          ? [
              scene(71, 136, {
                en: 'Biscuit joins the boys in the canyon.',
                fr: 'Biscuit rejoint les garçons dans le canyon.',
              }),
            ]
          : []),
      ]
  }
  function training(entry: Entry, site: Entry['site']): Entry[] | undefined {
    if (team && site === 71) return [{ ...entry, sourceChapter: 136 }]
    if (key === 'troupe' && site === 59)
      return [
        entry,
        scene(66, 145, {
          en: 'Razor expels the members who entered by sea. The beach is unspecified.',
          fr: 'Razor expulse les membres arrivés par la mer. La plage reste inconnue.',
        }),
      ]
    if (team && site === 70)
      return [
        { ...entry, sourceChapter: 140 },
        scene(159, 146, {
          en: 'The shopkeeper explains how to leave the game.',
          fr: 'Le marchand explique comment quitter le jeu.',
        }),
        scene(78, 146, {
          en: 'Only Killua leaves at this port.',
          fr: 'Seul Kirua quitte le jeu à ce port.',
        }),
        ...(key === 'killua' || guided
          ? [
              scene(19, 146, {
                en: 'Killua chooses Dolle to register for the exam.',
                fr: 'Kirua choisit Dôllé pour s’inscrire à l’examen.',
              }),
              scene(32, 148, {
                en: 'The Kiriko take Killua to the exam city.',
                fr: 'Les Kiriko conduisent Kirua dans la ville de l’examen.',
              }),
              scene(33, 148, {
                en: 'The shop conceals the access to the exam hall.',
                fr: 'La boutique dissimule l’accès à la salle d’examen.',
              }),
              scene(67, 149, {
                en: 'Killua rejoins the game after passing.',
                fr: 'Kirua revient dans le jeu après sa réussite.',
              }),
            ]
          : []),
      ]
  }
  function pirates(entry: Entry, site: Entry['site']): Entry[] | undefined {
    if (team && site === 76)
      entry = {
        ...entry,
        sourceChapter: 155,
        visit: { venue: 'he-076', stay: 'first-challenge' },
        note: [
          'The first team attempts the pirates’ challenge.',
          'La première équipe affronte les pirates.',
        ],
      }
    if ((team || key === 'hisoka') && site === 76) {
      const aiai = scene(74, 159, {
        en: 'The group and Hisoka meet up in Aiai.',
        fr: 'Le groupe et Hisoka se retrouvent à Aiai.',
      })
      const rematch = {
        ...scene(76, 163, {
          en: 'The new team faces Razor at dodgeball.',
          fr: 'La nouvelle équipe affronte Razor à la balle au prisonnier.',
        }),
        visit: { venue: 'he-076', stay: 'dodgeball' },
      }
      if (key === 'hisoka') return [aiai, rematch]
      const coast = [entry, aiai, rematch]
      if (guided) return coast
      return finish(coast)
    }
  }
  function finish(coast: Entry[]): Entry[] {
    const scout = scene(80, 183, {
      en: 'Killua uses Drift to discover Limeiro before regrouping.',
      fr: 'Kirua découvre Limeiro avec Dérive avant de rejoindre les autres.',
    })
    const arrival = scene(80, 183, {
      en: 'The trio travels to Limeiro together.',
      fr: 'Le trio rejoint Limeiro ensemble.',
    })
    const castle = scene(81, key === 'gon' ? 183 : 184, {
      en: 'The final reward is collected at the castle.',
      fr: 'La récompense finale est remise au château.',
    })
    return [
      ...coast,
      ...(key === 'killua' ? [scout] : []),
      arrival,
      castle,
      ...(boys ? [exit] : []),
    ]
  }
  function ending(entry: Entry, site: Entry['site']): Entry[] {
    if (guided && site === 80) return [{ ...entry, sourceChapter: 183 }]
    if (guided && site === 81) return [{ ...entry, sourceChapter: 184 }, exit]
    return [entry]
  }
}
