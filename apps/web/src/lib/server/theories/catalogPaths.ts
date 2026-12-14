import type { Copy, Step } from '$lib/causal'
import type { historyAt } from './history'
import { copy, signal } from './paths'

type Entry = ReturnType<typeof historyAt>
type Plan = { title: Copy; watch: Copy; event?: string; needs?: number[] }
function stage(title: Copy, watch: Copy, event?: string): Plan {
  return { title, watch, event }
}

const isolation = 'ch-415-marayam-s-camp-remains-inside-room-1013-s-nen-space'
const protection = stage(
  copy('La protection reste active', 'Protection stays active'),
  copy(
    'Vérifier si la pièce résiste à une tentative d’entrée.',
    'Check whether the room withstands attempted entry.',
  ),
  isolation,
)
const remedy = stage(
  copy(
    'La bête peut fabriquer un traitement avec un partenaire',
    'The beast can make a treatment with a partner',
  ),
  copy(
    'Identifier le partenaire et la substance synthétisée.',
    'Identify the partner and the compound produced.',
  ),
  'ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17',
)

// Proposed necessary steps for a specific revision. Only a visible assessment
// can supply a signal. Future event identifiers never leave this module.
const plans: Record<string, Plan[]> = {
  'bw-005/1': [
    stage(
      copy('Belerainte a accès à la seconde scène', 'Belerainte has access to the second scene'),
      copy(
        'Vérifier sa position au moment où les serpents frappent.',
        'Check his location when the snakes strike.',
      ),
      'ch-370-silent-majority-kills-barrigen',
    ),
    {
      ...stage(
        copy('Il a aussi accès aux premières victimes', 'He also has access to the first victims'),
        copy(
          'Retrouver sa première affectation et rechercher un alibi.',
          'Trace his first assignment and check for an alibi.',
        ),
      ),
      needs: [],
    },
  ],
  'bw-010/1': [
    stage(
      copy('Un enfant de Beyond peut prétendre au trône', 'A child of Beyond can claim the throne'),
      copy(
        'Établir la filiation d’un candidat éligible.',
        'Establish the parentage of an eligible candidate.',
      ),
      'ch-401-longhi-offers-kurapika-a-binding-alliance',
    ),
    stage(
      copy('Cet enfant remporte la succession', 'That child wins the succession'),
      copy(
        'Comparer le nom du vainqueur à la filiation établie.',
        'Compare the winner’s identity with the verified lineage.',
      ),
    ),
  ],
  'bw-016/1': [
    stage(
      copy('Un échange soustrait Woble au concours', 'A swap removes Woble from the contest'),
      copy(
        'Vérifier qui a organisé la substitution et quand.',
        'Determine who arranged the switch and when.',
      ),
    ),
    stage(
      copy('Woble est confiée à Unma', 'Woble is entrusted to Unma'),
      copy(
        'Retrouver la personne qui a remis le bébé à Unma.',
        'Identify who delivered the baby to Unma.',
      ),
      'ch-415-kurapika-and-oito-prepare-a-message-for-the-mainland',
    ),
  ],
  'bw-024/1': [
    stage(
      copy(
        'Chrollo est l’homme aperçu sous les traits de Hisoka',
        'Chrollo is the man seen in Hisoka’s guise',
      ),
      copy('Identifier la personne qui fait face à Lynch.', 'Identify the person facing Lynch.'),
      'ch-392-lynch-exposes-the-false-hisoka',
    ),
  ],
  'bw-031/1': [
    stage(
      copy(
        'L’échange de corps laisse un signe sur la main de Benjamin',
        'The body swap leaves a sign on Benjamin’s hand',
      ),
      copy(
        'Chercher un changement lié à la capacité de Balsamilco.',
        'Look for a change tied to Balsamilco’s ability.',
      ),
    ),
    stage(
      copy('Benjamin repère l’échange', 'Benjamin notices the swap'),
      copy(
        'Identifier ce que Benjamin comprend au moment du diagnostic.',
        'Identify what Benjamin understands at diagnosis.',
      ),
      'ch-413-benjamin-discovers-the-body-swap-and-his-infection',
    ),
  ],
  'bw-047/1': [
    stage(
      copy(
        'Chrollo peut observer la riposte et survivre',
        'Chrollo can witness the counterattack and survive',
      ),
      copy(
        'Vérifier si un tiers peut déclencher le chat devant Chrollo.',
        'Check whether someone else can trigger the cat in front of Chrollo.',
      ),
      'ch-373-camilla-resurrects-after-musse-kills-her',
    ),
    stage(
      copy('Il remplit les autres conditions du vol', 'He meets the remaining theft conditions'),
      copy(
        'Dater les réponses de Camilla et le contact avec le livre.',
        'Time Camilla’s answers and contact with the book.',
      ),
    ),
  ],
  'bw-051/1': [
    stage(
      copy('Les trajets de Dogman et de Chrollo se croisent', 'Dogman and Chrollo cross paths'),
      copy(
        'Vérifier leur proximité exacte pendant le cortège.',
        'Check their exact proximity in the procession.',
      ),
      'ch-405-chrollo-searches-the-funeral-procession',
    ),
    stage(
      copy('Dogman intervient sur le trajet de Chrollo', 'Dogman intervenes on Chrollo’s route'),
      copy(
        'Rechercher une interception ou une discussion datée.',
        'Look for a timed interception or conversation.',
      ),
    ),
  ],
  'bw-062/1': [
    stage(
      copy(
        'Le décompte concerne les princes introuvables',
        'The countdown refers to missing princes',
      ),
      copy(
        'Comparer chaque changement à la localisation d’un prince.',
        'Match each change to a prince being located.',
      ),
    ),
    stage(
      copy(
        'Les positions sont connues avant l’opération',
        'All positions are known before the operation',
      ),
      copy(
        'Vérifier si le camp de Benjamin a suivi les déplacements de chaque prince.',
        'Check whether Benjamin’s camp tracked each prince’s movements.',
      ),
      'ch-417-onior-s-private-bridge-explains-zhang-lei-s-escape',
    ),
  ],
  'bw-066/1': [
    remedy,
    stage(
      copy('Le composé agit sur le TSK-17', 'The compound works against TSK-17'),
      copy(
        'Comparer les symptômes avant et après administration.',
        'Compare symptoms before and after treatment.',
      ),
    ),
  ],
  'bw-067/1': [
    remedy,
    stage(
      copy(
        'Un refus de Tubeppa permet la manipulation',
        'A refusal by Tubeppa enables manipulation',
      ),
      copy(
        'Vérifier les conditions exactes du pouvoir de Camilla.',
        'Check the precise conditions of Camilla’s power.',
      ),
    ),
  ],
  'bw-068/1': [
    protection,
    stage(
      copy('La chambre puise dans l’aura de Marayam', 'The room draws on Marayam’s aura'),
      copy(
        'Identifier la source d’énergie de la pièce et le coût du maintien.',
        'Identify the room’s energy source and upkeep cost.',
      ),
    ),
  ],
  'bw-071/1': [
    stage(
      copy('La chambre empêche les intrusions', 'The room prevents intrusions'),
      copy(
        'Chercher une voie qui contourne la séparation.',
        'Look for a route bypassing the separation.',
      ),
      'ch-375-marayam-s-room-is-isolated',
    ),
    protection,
    {
      ...stage(
        copy('Les rivaux sont éliminés avant Marayam', 'Rivals are eliminated before Marayam'),
        copy('Suivre les autres candidats encore en lice.', 'Track the remaining contenders.'),
      ),
      needs: [],
    },
  ],
  'bw-075/1': [
    stage(
      copy(
        'Une stratégie permet d’éviter la riposte du chat',
        'A strategy can prevent the cat’s counterattack',
      ),
      copy(
        'Comparer les réactions à des attaques mortelles et non mortelles.',
        'Compare reactions to lethal and nonlethal attacks.',
      ),
      'ch-416-benjamin-confronts-camilla-under-special-martial-law',
    ),
    stage(
      copy('Beyond connaît cette contrainte', 'Beyond knows about this constraint'),
      copy(
        'Retrouver quand et comment il aurait été informé.',
        'Establish when and how he could have learned about it.',
      ),
    ),
  ],
  'bw-084/1': [
    stage(
      copy(
        'Tserriednich survit à la rencontre avec Hisoka',
        'Tserriednich survives the encounter with Hisoka',
      ),
      copy('Suivre le prince après leur rencontre.', 'Track the prince after their encounter.'),
      'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck',
    ),
    {
      ...stage(
        copy('Morena provoque la rupture du rituel', 'Morena disrupts the ritual'),
        copy(
          'Relier une action précise de Morena à une défaillance du rite.',
          'Link a specific action by Morena to the ritual failing.',
        ),
      ),
      needs: [],
    },
  ],
}

const outcomes: Record<string, Copy> = {
  'bw-024/1': copy(
    'Le déguisement permet à Chrollo de détourner la traque',
    'The disguise lets Chrollo misdirect the hunt',
  ),
  'bw-047/1': copy(
    'Chrollo parvient à voler le pouvoir de Camilla',
    'Chrollo succeeds in stealing Camilla’s ability',
  ),
  'bw-066/1': copy('Tubeppa peut traiter les malades', 'Tubeppa can treat the patients'),
}

export function catalogPath(entry: Entry): Step[] {
  const key = entry.id + '/' + (entry.previous.length + 1)
  const plan = plans[key]
  if (!plan) return []
  const evidence = entry.assessment.claims.flatMap((claim) => claim.evidence)
  const steps = plan.map(({ title, watch, needs, event }, i) => {
    const rows = evidence.filter((e) => e.eventId === event)
    return {
      title,
      watch,
      needs: needs ?? (i ? [i - 1] : []),
      signal: signal(rows),
      sources: rows.map(({ chapter, href }) => ({ chapter, href })),
    }
  })
  const parents = steps
    .map((_, i) => i)
    .filter((i) => !steps.some((step) => step.needs.includes(i)))
  return [
    ...steps,
    {
      title: outcomes[key] ?? entry.current.title,
      watch: entry.current.hypotheses[0].test,
      needs: parents,
      signal: 'unknown',
      sources: [],
    },
  ]
}
