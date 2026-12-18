import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'

const chronology =
  'https://voraciousdrake.wordpress.com/2024/10/30/the-unofficial-complete-timeline-of-occurrences-in-the-blackwhales-royal-expedition/'
export function anchors(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter((r) => r.interval)
  assert.equal(batch.length, 32)
  function inspect(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.anchorCheck && m.hi - m.lo > 3600, id)
    r.anchorCheck = { source, text, previous: [m.lo, m.hi] }
    return r
  }
  function cite(r, url) {
    if (!r.recheck.sources.includes(url)) r.recheck.sources.push(url)
  }
  const access = inspect(
    '371.1',
    'T. 36 · ch. 371',
    'Le prix est demandé avant que la Brigade ne soit identifiée. Reprendre le dernier échange avant le combat et le premier après la coupe donne deux durées séparées. Toute estimation continue doit encore ajouter la durée du combat.',
  )
  const sum = (r, i, [j, k]) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0)
  const span = (r, i, j) => [Math.floor(sum(r, i, [j, 2])), Math.ceil(sum(r, i, [j, 3]))]
  access.anchorCheck.parts = [
    ['Du tarif à la dernière réplique avant la coupe', ...span(access, 0, 9)],
    ['Après la coupe, interrogation comprise', ...span(access, 9)],
  ]
  inspect(
    '371.2',
    'T. 36 · ch. 371',
    'Le dépôt du corps est déjà achevé au premier plan. Une datation par le décès en 1012 nécessiterait le délai de constat puis celui du transport. Aucun des témoins du couloir du niveau 5 ne fournit ce raccord.',
  )
  const first = inspect(
    '373.0',
    'T. 36 · ch. 373',
    'La première salve, en 1002, est le repère commun le plus court. Pour dater la suite depuis le tir, il faut retrancher les avertissements précédents. La mort de Musse ne survient pas à la première détonation.',
  )
  const cat = inspect(
    '373.1',
    'T. 36 · ch. 373',
    'Musse vérifie le corps avant la saisie. Si Benjamin hérite du pouvoir à la mort de Musse, il faut situer cet héritage dans la séquence du chat, avant la reprise de parole de Camilla. Le dessin ne chronomètre pas la transmission.',
  )
  const salon = inspect(
    '373.2',
    'T. 36 · ch. 373',
    'La salve au poste, le passage de la porte et la salve du salon constituent trois repères successifs. Le chemin entre les deux appartements est déjà inclus. Les durées ci-dessous partent de la salve de Musse, sans ajouter le délai du rapport une seconde fois.',
  )
  const tail = span(first, 14),
    revival = span(cat, 0)
  const after = (label, partial, includeCat = true) => [
    label,
    ...partial.map((s, k) => s + tail[k] + (includeCat ? revival[k] : 0)),
  ]
  first.anchorCheck.parts = [['Chute de Camilla depuis la salve', ...tail]]
  cat.anchorCheck.parts = [
    after('Saisie de Musse depuis la salve', span(cat, 0, 7), false),
    after('Fin du réveil depuis la salve', [0, 0]),
  ]
  salon.anchorCheck.parts = [
    after('Tirs au poste depuis la salve de Musse', span(salon, 0, 15)),
    after('Tirs du salon depuis la salve de Musse', span(salon, 0, 27)),
  ]
  inspect(
    '375.0',
    'T. 36 · ch. 375',
    'La réunion du matin rassemble les gardes de Tyson. Le cours de la 1014 impose une heure de sortie à Belerainte en 1013. Pour transférer cette contrainte au salut de Tyson, il faudrait qu’un des participants quitte la 1006 pour ce cours.',
  )
  const music = inspect(
    '377.0',
    'T. 36 · p. 127–131',
    'Le dîner est celui du projet de concert. La demande à la reine se déroule devant les verres, puis Melody discute du pouvoir de Fugetsu à l’écart. Le retour sur les verres illustre leur raisonnement et ne confirme pas une seconde répétition.',
  )
  music.anchorCheck.parts = [
    ['De la proposition à la fin de la réponse de Melody', ...span(music, 0, 9)],
    ['Discussion à part, attente exclue', ...span(music, 10)],
  ]
  const group = inspect(
    '377.1',
    'T. 36 · p. 140–142',
    'La Brigade marche déjà quand Chrollo autorise les recherches individuelles. Les portraits ne sont pas dix départs successifs. Variante si les hommes du clan se rapprochent pendant la présentation d’Illumi et si la sortie se fait pendant les consignes.',
  )
  const trio = inspect(
    '377.2',
    'T. 36 · p. 143–146',
    'Dans cette variante continue, les trois reprennent la parole dès la fin des consignes. Leur marche recouvre le dialogue. La variante longue du ch. 405 remplace la consigne brève seulement si le souvenir appartient à cette marche.',
  )
  const walk = [2, 3].map((k, i) =>
    (i ? Math.ceil : Math.floor)(sum(group, 0, [4, k]) + sum(group, 5, [16, k])),
  )
  group.anchorCheck.parts = [
    ['Fin de la consigne depuis la réunion, mouvements simultanés', ...walk],
  ]
  trio.anchorCheck.parts = [
    [
      'Fin du dialogue depuis la réunion, version courte',
      walk[0] + trio.reading.min,
      walk[1] + trio.reading.max,
    ],
    ['Avec le souvenir développé', ...trio.interval.variant.map((v, i) => v + walk[i])],
  ]
  const gift = inspect(
    '378.0',
    'T. 36 · folios 153–154',
    'Même coiffure, mêmes attaches et même prise du visage. Le plan large prolonge le baiser du gros plan. Un seul bénéficiaire est identifiable en action. La durée du groupe suppose 21 passages supplémentaires. Le plan du navire ne date pas la sortie de Luini.',
  )
  gift.anchorCheck.parts = [
    ['Fin du premier contact depuis les remerciements', ...span(gift, 0, 4)],
    ['File restante si les 21 autres passent à la suite', ...span(gift, 5, 6)],
  ]
  const morning = [
    [
      '382.0',
      '26–30',
      'Les gardes évoquent ses visites chaque matin. Si celle-ci suit la même habitude, le contrôle précède midi. La régularité des visites ne donne pas une heure fixe.',
    ],
    [
      '382.1',
      '30–36',
      'Les objets sur la cheminée ne donnent aucune heure lisible. Le premier blocage suit le contrôle de 73 à 135 s. La sortie du salon peut donc avoir lieu après midi.',
    ],
    [
      '382.2',
      '37–38',
      'Shikaku situe son assoupissement au moment où le prince est sorti. Son réveil et sa radio peuvent recouvrir l’audience. Le calcul conserve le retour direct de 1 à 15 min sans ajouter la radio comme une nouvelle étape.',
    ],
    [
      '382.3',
      '38–42',
      'Le tir suit la confrontation de 6 à 34 s. Le salut provient du corps de Shikaku après le transfert. Le test du J9 vient ensuite, après une observation de durée inconnue.',
    ],
    [
      '382.6',
      '42–43 et 117–118',
      'Les élèves sont encore debout lors des deux secousses montrées en 1014. Au J9 le verre apparaît ensuite. Rien ne prouve que les exercices étaient à la même minute les deux jours. La perception est placée de six secondes avant la flèche à une seconde après son départ.',
    ],
  ]
  const bounds = new Map()
  for (const [id, pages, text] of morning) {
    const r = inspect(id, 'T. 37 · p. ' + pages, text)
    cite(r, chronology)
    bounds.set(id, { day: r.day, lo: r.model.lo, hi: r.model.hi, why: '' })
  }
  bounds.get('382.0').hi = 12 * 3600 - 1
  propagate(bounds, [
    ['382.0', '382.1', 73, 135],
    ['382.1', '382.2', 62 + 60, 103 + 900],
    ['382.2', '382.3', 6, 34],
    ['382.3', '382.6', -6, 1],
  ])
  for (const [id, { lo, hi }] of bounds) {
    const r = get(id)
    Object.assign(r.model, { lo, hi })
    r.model.steps.push(
      'Visite commencée le matin, midi exclu au contrôle seulement. Perception pendant la formation ou à l’impact. Jour du catalogue conservé, J6 également proposé. Sans ces conditions, voir la plage précédente.',
    )
  }
  const bedside = inspect(
    '382.4',
    'T. 37 · p. 44–45',
    'L’appel téléphonique est séparé du premier plan du banquet par le ciel et les préparatifs. Une interprétation place cette nuit au J6 après la relève du J5. L’absence au banquet du J8 est compatible avec les deux jours et ne tranche pas.',
  )
  cite(bedside, chronology)
  inspect(
    '386.1',
    'T. 37 · p. 105–106',
    'Kaiser demande un récit à Melody. Ce premier échange peut précéder la nouvelle discussion du J10 (400.1) de plusieurs heures. Même en enchaînant immédiatement le salut et la réponse, les 54 à 85 s ne couvrent ni l’attente avant l’entrée ni le délai avant leur entretien suivant.',
  )
  inspect(
    '386.7',
    'T. 37 · p. 122–124',
    'Démarrer le chronomètre sur la demande du prince confond le temps de préparation du Zetsu et l’heure du jour. À 8 h au J11 (402), Salkov suit déjà les progrès du prince. Le nombre de séances et les pauses depuis la première demande restent inconnus.',
  )
  inspect(
    '389.3',
    'T. 37 · p. 172–174 et T. 36 · folio 31',
    'À 10 h 01, Hanzo et Biscuit terminent leur garde. Giuliano prend la sienne. Pour dater son entrée à 10 h 01, il faudrait des relèves synchrones entre les suites, plusieurs jours plus tard. Ni le signal d’Izunavi ni les pétarades ne permettent de choisir entre les horaires testés.',
  )
  inspect(
    '389.4',
    'T. 37 · p. 177–182',
    'Le plan de Moswana et Camilla sous surveillance précède le rappel du passé des gardes puis leur réunion en 1002. Les deux semaines et trois mois comparés par Umanma sont des durées hypothétiques de malédiction. Les soustraire à la réunion ne distingue pas J9 de J10.',
  )
  const tour = inspect(
    '402.0',
    'Ch. 402–403',
    'La remise à Butch précède le retour constaté à 8 h 50. En retranchant la remise de ce dernier repère, on obtient le temps disponible pour les autres portes et le retour, attente comprise. Il ne faut pas attribuer ce temps aux visites précédant la 1001.',
  )
  const [early, late] = tour.interval.handover
  tour.anchorCheck.parts = [['Temps disponible de la remise à 8 h 50', 31800 - late, 31800 - early]]
  const coins = inspect(
    '404.0',
    'Ch. 402–404 · niveau 1, 1014 → 1003',
    'Zhang Lei en compte sept en main et trois données. Kurapika ajoute la première, gardée en secret par Coventoba. Si le décompte est complet et la production quotidienne depuis le J1, la onzième situe l’inventaire après l’émission de 13 h au J11. Le rapport de Tenftory en 1003 à 13 h 30 au J10 sert de comparaison pour tester une réaction rapide. Rien ne garantit le même rythme le lendemain.',
  )
  cite(coins, 'https://voraciousdrake.wordpress.com/2024/10/20/hxh-403-results/')
  const words = [37, 23, 26, 50, 12, 1, 25, 16, 22, 12, 1, 8, 3].reduce((a, b) => a + b, 0)
  const parts = (coins.anchorCheck.parts = [
    [
      words + ' mots anglais avant l’ordre d’appeler, pensées exclues',
      Math.floor(words / 3),
      Math.ceil(words / 2),
    ],
    ['Appel et préparation immédiate supposés', 30, 300],
    ['Trajet avec Oito et Woble et accueil, durée supposée', 120, 1200],
  ])
  const visit = (minutes) =>
    [1, 2].map((k) =>
      parts.reduce((s, p) => s + p[k], 13 * 3600 + (k === 2 ? minutes * 60 + 59 : 0)),
    )
  const [lo, hi] = visit(30)
  coins.model = {
    lo,
    hi,
    anchor: 'Inventaire commencé entre 13 h et 13 h 30 incluses au J11',
    steps: [
      'Visite sans rendez-vous différé. La minute proposée est le milieu du scénario, sans valeur préférentielle. Un report de l’appel annule la borne haute.',
    ],
  }
  Object.assign(coins.audit, { kind: 'scenario', example: Math.floor((lo + hi) / 2) })
  coins.anchorCheck.times = [15, 30, 45, 60].map((n) => [
    'Visite si l’inventaire commence au plus tard ' + n + ' min après l’émission (minute incluse)',
    ...visit(n),
  ])
  const death = inspect(
    '404.2',
    'Ch. 404, 413 et 417',
    'Les six heures d’incubation évoquées pour Benjamin ne mesurent pas la durée de possession de Balsamilco. Le calcul inverse devient plus étroit en fixant celle-ci à dix heures exactement. Le texte en donne une approximation, donc la marge reste active.',
  )
  death.anchorCheck.times = [
    ['Essai à dix heures strictes, non retenu', death.model.lo + 1800, death.model.hi - 1800],
  ]
  const cinema = get('393.1')
  const sight = [
    cinema.model.lo + cinema.reading.min + 120,
    cinema.model.hi + cinema.reading.max + 1800,
  ]
  for (const [id, note, delta] of [
    [
      '405.0',
      'La première demande de carte du vrai Hisoka précéderait le regard de 1 à 49 s si celui-ci tombe pendant le commentaire des spectateurs. Sa présence au casino ne date pas la sortie de son double.',
      [-49, -1],
    ],
    [
      '405.1',
      'Hinrigh remet la carte en salle 8. La caméra suit ensuite Hinrigh dehors. Bonolenov peut rester dans la salle ou attendre avant de monter. Le calcul suppose qu’il aperçoit Hisoka dès son arrivée.',
      [0, 0],
    ],
  ]) {
    const r = inspect(
      id,
      'T. 38 · p. 57–62 et ch. 405',
      note +
        ' Variante J10 de la chronologie de VoraciousDrake. Si Bonolenov part dès la fin du dialogue, compter 2 à 30 min du niveau 3 au niveau 1, contrôle compris, par analogie avec 381.1. Les accès diffèrent et le trajet est inconnu. Le scénario J12 reste distinct.',
    )
    cite(r, chronology)
    r.anchorCheck.times = [['Variante J10, départ direct', ...sight.map((n, i) => n + delta[i])]]
  }
  const hatch = inspect(
    '406.0',
    'Ch. 405–406',
    'En fixant pour essai le dialogue au bureau à la minute proposée en 405.3, on peut prolonger la marche de Tajao et Phinks. Les 274 mots jusqu’au choix comprennent les 112 premiers. On ne cumule donc pas les deux délais.',
  )
  hatch.anchorCheck.times = [
    ['Trappe', 112],
    ['Décision', 274],
  ].map(([label, n]) => [
    label,
    hatch.interval.walk[0] + Math.floor(n / 3),
    hatch.interval.walk[1] + Math.ceil(n / 2),
  ])
  inspect(
    '412.2',
    'Ch. 401 et 412',
    'Kanzai doit transmettre la demande avant l’arrivée de Cleapatro. Le juge profite d’une interruption entre deux reports d’audience. Ni le cours de 10 h ni le retour en arrière de 48 h ne datent cette interruption. Il manque le délai entre la demande et le déplacement du juge.',
  )
  inspect(
    '394.2',
    'T. 38 · p. 81–84',
    'Le dessin du tireur et du soldat au sol apparaît sur la réflexion concernant le rang des camarades. Les échanges sur le Nen se déroulent à bord. Le nombre de bulles sur ce plan ne mesure donc pas le temps entre le tir à l’école et la chute.',
  )
  inspect(
    '395.1',
    'T. 38 · p. 101–104',
    'La fuite à moto et le plan où Kuroro tient la cassette précèdent la vue de l’église. La distance parcourue par les motos ne donne pas celle de Kuroro jusqu’au lecteur. Le numéro 20 sur la cassette identifie le support, sans durée de projection.',
  )
  inspect(
    '396.0',
    'T. 38 · p. 119–122',
    'Le monstre appelle une réaction, puis les enfants répondent ensemble. Le public et les doubleurs partagent la même séance. Le temps de la menace fictive ne fournit pas un décompte réel. Les compliments après la projection ne donnent pas son heure de début.',
  )
  inspect(
    '397.0',
    'T. 38 · p. 131–134',
    'Après l’appel, les équipes se dispersent. Uvo emmène Kuroro à moto avant la recherche à pied en forêt. Seuls ces deux trajets se suivent pour eux. Additionner les recherches des autres groupes allongerait artificiellement le délai avant la découverte du sac.',
  )
  inspect(
    '397.1',
    'T. 38 · p. 139–146',
    'La pluie, la présentation du cercueil puis l’intervention de l’embaumeuse séparent la découverte et la conversation avec Uvo. Aucune durée de préparation du corps n’est indiquée. Le délai de trois ans annoncé ensuite ne date pas les obsèques.',
  )
  for (const r of batch) assert(r.anchorCheck, r.id)
}
