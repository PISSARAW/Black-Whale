import { readingCopy } from './readingCopy.server'
import { observations } from './witnesses.server'
import type { Locale } from '$lib/i18n/config'

type Text = [fr: string, en: string]
type Insight = [Text, Record<string, Text>?]
// Keep the limits of a witness's knowledge separate from the chapter synopsis.
const insights: Record<string, Insight[]> = {
  'suite-1014': [
    [['Le départ donne le premier repère horaire.', 'Departure sets the clock.']],
    [
      [
        'La découverte de Woody ne permet pas de dater précisément l’attaque.',
        'Finding Woody does not establish the exact time of the attack.',
      ],
      {
        kurapika: [
          'Kurapika découvre les conséquences de l’attaque. Il ignore encore son origine.',
          'Kurapika sees the aftermath. He still does not know what caused it.',
        ],
      },
    ],
    [
      [
        'Ces quatre gardes ont été retrouvés ensemble, à l’écart de Woody.',
        'These four guards were found together, apart from Woody.',
      ],
      {
        kurapika: [
          'Kurapika compte désormais cinq victimes parmi les gardes.',
          'Kurapika can now account for five victims among the guards.',
        ],
      },
    ],
  ],
  'nen-lessons': [
    [
      [
        'Les délégations partagent une salle, mais chaque prince a donné ses propres ordres.',
        'The delegates share a room, but each prince gave different orders.',
      ],
      {
        kurapika: [
          'Kurapika peut compter les élèves. Leurs ordres lui échappent encore.',
          'Kurapika can count the students. He cannot tell what orders they received.',
        ],
      },
    ],
    [
      [
        'Franchir la ligne expose un élève à l’exclusion du cours.',
        'Crossing the line can get a student expelled.',
      ],
      {
        kurapika: [
          'La ligne délimite la zone que Kurapika se réserve le droit de défendre.',
          'The line marks the area Kurapika reserves the right to defend.',
        ],
      },
    ],
    [
      [
        'Deux élèves sur seize se déclarent. Les autres gardent le silence.',
        'Two of the sixteen speak up. The others stay silent.',
      ],
      {
        kurapika: [
          'Kurapika connaît deux utilisateurs déclarés. Le silence des autres ne prouve rien.',
          'Kurapika has two admissions. The others’ silence proves nothing.',
        ],
        furykov: [
          'En levant la main, Furykov révèle sa maîtrise du Nen à toute la classe.',
          'Raising his hand makes Furykov’s Nen training public.',
        ],
        belerainte: [
          'Belerainte est le seul à lever la main avec Furykov.',
          'Belerainte is the only one to raise a hand alongside Furykov.',
        ],
      },
    ],
  ],
  'silent-majority': [
    [
      [
        'Les élèves voient Loberry pointer du doigt. La poupée leur est invisible.',
        'The class can see Loberry pointing. They cannot see the doll.',
      ],
      {
        loberry: [
          'Seuls Loberry et le propriétaire de la capacité voient la poupée.',
          'Only Loberry and the ability’s user can see the doll.',
        ],
        kurapika: [
          'Kurapika voit la réaction de Loberry sans pouvoir distinguer ce qu’elle désigne.',
          'Kurapika sees Loberry react but cannot see what she is pointing at.',
        ],
      },
    ],
    [
      [
        'Le blanc autour du cou est le premier indice visible par le groupe.',
        'The first clue visible to the group is the white shape around the neck.',
      ],
    ],
    [
      [
        'La durée de l’attaque laisse à peine le temps de réagir.',
        'The attack leaves barely enough time to react.',
      ],
    ],
  ],
  camilla: [
    [
      [
        'Musse a tiré dans le couloir, avant l’entrée chez Benjamin.',
        'Musse fired in the corridor, outside Benjamin’s rooms.',
      ],
    ],
    [['Le Nen de Camilla agit après sa mort.', 'Camilla’s Nen takes effect after her death.']],
    [
      [
        'Furykov intercepte Camilla dans le salon.',
        'Furykov intercepts Camilla inside the living room.',
      ],
    ],
  ],
  luini: [
    [
      [
        'Le groupe vient chercher ses armes. L’absence des gardes donne l’alerte.',
        'The group is collecting weapons. The empty post is their first warning.',
      ],
    ],
    [
      [
        'La trace de sang conduit le regard vers l’entrée.',
        'The blood trail draws attention to the entrance.',
      ],
    ],
    [
      [
        'Le passage s’ouvre en hauteur, hors de l’axe des portes.',
        'The opening is overhead, away from the doors.',
      ],
    ],
  ],
  melody: [
    [
      [
        'Les jumelles profitent du solo pour quitter la salle.',
        'The twins use the solo to slip away.',
      ],
      {
        melody: [
          'Depuis la scène, Melody ne voit pas la suite de la fuite.',
          'From the stage, Melody cannot see the rest of the escape.',
        ],
      },
    ],
    [
      [
        'La porte de Fugetsu offre une issue à l’intérieur même de la capsule.',
        'Fugetsu’s door opens a way out from inside the pod.',
      ],
      {
        'prince-kacho': [
          'Kacho fait passer sa sœur en premier.',
          'Kacho sends her sister through first.',
        ],
      },
    ],
    [
      [
        'Fugetsu est seule au moment où elle franchit la porte.',
        'Fugetsu is alone when she goes through the gate.',
      ],
    ],
  ],
  theta: [
    [
      [
        'Theta attend la disparition de la bête pour agir.',
        'Theta waits for the beast to disappear before acting.',
      ],
    ],
    [
      [
        'Ce que voit Theta pendant le tir ne suffit pas à établir ce qui est arrivé au prince.',
        'What Theta sees during the shot does not establish what happened to the prince.',
      ],
    ],
    [
      [
        'Les gardes arrivent après le tir. Ils découvrent le prince debout.',
        'The guards arrive after the shot and find the prince standing.',
      ],
    ],
  ],
  'room-3101': [
    [
      [
        'Le seuil sépare deux lieux que le couloir ne relie pas directement.',
        'The threshold joins two places with no direct corridor between them.',
      ],
    ],
    [
      [
        'Depuis le couloir de la 3101, personne ne peut voir la scène.',
        'Anyone still in the corridor outside 3101 cannot see this scene.',
      ],
    ],
    [
      [
        'Le corps de Tassi change de pièce une nouvelle fois.',
        'Tassi’s body is moved to another room.',
      ],
    ],
  ],
  'heil-ly': [
    [['La brèche évite de franchir le seuil piégé.', 'The breach bypasses the trapped doorway.']],
    [
      [
        'Le signal permet à ceux qui restent de suivre Hinrigh à distance.',
        'The signal lets those who stay behind track Hinrigh.',
      ],
    ],
    [
      [
        'Le mur sert de repère à Nobunaga pour tester la pièce.',
        'Nobunaga uses the wall to test the room.',
      ],
    ],
  ],
  longhi: [
    [
      [
        'Longhi parle au nom de Tubeppa dans la chambre de Woble.',
        'Longhi speaks for Tubeppa in Woble’s room.',
      ],
    ],
    [
      [
        'Pour Kurapika, signer l’accord implique désormais une contrainte de Nen.',
        'Kurapika now knows that signing entails a Nen constraint.',
      ],
    ],
    [
      [
        'L’identité du prince reste une question ouverte.',
        'The prince’s identity remains an open question.',
      ],
    ],
  ],
  hisoka: [
    [
      [
        'Le déplacement d’Hisoka relie les tables aux machines.',
        'Hisoka’s movement connects the tables to the slot machines.',
      ],
    ],
    [
      [
        'Seul le récit de Bonolenov confirme ici qu’il a reconnu Hisoka.',
        'Only Bonolenov’s account confirms he recognised Hisoka here.',
      ],
    ],
    [
      [
        'Le changement d’apparence se produit à l’écart de la salle de jeu.',
        'The disguise changes away from the gaming floor.',
      ],
    ],
  ],
  morena: [
    [
      [
        'Le doute porte sur le moment où Borksen a vérifié la carte.',
        'Suspicion centres on the moment Borksen checked the card.',
      ],
    ],
    [
      [
        'La manipulation prive Borksen du libre choix de sa réponse.',
        'Manipulation takes away Borksen’s freedom to answer.',
      ],
    ],
    [
      [
        'La demande de visite suit la fin de la partie.',
        'The request for a tour comes after the game ends.',
      ],
    ],
  ],
  casino: [
    [
      [
        'L’absence de tirs est un indice. Elle ne permet pas d’identifier l’assaillant.',
        'The lack of gunfire is a clue. It does not identify the attacker.',
      ],
    ],
    [
      [
        'Tserriednich doit distinguer ce qu’il entrevoit de ce qui se produit dans la salle.',
        'Tserriednich must distinguish his vision from events on the gaming floor.',
      ],
    ],
    [
      [
        'L’escalier relie le casino au pont extérieur.',
        'The stairs lead from the casino to the outer deck.',
      ],
    ],
  ],
}

const later: Record<string, Text> = {
  'nen-lessons.3': [
    'Deux prises de parole publiques, deux missions différentes.',
    'The two volunteers have different assignments.',
  ],
  'silent-majority.3': [
    'La poupée a disparu. L’emplacement de l’utilisateur reste inconnu.',
    'The doll is gone. The user’s location is still unknown.',
  ],
  'silent-majority.4': [
    'Les deux volontaires du premier cours deviennent les assistants de Kurapika.',
    'Both volunteers from the first class become Kurapika’s assistants.',
  ],
  'silent-majority.5': [
    'Les deux portes sont surveillées séparément.',
    'The two doors are guarded separately.',
  ],
  'silent-majority.6': [
    'Faire appel à l’armée risquerait de séparer la famille de son escorte.',
    'Calling the army could separate the family from its detail.',
  ],
  'silent-majority.7': [
    'La germination permet à tous de constater le résultat.',
    'Everyone can see the result when the seed sprouts.',
  ],
  'melody.3': ['Without You a pris les traits de Kacho.', 'Without You has taken Kacho’s form.'],
  'heil-ly.3': [
    'Les marques disparaissent sous les yeux des deux hommes.',
    'The marks disappear before both men’s eyes.',
  ],
}
export function viewpoints(slug: string, index: number, locale: Locale) {
  const key = slug + '.' + index
  const [base, options]: Insight = insights[slug][index] ?? [later[key]]
  const lang = locale === 'fr' ? 0 : 1
  return {
    ...readingCopy(key, locale),
    base: base[lang],
    personal: {
      ...observations(key, locale),
      ...Object.fromEntries(Object.entries(options ?? {}).map(([id, text]) => [id, text[lang]])),
    },
  }
}
