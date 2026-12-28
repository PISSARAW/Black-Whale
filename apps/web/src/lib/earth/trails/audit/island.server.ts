import { point } from '../define.server'
import { scene } from './scene.server'
import type { Entry } from '../types'
const exit = scene(
  79,
  185,
  'Elena checks the selected cards before departure.',
  'Elena vérifie les cartes choisies avant le départ.',
)
export function island(key: string, entries: Entry[]): Entry[] {
  const boys = key === 'gon' || key === 'killua'
  // The regional guide omits the island until 185. Resolve each independently
  // so already visible shops and Killua's mainland detour survive earlier caps.
  if (boys && !entries.some((e) => e.site === 70)) {
    entries = entries.flatMap((e) => (e.site === 59 ? [e, point(68, 185), point(70, 185)] : [e]))
  }
  return entries.flatMap((entry): Entry[] => {
    const site = entry.site
    if (boys && site === 59)
      return [
        entry,
        scene(
          56,
          113,
          'The boys are taken hostage again at the hotel.',
          'Les garçons sont de nouveau pris en otage à l’hôtel.',
        ),
        scene(
          48,
          121,
          'Gon and Killua approach Battera at the auction.',
          'Gon et Kirua abordent Battera aux enchères.',
        ),
        scene(
          151,
          126,
          'The recruits assemble at Tarsetol station.',
          'Les recrues se rassemblent à la gare de Tarsetol.',
        ),
        scene(
          152,
          126,
          'The selected players gather at Battera’s castle.',
          'Les joueurs sélectionnés rejoignent le château de Battera.',
        ),
      ]
    const guided = key === 'arc-greed'
    const team = boys || key === 'biscuit' || guided
    if ((boys || guided) && site === 67)
      return [{ ...entry, sourceChapter: key === 'killua' ? 128 : 127 }]
    if ((boys || guided) && site === 68) entry = { ...entry, sourceChapter: 129 }
    if ((boys || guided) && site === 68)
      return [
        entry,
        scene(
          157,
          134,
          'Gon and Killua sell cards before leaving town.',
          'Gon et Kirua vendent des cartes avant de quitter la ville.',
        ),
        ...(boys
          ? [
              scene(
                71,
                136,
                'Biscuit joins the boys in the canyon.',
                'Biscuit rejoint les garçons dans le canyon.',
              ),
            ]
          : []),
      ]
    if (team && site === 71) return [{ ...entry, sourceChapter: 136 }]
    if (key === 'troupe' && site === 59)
      return [
        entry,
        scene(
          66,
          145,
          'Razor expels the members who entered by sea. The beach is unspecified.',
          'Razor expulse les membres arrivés par la mer. La plage reste inconnue.',
        ),
      ]
    if (team && site === 70) entry = { ...entry, sourceChapter: 140 }
    if (team && site === 70)
      return [
        entry,
        scene(
          159,
          146,
          'The shopkeeper explains how to leave the game.',
          'Le marchand explique comment quitter le jeu.',
        ),
        scene(78, 146, 'Only Killua leaves at this port.', 'Seul Kirua quitte le jeu à ce port.'),
        ...(key === 'killua' || guided
          ? [
              scene(
                19,
                146,
                'Killua chooses Dolle to register for the exam.',
                'Kirua choisit Dôllé pour s’inscrire à l’examen.',
              ),
              scene(
                32,
                148,
                'The Kiriko take Killua to the exam city.',
                'Les Kiriko conduisent Kirua dans la ville de l’examen.',
              ),
              scene(
                33,
                148,
                'The shop conceals the access to the exam hall.',
                'La boutique dissimule l’accès à la salle d’examen.',
              ),
              scene(
                67,
                149,
                'Killua rejoins the game after passing.',
                'Kirua revient dans le jeu après sa réussite.',
              ),
            ]
          : []),
      ]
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
      const aiai = scene(
        74,
        159,
        'The group and Hisoka meet up in Aiai.',
        'Le groupe et Hisoka se retrouvent à Aiai.',
      )
      const rematch = {
        ...scene(
          76,
          163,
          'The new team faces Razor at dodgeball.',
          'La nouvelle équipe affronte Razor à la balle au prisonnier.',
        ),
        visit: { venue: 'he-076', stay: 'dodgeball' },
      }
      if (key === 'hisoka') return [aiai, rematch]
      const coast = [entry, aiai, rematch]
      if (guided) return coast
      const scout = scene(
        80,
        183,
        'Killua uses Drift to discover Limeiro before regrouping.',
        'Kirua découvre Limeiro avec Dérive avant de rejoindre les autres.',
      )
      const arrival = scene(
        80,
        183,
        'The trio travels to Limeiro together.',
        'Le trio rejoint Limeiro ensemble.',
      )
      const castle = scene(
        81,
        key === 'gon' ? 183 : 184,
        'The final reward is collected at the castle.',
        'La récompense finale est remise au château.',
      )
      return [
        ...coast,
        ...(key === 'killua' ? [scout] : []),
        arrival,
        castle,
        ...(boys ? [exit] : []),
      ]
    }
    if (guided && site === 80) return [{ ...entry, sourceChapter: 183 }]
    if (guided && site === 81) return [{ ...entry, sourceChapter: 184 }, exit]
    return [entry]
  })
}
