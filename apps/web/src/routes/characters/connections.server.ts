import type { Locale } from '$lib/i18n/config'
import type { Card } from './registry.server'

// Undated relationships are available only in the complete archive.
type Connection = [string, string, [string, string], [string, string], [string, string]]
const edges: Connection[] = [
  [
    'kurapika',
    'queen-oito',
    ['Employeuse', 'Employer'],
    ['Garde du corps', 'Bodyguard'],
    ['Oito engage Kurapika pour protéger son enfant.', 'Oito hires Kurapika to protect her child.'],
  ],
  [
    'kurapika',
    'prince-woble',
    ['Protégée', 'Under protection'],
    ['Protecteur', 'Protector'],
    [
      'Kurapika veille sur Woble pendant la succession.',
      'Kurapika guards Woble during the succession contest.',
    ],
  ],
  [
    'kurapika',
    'bill',
    ['Coéquipier', 'Teammate'],
    ['Coéquipier', 'Teammate'],
    ['Ils assurent ensemble la garde de la chambre 1014.', 'They guard room 1014 together.'],
  ],
  [
    'kurapika',
    'leorio-paradinight',
    ['Ami', 'Friend'],
    ['Ami', 'Friend'],
    ['Ils se connaissent depuis l’examen Hunter.', 'They met at the Hunter Exam.'],
  ],
  [
    'kurapika',
    'melody',
    ['Alliée', 'Ally'],
    ['Allié', 'Ally'],
    [
      'Ils ont travaillé ensemble pour la famille Nostrade.',
      'They worked for the Nostrade family.',
    ],
  ],
  [
    'kurapika',
    'prince-tserriednich',
    ['Cible', 'Target'],
    ['À sa recherche', 'Seeking him'],
    [
      'Le prince possède des yeux écarlates du clan Kurta.',
      'The prince holds scarlet eyes from the Kurta clan.',
    ],
  ],
  [
    'kurapika',
    'chrollo-lucilfer',
    ['Adversaire', 'Opponent'],
    ['Adversaire', 'Opponent'],
    [
      'Kurapika a capturé le chef de la Brigade à York Shin.',
      'Kurapika captured the leader of the Troupe in Yorknew.',
    ],
  ],
  [
    'queen-oito',
    'prince-woble',
    ['Fille', 'Daughter'],
    ['Mère', 'Mother'],
    [
      'Woble est l’enfant de la huitième reine de Kakin.',
      'Woble is the child of the eighth queen of Kakin.',
    ],
  ],
  [
    'queen-oito',
    'bill',
    ['Garde du corps', 'Bodyguard'],
    ['Employeuse', 'Employer'],
    ['Bill fait partie de la garde de la reine Oito.', 'Bill is one of Oito’s bodyguards.'],
  ],
  [
    'prince-woble',
    'bill',
    ['Protecteur', 'Protector'],
    ['Protégée', 'Under protection'],
    ['Bill veille sur la sécurité de Woble.', 'Bill protects Woble.'],
  ],
  [
    'leorio-paradinight',
    'cheadle-yorkshire',
    ['Mentore', 'Mentor'],
    ['Élève', 'Student'],
    [
      'Cheadle encadre les études de médecine de Leorio.',
      'Cheadle supervises Leorio’s medical training.',
    ],
  ],
  [
    'leorio-paradinight',
    'hanzo',
    ['Camarade', 'Peer'],
    ['Camarade', 'Peer'],
    ['Tous deux ont réussi le même examen Hunter.', 'They passed the same Hunter Exam.'],
  ],
  [
    'hisoka',
    'chrollo-lucilfer',
    ['Rival', 'Rival'],
    ['Rival', 'Rival'],
    ['Ils se sont affrontés à la Tour céleste.', 'They fought at Heavens Arena.'],
  ],
  [
    'hisoka',
    'illumi',
    ['Complice', 'Accomplice'],
    ['Complice', 'Accomplice'],
    [
      'Ils font régulièrement appel aux services l’un de l’autre.',
      'They regularly call on each other’s services.',
    ],
  ],
  [
    'hisoka',
    'machi-komacine',
    ['Soigneuse', 'Healer'],
    ['Ancien client', 'Former client'],
    ['Machi a recousu les bras de Hisoka.', 'Machi reattached Hisoka’s arms.'],
  ],
  [
    'chrollo-lucilfer',
    'machi-komacine',
    ['Membre', 'Member'],
    ['Chef', 'Leader'],
    [
      'Machi fait partie des fondateurs de la Brigade.',
      'Machi is a founding member of the Troupe.',
    ],
  ],
  [
    'chrollo-lucilfer',
    'feitan-portor',
    ['Membre', 'Member'],
    ['Chef', 'Leader'],
    [
      'Feitan fait partie des fondateurs de la Brigade.',
      'Feitan is a founding member of the Troupe.',
    ],
  ],
  [
    'chrollo-lucilfer',
    'illumi',
    ['Recrue', 'Recruit'],
    ['Chef', 'Leader'],
    ['Illumi intègre la Brigade sous le numéro 11.', 'Illumi joins the Troupe as number 11.'],
  ],
  [
    'machi-komacine',
    'feitan-portor',
    ['Coéquipier', 'Teammate'],
    ['Coéquipière', 'Teammate'],
    [
      'Ils sont tous deux membres de la Brigade fantôme.',
      'Both are members of the Phantom Troupe.',
    ],
  ],
  [
    'biscuit-krueger',
    'kurapika',
    ['Recruteur', 'Recruiter'],
    ['Alliée', 'Ally'],
    [
      'Kurapika recrute Biscuit pour la garde royale.',
      'Kurapika recruits Biscuit for the royal guard.',
    ],
  ],
  [
    'hanzo',
    'kurapika',
    ['Recruteur', 'Recruiter'],
    ['Allié', 'Ally'],
    ['Kurapika propose à Hanzo une mission de protection.', 'Kurapika offers Hanzo a guard post.'],
  ],
  [
    'biscuit-krueger',
    'hanzo',
    ['Coéquipier', 'Teammate'],
    ['Coéquipière', 'Teammate'],
    ['Ils protègent le prince Marayam.', 'They protect Prince Marayam.'],
  ],
  [
    'melody',
    'leorio-paradinight',
    ['Allié', 'Ally'],
    ['Alliée', 'Ally'],
    ['Ils ont aidé Kurapika à York Shin.', 'They helped Kurapika in Yorknew.'],
  ],
  [
    'prince-tserriednich',
    'prince-benjamin',
    ['Frère aîné', 'Older brother'],
    ['Frère cadet', 'Younger brother'],
    ['Les deux princes sont les fils de la reine Unma.', 'The two princes are sons of Queen Unma.'],
  ],
  [
    'prince-benjamin',
    'prince-woble',
    ['Demi-sœur', 'Half sister'],
    ['Demi-frère', 'Half brother'],
    ['Le roi Nasubi est leur père.', 'Both are children of King Nasubi.'],
  ],
  [
    'cheadle-yorkshire',
    'kurapika',
    ['Zodiaque', 'Zodiac'],
    ['Présidente', 'Chair'],
    ['Ils siègent ensemble parmi les Zodiaques.', 'Both serve as Zodiacs.'],
  ],
]

export function connections(locale: Locale, people: Card[]) {
  const visible = new Set(people.map((p) => p.id))
  const lang = locale === 'fr' ? 0 : 1
  return edges
    .filter(([from, to]) => visible.has(from) && visible.has(to))
    .map(([from, to, forward, reverse, note]) => ({
      from,
      to,
      forward: forward[lang],
      reverse: reverse[lang],
      note: note[lang],
    }))
}
