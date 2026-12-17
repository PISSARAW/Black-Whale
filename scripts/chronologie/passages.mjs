import { laterPassages } from './later-passages.mjs'
import assert from 'node:assert/strict'

// Scope frozen before this pass. Retain the old range even if it was a simulation.
export function passages(rows) {
  const get = (id) => rows.get(id),
    time = (id) => get(id).model ?? get(id),
    h = (a, b = 0) => 3600 * a + 60 * b
  const batch = [...rows.values()].filter((r) => time(r.id).hi - time(r.id).lo > 3600)
  assert.equal(batch.length, 59)
  function note(id, pages, text) {
    const r = get(id),
      m = time(id)
    assert(batch.includes(r) && !r.passage, id)
    r.passage = { pages, text, previous: [m.lo, m.hi] }
    return r
  }
  function model(id, [lo, hi], { anchor, detail }) {
    const r = get(id),
      old = time(id)
    const m = { lo: Math.max(old.lo, lo), hi: Math.min(old.hi, hi), anchor, steps: [detail] }
    assert(m.lo <= m.hi, id)
    r.model = m
    r.audit.kind = 'scenario'
    r.audit.example = Math.floor((m.lo + m.hi) / 2)
    return m
  }
  function clock(id) {
    const r = get(id),
      m = r.model
    r.reading.clock = r.reading.offsets.map(([l, u, , b]) => [
      m.lo + Math.floor(l),
      m.hi + Math.ceil(u + b),
    ])
  }
  function mark(id, index, what) {
    const r = get(id),
      [lo, hi, , duration] = r.reading.offsets[index]
    r.passage.cue = [what, Math.floor(lo), Math.ceil(hi + duration)]
  }
  note(
    '362.2',
    '35 · 40–43',
    'Le DJ et le cri du prince suivent les réactions de Luzurus et Tyson à la radio. La musique ne s’interrompt pas. Le plan du ch. 366 prouve seulement que la fête continue à 16 h.',
  )
  note(
    '362.4',
    '35 · 42–43',
    'Le prince est déjà dans la 1009 quand il voit les corps. La proximité des deux plans ne mesure aucun trajet entre 1008 et 1009. Le réveil de 16 h permet de tester une immobilisation de deux heures ou plus.',
  )
  const panorama =
    'Si les plans des suites 1007 à 1009 appartiennent au même tour des chambres que la réaction à la radio et le bilan de 14 h. Les changements de suite sont des coupes. Si le montage réunit des heures distinctes, conserver la plage antérieure.'
  model('362.2', [time('362.1').lo, time('362.1').hi], {
    anchor: 'Même séquence que Tyson et Luzurus',
    detail: panorama,
  })
  model('362.4', [time('362.3').lo, h(14)], {
    anchor: 'Appel radio en 1004 et réveil en 1009',
    detail: panorama + ' On conserve ici les deux heures minimales supposées avant le réveil.',
  })
  for (const id of ['362.2', '362.4']) clock(id)
  note(
    '368.4',
    '35 · 160–167',
    'En 1014, Bill connaît déjà les réponses des princes au moment du malaise. En 1004, Tserriednich cite un appel passé. Le son de son aura accompagne sa question, sans nouvelle sonnerie.',
  )
  model('368.4', [time('368.0').lo, time('368.3').hi + get('368.2').reading.max], {
    anchor: 'Alerte de Momoze et malaise de 21 h',
    detail:
      'Si la question tombe pendant le bilan des appels après l’alerte, ou pendant le bref échange Hanzo–Biscuit monté après la chute. Leur dialogue de 115 s au plus sert de marge, sans prouver la simultanéité. Une question tardive reste possible.',
  })
  clock('368.4')
  note(
    '371.1',
    '36 · 17–19',
    'À la fin de la négociation, on passe du défi aux hommes déjà vaincus. Le temps de combat manque. La position de Franklin au réfectoire deux jours après ne mesure pas son attente.',
  )
  mark('371.1', 9, 'Passage à l’interrogatoire, hors durée du combat')
  note(
    '371.2',
    '36 · 23–25',
    'Le cercueil est déjà en place lorsque les condoléances commencent. La défaite des hommes de Buor ne déclenche pas l’hommage. Aucun transport du corps ne relie Nasubi à l’enquête de Hanzo.',
  )
  mark('371.2', 3, 'Recueillement de Nasubi')
  note(
    '373.0',
    '36 · 45–50',
    'L’ouverture de la porte lance la sommation enregistrée par Musse. La réaction des autres gardes est simultanée à la chute. Leur arrivée ne peut servir de seconde durée de course.',
  )
  mark('373.0', get('373.0').reading.lines.length - 4, 'Impact à la tête')
  note(
    '373.1',
    '36 · 50–54',
    'La capture de Musse et le retour de Camilla précèdent les premiers témoins. Le redressement visible borne la disparition de Musse. La transmission du pouvoir à Benjamin n’a pas d’heure indépendante.',
  )
  mark('373.1', get('373.1').reading.lines.length - 4, 'Camilla se redresse')
  note(
    '373.2',
    '36 · 55–57',
    'Le plan des suites du tome 35, p. 50–51 dans Livres, montre les appartements 1 et 2 face à face. Le passage dans le couloir est unique. Depuis l’ouverture en 1002, ajouter ' +
      get('373.2').audit.offset.lo +
      '–' +
      get('373.2').audit.offset.hi +
      ' s avant la réaction des gardes, puis 41–177 s jusqu’au contrôle opposé.',
  )
  mark('373.2', 8, 'Marche vers la 1001')
  note(
    '375.0',
    '36 · 89',
    'Le groupe est déjà rangé dans la 1006 au salut. Les acclamations répondent à la lecture. Ni l’arrivée des gardes ni la prise de service d’Izunavi ne sont visibles. La relève du J10 ne permet pas de fixer celle du J3.',
  )
  mark('375.0', 3, 'Acclamations des gardes')
  note(
    '377.0',
    '36 · 131–132',
    'L’entretien privé de Keeney avec Melody a lieu après le signal de Kacho et avant la coupe au réfectoire. Les sœurs ne refont pas leur traversée de 1 h 27. Le délai jusqu’à la répétition est inconnu.',
  )
  mark('377.0', 5, 'Consigne de la main')
  note(
    '377.1',
    '36 · 132–139',
    'Le plan des tables assure la continuité jusqu’à la répartition des recherches. Les couverts ne renseignent pas sur le service. Franklin peut rester sur place tandis que les groupes partent.',
  )
  note(
    '377.2',
    '36 · 143–145',
    'Shizuku et Bonolenov rejoignent Chrollo dans le passage. Le regroupement peut intervenir 3 min 22 à 5 min 48 après le début du relevé de réunion. Le plan du J4 n’indique pas quand ils commencent à chercher.',
  )
  note(
    '378.0',
    '36 · 154–157',
    'Vingt-deux portraits entourent Morena. Un contact est dessiné sous deux angles, il en reste 21 à simuler. Le total de 22 inclut déjà la première personne. Les crimes de Luini restent hors champ.',
  )
  model('378.0', [0, time('378.1').hi - get('378.0').reading.min], {
    anchor: 'Avant le premier usage observé dans l’entrepôt',
    detail:
      'Si tout le groupe reçoit le don avant dispersion le même jour. Le temps des crimes inconnus ne peut que repousser le début vers le passé.',
  })
  note(
    '382.0',
    '37 · 34–35',
    'Ne pas synchroniser le coup au contrôle avec l’interception dans le salon. L’arme tournée ensuite vers le prince fournit encore un troisième geste, sans lien avec le tir de Nen contre Shikaku.',
  )
  note(
    '382.1',
    '37 · 34–35',
    'Nasubi répond entre les deux tirs du salon. La durée du débat reste incluse avant le retour aux gardes. La perception de Kurapika concerne l’aura collective, pas la balle arrêtée ici.',
  )
  note(
    '382.2',
    '37 · 38–39',
    'L’appel qui reste sans réponse encadre un retour sur les consignes. Décompter les images de l’approche une seule fois. La perte du contact est compatible avec le changement d’occupant du corps.',
  )
  note(
    '382.3',
    '37 · 40–42',
    'La formation précède la flèche. Le salut dans le corps emprunté vient après la chute de Sumidori. La narration sur les règles ne retarde ni le salut ni la perception en 1014.',
  )
  mark('382.3', get('382.3').reading.lines.length - 1, 'Salut dans le corps de Shikaku')
  note(
    '382.6',
    '37 · 42–43',
    'Kurapika pense à consigner la date et l’heure. Aucune valeur ni montre n’apparaît. Les élèves ne lui répondent pas. Retrait de 45 mots comptés comme une annonce. La perception reste synchronisée avec 382.3.',
  )
  note(
    '382.4',
    '37 · 44–45',
    'La page du lit se termine sur le ciel étoilé. Le cartouche de 20 h appartient au banquet sur la page suivante. Le rapprochement borne une lecture possible du soir, sans dater le décès par le début du spectacle.',
  )
  model('382.4', [h(18), time('382.5').lo], {
    anchor: 'J8 · scène nocturne avant le banquet',
    detail:
      'Si le plan extérieur prolonge la scène de la 1008 et si le montage est chronologique. 18 h est une convention de soirée, le coucher du soleil est inconnu. La lecture au J6 reste possible.',
  })
  note(
    '386.1',
    '37 · 106–107',
    'Le cartouche situe le Bureau au niveau 2, au J9. Kaiser a reçu des demandes depuis le récital, mais la boisson servie ne prouve pas un petit déjeuner. Le retour en 1009 ne donne pas une heure commune.',
  )
  mark('386.1', 5, 'Question sur les deux sœurs et réponse de Kaiser')
  const lesson = time('386.6'),
    speech = get('386.6').reading
  const training = note(
    '386.7',
    '37 · 118–123',
    'Furykov et Babimyna évoquent Rihan et Tubeppa en 1014 après les consignes de Kurapika. En 1004, Salkov écoute Tserriednich. Le seuil d’une seconde est un objectif futur. Les deux salles ne partagent aucune horloge visible.',
  )
  training.passage.other = [
    '1014 · début possible de l’aparté de Furykov et Babimyna si les consignes précèdent immédiatement',
    lesson.lo + speech.min,
    lesson.hi + speech.max,
  ]
  training.passage.source = 'https://hunterxhunter.fandom.com/wiki/Chapter_386'
  note(
    '389.3',
    '37 · 173–174',
    'Les lumières et la réaction collective ne suivent pas le début de la garde à la seconde. La lecture de Giuliano a déjà commencé. L’échange avec Izunavi fournit la durée minimale avant la surprise.',
  )
  mark('389.3', 8, 'Surprise au salon')
  note(
    '389.4',
    '37 · 180–183',
    'La garde attend encore l’autorisation de rejoindre une éventuelle deuxième session. Son raisonnement suppose que la première formation est assez avancée. La coupe au rapport de Tenftory ne date pas la réunion de la 1002.',
  )
  mark('389.4', 12, 'Question sur l’accès à Woble')
  laterPassages({ note, get, model, clock, mark, rows, time, h, batch, assert, afterSignal })
}

export function afterSignal(rows) {
  const get = (id) => rows.get(id),
    time = (id) => get(id).model ?? get(id)
  // The intervals below are one-sided. No upper bound on the loss of consciousness.
  const wake = time('392.1').lo + get('392.1').reading.min
  const meet = Math.max(
    time('391.0').lo + get('391.0').reading.min,
    wake + get('393.1').audit.offset.lo,
  )
  const join = get('393.3').reading.offsets[5]
  const patrol = meet + get('393.1').reading.min - Math.ceil(join[1] + join[3])
  return [
    ['393.0', wake],
    ['393.1', meet],
    ['393.3', patrol],
    ['394.0', patrol + get('394.0').audit.offset.lo],
    ['394.1', patrol + get('394.1').audit.offset.lo],
  ]
}
