export interface Stage {
  people: string[]
  place: string | null
  detail: string
  source: string
  moving?: string[]
  after?: boolean
}
const royal = 'tier-1-royal-residential-sector'
const twins = ['prince-fugetsu', 'prince-kacho']
const infiltrators = ['hinrigh-biganduffno', 'nobunaga-hazama']
const spiders = ['nobunaga-hazama', 'phinks-magcub', 'feitan-portor']
const fourth = ['prince-tserriednich']

// Ordered details around the anchor. They do not inherit its exact clock reading.
export const stages: Record<string, Stage[]> = {
  'ch-377-the-phantom-troupe-divides-the-search-for-hisoka': [
    {
      people: ['chrollo-lucilfer', 'shizuku-murasaki', 'bonolenov-ndongo'],
      place: 'tier-5-standard-cabins',
      detail: 'Le groupe de Chrollo quitte le réfectoire',
      source: 'scene-377-2',
      after: true,
      moving: ['chrollo-lucilfer', 'shizuku-murasaki', 'bonolenov-ndongo'],
    },
  ],
  'ch-381-predator-devours-sale-sale-s-guardian-spirit-beast': [
    {
      people: ['prince-fugetsu', 'mizaistom-nana'],
      place: 'tier-3-central-police-station',
      detail: 'Interrogatoire au commissariat, le catalogue indique 13 h 44 pour les deux scènes',
      source: 'day5-fugetsu-disappearance-review',
    },
    {
      people: ['prince-fugetsu', 'prince-kacho', 'melody', 'kaiser', 'keeney'],
      place: 'tier-2-vip-witness-protection-area',
      detail: 'Protection décidée ensuite, horaire du transfert incertain',
      source: 'day5-fugetsu-protection-interview',
    },
  ],
  'ch-386-shikaku-s-occupied-body-dies-outside-room-1007': [
    {
      people: ['prince-halkenburg', 'shikaku'],
      place: royal + '-room-1009',
      detail: 'Sumidori occupe le corps de Shikaku',
      source: 'day9-shikaku-body-review',
    },
    {
      people: ['prince-benjamin', 'balsamilco-might', 'vict'],
      place: royal + '-room-1001',
      detail: 'Réaction à la mort de Shikaku',
      source: 'day9-benjamin-response',
      after: true,
    },
  ],
  'ch-393-bonolenov-kills-lynch': [
    {
      people: ['bonolenov-ndongo'],
      place: 'tier-3-cineplex',
      detail: 'Bonolenov attend au cinéma sous une fausse apparence',
      source: 'day10-bonolenov-cineplex-wait',
      after: true,
    },
  ],
  'ch-382-halkenburg-commits-to-the-succession-contest': [
    {
      people: ['prince-halkenburg', 'shikaku'],
      place: royal,
      detail: 'Sortie de l’audience royale',
      source: 'day8-halkenburg-first-arrow',
      after: true,
      moving: ['prince-halkenburg'],
    },
    {
      people: ['prince-halkenburg', 'shikaku', 'sumidori'],
      place: royal + '-room-1009',
      detail: 'Flèche de Halkenburg dans la 1009',
      source: 'day8-halkenburg-first-arrow',
      after: true,
    },
  ],
  'ch-385-theta-shoots-tserriednich-during-zetsu': [
    {
      people: ['salkov', 'danjin'],
      place: royal + '-room-1004',
      detail: 'Entrée des gardes après le tir',
      source: 'day8-1935-room1004-guards-enter',
      after: true,
      moving: ['salkov', 'danjin'],
    },
    {
      people: ['theta', 'salkov', 'danjin'],
      place: royal + '-room-1004',
      detail: 'Du salon à l’antichambre des gardes',
      source: 'day8-theta-debrief',
      after: true,
      moving: ['theta', 'salkov', 'danjin'],
    },
  ],
  'ch-390-xi-yu-clashes-with-heil-ly-on-tier-3': [
    {
      people: ['hinrigh-biganduffno', 'lynch-fullbokko', 'zakuro-custard', 'onior-longbao'],
      place: 'tier-4-xi-yu-family-office',
      detail: 'Ordres de recherche au bureau des Xi-Yu',
      source: 'day10-xi-yu-search-orders',
    },
    {
      people: ['hinrigh-biganduffno', 'lynch-fullbokko', 'zakuro-custard'],
      place: 'tier-3',
      detail: 'Arrivée dans le passage public',
      source: 'day10-xi-yu-tier3-search',
      moving: ['hinrigh-biganduffno', 'lynch-fullbokko', 'zakuro-custard'],
    },
  ],
  'ch-417-balsamilco-and-coventoba-are-held-under-surveillance': [
    {
      people: ['balsamilco-might', 'yushohi', 'chiyamasi'],
      place: royal + '-room-1009',
      detail: 'Découverte du corps inconscient de Balsamilco',
      source: 'scene-417-2',
    },
  ],
  'ch-373-camilla-resurrects-after-musse-kills-her': [
    {
      people: ['prince-camilla', 'musse'],
      place: royal + '-room-1002',
      detail: 'Camilla annonce son départ à Musse',
      source: 'Livres · t. 36, p. 45',
    },
  ],
  'ch-374-fugetsu-s-magical-worm-opens': [
    {
      people: twins,
      place: royal + '-room-1010',
      detail: 'Fugetsu rejoint Kacho après le réveil de 1 h 27',
      source: 'scene-374-3',
      moving: ['prince-fugetsu'],
      after: true,
    },
  ],
  'ch-380-fugetsu-emerges-alone-on-tier-3': [
    {
      people: ['prince-fugetsu', 'mizaistom-nana', 'mizuri', 'illumi', 'kalluto-zoldyck'],
      place: 'tier-3-observation-deck',
      detail: 'Rencontre sur la terrasse après 10 h',
      source: 'scene-380-14',
      after: true,
    },
  ],
  'ch-383-kacho-and-fugetsu-attempt-to-escape': [
    {
      people: twins,
      place: royal,
      detail: 'Couloir de secours',
      source: 'day8-twins-run-to-lifeboats',
      moving: twins,
    },
    {
      people: twins,
      place: null,
      detail: 'Canot hors du navire',
      source: 'day8-lifeboat-boundary-attack',
      moving: twins,
      after: true,
    },
  ],
  'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale': [
    {
      people: ['prince-fugetsu'],
      place: 'black-whale-1',
      detail: 'Retour avec la réplique de Kacho',
      source: 'day8-without-you-return',
      moving: ['prince-fugetsu'],
      after: true,
    },
  ],
  'ch-394-the-room-3101-trap-claims-tassi': [
    {
      people: ['tassi'],
      place: 'tier-2-heilly-secret-hideout',
      detail: 'Transfert dans la salle de traitement',
      source: 'day10-tassi-heilly-transfer',
      moving: ['tassi'],
      after: true,
    },
  ],
  'ch-398-the-heil-ly-hideout-is-traced-to-tier-2': [
    {
      people: infiltrators,
      place: 'tier-2-heilly-secret-hideout',
      detail: 'Entrée dans la cachette, étage identifié au ch. 400',
      source: 'day10-hinrigh-nobunaga-heilly-entry',
      moving: infiltrators,
      after: true,
    },
  ],
  'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout': [
    {
      people: infiltrators,
      place: 'tier-3-residential-room-3101',
      detail: 'Expulsion de Nobunaga puis retour de Hinrigh',
      source: 'day10-yokotani-expulsion',
      moving: infiltrators,
      after: true,
    },
  ],
  'ch-400-the-phantom-troupe-confirms-the-hideout-is-on-tier-2': [
    {
      people: spiders,
      place: 'tier-4',
      detail: 'Comparaison du signal au niveau 4',
      source: 'day10-transmitter-triangulation',
      moving: spiders,
      after: true,
    },
    {
      people: ['kaiser', 'melody'],
      place: 'tier-2-ministry-of-justice',
      detail: 'Entretien en présence de la réplique de Kacho',
      source: 'day10-justice-room1010-conference',
      after: true,
    },
    {
      people: ['prince-fugetsu'],
      place: 'tier-2-vip-witness-protection-area',
      detail: 'Repos sous protection judiciaire',
      source: 'day10-fugetsu-witness-suite',
      after: true,
    },
    {
      people: ['melody', 'prince-fugetsu'],
      place: 'tier-2-ministry-of-justice',
      detail: 'Croisement des escortes dans le couloir judiciaire, niveau probable',
      source: 'day10-fugetsu-room1014-visit',
      after: true,
      moving: ['melody', 'prince-fugetsu'],
    },
  ],
  'ch-418-tserriednich-leaves-room-1004-through-route-a': [
    {
      people: fourth,
      place: null,
      detail: 'Départ vers la voie A, arrivée non établie',
      source: 'scene-418-3',
      moving: fourth,
      after: true,
    },
  ],
  'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck': [
    {
      people: fourth,
      place: 'tier-1',
      detail: 'Escalier de secours du casino',
      source: 'scene-420-3',
      moving: fourth,
    },
  ],
}
