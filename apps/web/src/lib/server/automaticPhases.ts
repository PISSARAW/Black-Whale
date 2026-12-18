import type { Phase } from './scenePositions'
const hin = 'hinrigh-biganduffno'
const at3 = (people: string[], detail: string): Phase => ({
  people,
  detail,
  place: 'tier-3',
  kind: 'sighting',
})
// The Padaille sequence and the Hanal search share a chapter, not a clock.
export const recovery: Phase[] = [
  {
    ...at3(
      [hin, 'padaille'],
      'Au N3, le corps de Padaille se relève à côté de Hinrigh et répond aux soldats. La manifestation de Misha ne localise pas sa dépouille.',
    ),
    parallelAfter: 'phase:391.0-2',
  },
  {
    ...at3(
      ['padaille'],
      'Le corps de Padaille quitte la place sous le contrôle de La Vie en rose. Le lieu de dépôt reste inconnu.',
    ),
    moving: ['padaille'],
    parallelAfter: 'phase:392.0-1',
  },
]
export const camera = at3(
  [hin],
  'Hinrigh transforme la caméra et lance l’enregistrement. Le chat gagne la fontaine face au passage des cabines. Son champ de vision ne situe pas Hinrigh sur la fontaine.',
)
export const waiting = at3(
  ['keni-wang'],
  'Au N3, Wang rejoint le militaire qui attend Hinrigh et remarque les traces de sang. Hinrigh les rejoint plus tard. Rien n’identifie ces traces aux gouttes de Zakuro.',
)
export const automaticPhases: Record<string, Phase[]> = {
  '391.1': [
    at3(
      ['zakuro-custard', 'lynch-fullbokko'],
      'Dans un couloir vide du N3, les gouttes de Zakuro se dispersent sur les murs. Lynch en détache une.',
    ),
  ],
  '409.1': [
    {
      people: ['borksen', 'orarge', 'morena-prudo'],
      place: 'tier-2-heilly-secret-hideout',
      kind: 'deduction',
      detail:
        'Après le baiser, Borksen interrompt le mélange et vérifie les cartes Non et Retour devant Morena. Orarge reprend les trois cartes.',
    },
  ],
}
