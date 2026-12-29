import type { Locale } from '$lib/i18n/config'
import type { Faction, Person } from './model'

// A posting and an allegiance are different facts. Date each change at disclosure.
type RecordRow = [
  number,
  string,
  string,
  'post' | 'secret' | 'disputed' | 'correction',
  string,
  string,
]
const entries: RecordRow[] = [
  [
    343,
    'kurapika',
    'f:zodiacs',
    'post',
    'Rejoint les Zodiaques comme Rat.',
    'Joins the Zodiacs as the Rat.',
  ],
  [
    343,
    'leorio-paradinight',
    'f:zodiacs',
    'post',
    'Rejoint les Zodiaques comme Sanglier.',
    'Joins the Zodiacs as the Boar.',
  ],
  [
    349,
    'saiyu',
    'p:beyond-netero',
    'disputed',
    'Kurapika et Mizaistom soupçonnent Saiyu de travailler pour Beyond.',
    'Kurapika and Mizaistom suspect Saiyu of working for Beyond.',
  ],
  [
    358,
    'kurapika',
    'f:prince-woble',
    'post',
    'La reine Oito engage Kurapika pour protéger Woble.',
    'Queen Oito hires Kurapika to protect Woble.',
  ],
  [
    358,
    'bill',
    'f:prince-woble',
    'post',
    'Affecté à la garde de Woble.',
    'Assigned to guard Woble.',
  ],
  [
    358,
    'balsamilco-might',
    'f:prince-benjamin',
    'post',
    'Coordonne les soldats privés de Benjamin.',
    'Coordinates Benjamin’s private soldiers.',
  ],
  [
    358,
    'hanzo',
    'f:prince-momoze',
    'post',
    'Première affectation auprès de Momoze, chambre 1012.',
    'Initial assignment to Momoze in room 1012.',
  ],
  [
    361,
    'hanzo',
    'f:prince-marayam',
    'post',
    'Transféré de la garde de Momoze à celle de Marayam.',
    'Transferred from Momoze’s guard to Marayam’s.',
  ],
  [
    364,
    'babimyna',
    'f:prince-woble',
    'secret',
    'Soldat de Benjamin envoyé en surveillance dans la chambre de Woble.',
    'Benjamin’s soldier posted to watch Woble’s room.',
  ],
  [
    372,
    'tuffdy',
    'p:prince-momoze',
    'secret',
    'Tuffdy, garde de Momoze, avoue à Hanzo avoir tué la princesse.',
    'Momoze’s guard Tuffdy admits to Hanzo that he killed her.',
  ],
  [
    377,
    'illumi',
    'f:phantom-troupe',
    'post',
    'Se présente comme nouveau membre de la Brigade.',
    'Introduces himself as a new Troupe member.',
  ],
  [
    377,
    'prince-kacho',
    'p:prince-fugetsu',
    'secret',
    'Les jumelles préparent leur fuite sous couvert d’un concert.',
    'The twins secretly plan to escape during a concert.',
  ],
  [
    380,
    'hinrigh-biganduffno',
    'f:mafia-xiyu',
    'post',
    'Sous-chef des Xi-Yu, il coordonne les recherches.',
    'As Xi-Yu underboss, he coordinates the search.',
  ],
  [
    384,
    'tajao',
    'f:mafia-char',
    'post',
    'Tajao intervient comme sous-chef des Cha-R.',
    'Tajao acts as the Cha-R underboss.',
  ],
  [
    399,
    'hinrigh-biganduffno',
    'p:nobunaga-hazama',
    'secret',
    'Infiltration commune de la planque des Heil-Ly.',
    'Joint infiltration of the Heil-Ly hideout.',
  ],
  [
    404,
    'prince-halkenburg',
    'p:balsamilco-might',
    'secret',
    'Halkenburg prend possession du corps de Balsamilco.',
    'Halkenburg takes over Balsamilco’s body.',
  ],
  [
    405,
    'bonolenov-ndongo',
    'p:hisoka',
    'correction',
    'L’homme pris pour Hisoka par Lynch au chapitre 392 était Bonolenov déguisé.',
    'The man Lynch took for Hisoka in chapter 392 was Bonolenov in disguise.',
  ],
  [
    407,
    'borksen',
    'p:morena-prudo',
    'secret',
    'Morena propose à Borksen de rejoindre les Heil-Ly.',
    'Morena invites Borksen to join Heil-Ly.',
  ],
  [
    410,
    'borksen',
    'f:mafia-heilly',
    'disputed',
    'Borksen répond oui sous manipulation. Son allégeance volontaire reste incertaine.',
    'Borksen says yes under manipulation. Voluntary allegiance remains uncertain.',
  ],
  [
    412,
    'queen-oito',
    'p:oito-nephew-fake-woble',
    'correction',
    'L’enfant présenté comme Woble est le neveu d’Oito.',
    'The child presented as Woble is Oito’s nephew.',
  ],
]
export function postings(locale: Locale, limit: number) {
  return entries
    .filter(([ch]) => ch <= limit)
    .map(([chapter, id, target, status, fr, en]) => ({
      chapter,
      id,
      target,
      status,
      text: locale === 'fr' ? fr : en,
    }))
    .reverse()
}

function supervisor(p?: Person, head?: Person, deputy?: Person) {
  return p === deputy ? head : (deputy ?? head)
}
export function reporting(faction: Faction, person?: Person) {
  const head = faction.members.find((p) => p.id === faction.leader)
  const deputy = faction.members.find((p) => p.deputy)
  const crew = faction.members.filter((p) => p !== head && p !== deputy)
  const leader = person === head
  const manager = leader ? undefined : supervisor(person, head, deputy)
  const leadsTeam = leader || person === deputy
  const direct = leader && deputy ? [deputy] : leadsTeam ? crew : []
  const indirect = direct[0] === deputy && direct.length ? crew : []
  const peers = leadsTeam ? [] : crew.filter((p) => p !== person)
  return { head, deputy, manager, direct, indirect, peers }
}
