import { pallbearers } from './symbiosisPhases'
import type { Step } from './scenePositions'

// Hunterpedia, chapter synopses. Add only named bodies witnessed in the same scene.
// Kacho's body in the rotunda is separate from Without You in the Justice Bureau.
export const witnesses: Record<string, string[]> = {
  '359.0': ['kakin-announcer'],
  '366.3': ['loberry'],
  '370.1': ['sakata'],
  '370.2': ['yuri', 'sakata'],
  '376.4': ['sakata'],
  '371.0': ['sakata', 'hashito'],
  '380.1': ['tsudonke', 'feitan-portor'],
  '380.14': ['botobai-gigante', 'mizuri'],
  '381.2': ['koroabde'],
  '382.5': ['gantai', 'tamazo'],
  '383.0': ['gantai', 'tamazo'],
  '383.1': ['keeney'],
  '406.2': pallbearers,
  '386.2': [
    'anesuto',
    'deruboro',
    'furichosefu',
    'gihoruto',
    'guerimori',
    'kontasutin',
    'kobihi',
    'naikeru',
    'reuen',
    'nikoraurusu',
    'tagenpaku',
  ],
  '386.3': [
    'rice',
    'basho',
    'kanjidol',
    'prince-luzurus',
    'bharate',
    'famule',
    'javietti',
    'ridge',
  ],
  '390.3': ['perigord'],
  '390.4': ['perigord', 'bille'],
  '392.2': ['vic'],
  '393.3': ['connelly'],
  '394.0': ['hinrigh-biganduffno', 'keni-wang'],
  '404.0': ['tenftory', 'coventoba'],
  // All three hear the transmitter demonstration before the two crossings.
  '398.2': ['phinks-magcub', 'feitan-portor'],
  '398.1': ['hinrigh-biganduffno', 'feitan-portor', 'nobunaga-hazama'],
  '399.0': ['perigord', 'gelato', 'orarge', 'chiffon-toto', 'montblanc-toto'],
  '402.0': ['peuckert', 'steiner'],
  '405.3': ['keni-wang', 'tajao'],
  '405.4': ['daemon', 'quorolle', 'tevelares'],
  '411.4': ['sarahell', 'bill', 'shimanu', 'queen-oito', 'oito-nephew-fake-woble'],
  '412.0': ['sarahell'],
  '413.0': ['prince-kacho', 'prince-momoze', 'prince-salesale'],
  '412.1': ['sakata'],
  '415.1': ['sakata'],
  '415.5': ['longhi', 'maor', 'mizaurouno', 'momiita', 'beeta', 'pitakusu', 'ryubihhi'],
  '416.3': ['butch', 'furykov'],
  '418.3': ['salkov', 'theta'],
}

// Bodies located independently of the projection or projectile in the scene.
export const remoteBodies: Partial<Record<string, Step>> = {
  '413.1': {
    people: ['prince-benjamin'],
    place: 'tier-1-royal-residential-sector-room-1001',
    kind: 'deduction',
    detail:
      'Benjamin donne ses ordres pendant le tir. La continuité avec la scène suivante le situe en 1001, sans établir que la flèche le touche.',
  },
  '368.1': {
    people: ['tuffdy'],

    place: 'tier-1-royal-residential-sector',
    kind: 'deduction',
    revealedAtChapter: 372,
    detail:
      'Le double atteint le lit de Momoze. Le corps de Tuffdy se trouve à 20 m au plus de ce lit, dans le secteur royal.',
  },
  '372.0': {
    people: ['hanzo'],
    place: 'tier-1-royal-residential-sector-room-1013',
    kind: 'deduction',
    detail:
      'Hanzo laisse son corps au repos sous la garde de Biscuit en 1013. Seul son double interroge Tuffdy.',
  },
}
