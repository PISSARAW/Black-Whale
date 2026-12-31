import { crosscheckDayTen } from './crosscheck-day-ten.mjs'
import { crosscheckEarlyDays } from './crosscheck-early-days.mjs'
import assert from 'node:assert/strict'

// Second pass over the unresolved cohort of 37af087f1. All times are seconds.
// Intervals derived from travel or dialogue stay outside the reference clock.
const links = {
  402: '2024/10/13/hxh-402-letter',
  404: '2024/10/26/hxh-404-intent',
  405: '2024/11/01/hxh-405-charade',
  411: '2026/06/26/hxh-411-announcement',
  412: '2026/07/03/hxh-412-questions',
  413: '2026/07/10/hxh-413-fealty',
  418: '2026/08/21/hxh-418-supposition',
  419: '2026/08/27/hxh-419-practice',
  420: '2026/09/03/hxh-420-encounter',
  chronology:
    '2024/10/30/the-unofficial-complete-timeline-of-occurrences-in-the-blackwhales-royal-expedition',
}
function url(key) {
  if (links[key]) return 'https://voraciousdrake.wordpress.com/' + links[key] + '/'
  return 'https://hunterxhunter.fandom.com/wiki/' + (Number.isInteger(key) ? 'Chapter_' + key : key)
}
export function crosscheck(rows) {
  const h = (a, b = 0) => 3600 * a + 60 * b
  const get = (id) => {
    assert(rows.has(id), id)
    return rows.get(id)
  }
  const effective = (r) => r.model ?? r
  const cohort = [...rows.values()].filter((r) => effective(r).hi - effective(r).lo > 3600)
  assert.equal(cohort.length, 70)
  const ids = new Set(cohort.map((r) => r.id))
  function mark(id, note, ...sources) {
    const r = get(id)
    assert(ids.has(id) && !r.recheck, id)
    const { lo, hi } = effective(r)
    r.recheck = { note, previous: [lo, hi], sources: sources.map(url) }
    return r
  }
  function extra(id, note, ...sources) {
    const r = get(id)
    r.supplement = { note, sources: sources.map(url) }
    return r
  }
  function sim(id, [lo, hi], { anchor, detail, clock = false }) {
    const r = get(id),
      a = r.audit
    const m = { anchor, lo: Math.max(lo, r.lo), hi: Math.min(hi, r.hi), steps: [detail] }
    assert(m.lo <= m.hi, id)
    r.model = m
    if (a) {
      a.kind = 'scenario'
      a.example = Math.floor((m.lo + m.hi) / 2)
    }
    if (clock)
      r.reading.clock = r.reading.offsets.map(([l, u, , y]) => [
        m.lo + Math.floor(l),
        m.hi + Math.ceil(u + y),
      ])
    return m
  }
  crosscheckEarlyDays({ mark, effective, get, sim, h })
  crosscheckDayTen({ extra, sim, get, mark, effective, h, assert })
  // J11. A tour may span more than an hour, even if an individual stop is short.
  const letters = mark(
    '402.0',
    'À 6 h, la marque est examinée. L’escorte profite de l’absence de Balsamilco, déjà au tribunal à 6 h 45. Au ch. 403, Benjamin repense à l’appel à 7 h 50, donne ses ordres puis autorise la visite. À 8 h 50, Fugetsu est revenue. La scène de 8 h en 1004 n’est pas une visite.',
    402,
    'Benjamin_Hui_Guo_Rou',
    403,
  )
  letters.people = ['prince-fugetsu', 'kaiser']
  letters.recheck.part =
    'Si les échanges suivent sans ellipse, les quelque 1 280 mots précédant le départ représentent déjà 7 à 11 min. Chez Benjamin, la demande d’accès et la remise occupent environ deux à trois minutes de dialogue. Le contrôle des lettres et les trajets restent inconnus.'
  letters.recheck.stops = [
    ['Préparation au Bureau', h(6), h(6) + 59],
    ['Autorisation de Benjamin et remise avant le retour', h(7, 50), h(8, 50)],
    ['Retour déjà effectué, discussion sans Fugetsu', h(8, 50), h(8, 50) + 59],
  ]
  mark(
    '404.0',
    'La production quotidienne de 13 h est un repère pour vérifier le registre des gardes. Kurapika connaît déjà l’évolution sur dix jours. La pièce étudiée n’a pas à tomber pendant la visite. La garde de Coventoba ne donne pas l’heure d’arrivée du groupe.',
    404,
    'Kurapika',
  )
  mark(
    '404.2',
    'La prise du somnifère précède le décès. Halkenburg espère garder le contrôle une dizaine d’heures. Son activité à 13 h 45 puis le corps inconscient en 417.2 permettent de tester cette durée en sens inverse, sans affirmer la cause de l’inconscience.',
    404,
    411,
    413,
  )
  const down = effective(get('417.2'))
  sim('404.2', [get('413.1').lo - h(10) - 1800, down.hi - h(10) + 1800], {
    anchor: '413.1 et 417.2 · essai à dix heures ± 30 min',
    detail:
      'Seulement si la perte de contrôle se situe entre la dernière action et la découverte du corps et si le délai est de dix heures à une demi-heure près depuis le décès. La durée annoncée est approximative et la cause de l’inconscience reste incertaine.',
  })
  get('404.2').recheck.part =
    'Sensibilité du calcul · à dix heures fixes, la plage se réduit à 3 h 45 – 4 h 20. L’appel de 8 h ne mesure pas directement le décès.'
  mark(
    '405.4',
    'Morena a entendu l’annonce des funérailles avant de donner leurs consignes à Dogman et Sodom. Le contact avec la cible précède sa disparition. Le coup de fil de 8 h organise la cérémonie, sans dater la diffusion publique.',
    405,
    407,
  )
  mark(
    '395.0',
    'Les heures séparant les passages filmés mesurent l’intervalle entre deux apparitions, pas le visionnage par Hinrigh. Seule la fin de l’inspection de la paroi rejoint le début de 398.0. Une lecture alternative place la recherche dès la veille.',
    395,
    'chronology',
  )
  mark(
    '398.0',
    'L’arrivée d’Hinrigh raccorde la salle de bains au palier. Le récit de l’enfance de la Brigade intercalé avant la reprise de l’inspection ne consomme aucun temps mesurable à bord.',
    398,
    395,
  )
  mark(
    '398.1',
    'Le délai d’environ deux heures court dès la transformation de l’émetteur, avant les consignes à Phinks et les deux passages. Le retour à la forme initiale au chapitre 406 fournit une seconde horloge relative. Son heure civile n’est pas donnée.',
    398,
    406,
    'Hinrigh_Biganduffno',
  )
  const tail = get('398.1').reading.offsets
  const elapsed = (i) => [
    Math.floor(tail.slice(i).reduce((s, x) => s + x[2], 0)),
    Math.ceil(tail.slice(i).reduce((s, x) => s + x[3], 0)),
  ]
  const [early, late] = elapsed(11)
  const [first, last] = elapsed(5)
  get('398.1').recheck.part =
    'Transformation achevée ' +
    first +
    ' à ' +
    last +
    ' s avant l’entrée de Nobunaga. Le calculateur permet de tester un délai de deux heures fixes.'
  get('398.1').recheck.reversion = [7200 - last, 7200 - first]
  const inside = mark(
    '398.2',
    'Pendant qu’Hinrigh se retourne et examine les portes, Phinks et Nobunaga vérifient le signal. Les deux gestes visibles à l’intérieur occupent 2 à 15 s. Le dialogue extérieur impose un délai plus long si les téléportations sont instantanées.',
    398,
  )
  Object.assign(inside.audit.offset, { lo: -late, hi: -early })
  inside.audit.note =
    'Hinrigh arrive ' +
    early +
    ' à ' +
    late +
    ' s avant Nobunaga. Il reste ' +
    (early - 15) +
    ' à ' +
    (late - 2) +
    ' s non décrites dans la pièce. Les gestes peuvent se prolonger ou laisser place à une attente.'
  const watch = mark(
    '398.3',
    'L’hypothèse de surveillance est formulée juste après les entailles et avant le choix des portes. C’est la réplique de la page 165, déjà comprise dans la scène précédente.',
    398,
  )
  const [start, end, , duration] = inside.reading.offsets[11]
  Object.assign(watch.audit.offset, {
    lo: Math.floor(start - inside.reading.offsets[2][0]),
    hi: Math.ceil(end + duration - inside.reading.offsets[2][1]),
  })
  mark(
    '399.0',
    'Hinrigh ouvre la dernière porte avant la traversée. Les essais, la découverte du groupe et la confrontation doivent tenir dans le temps d’absence rapporté par Phinks. La veille au palier se déroule en parallèle.',
    399,
    400,
  )
  mark(
    '399.1',
    'Les gardes expulsent Nobunaga le premier. Le temps de cacher l’émetteur appartient au parcours d’Hinrigh seul. Il ne faut pas le retrancher des dix minutes rapportées pour Nobunaga.',
    399,
    400,
  )
  mark(
    '400.0',
    'Les premières lectures du signal précèdent les retrouvailles de 40 à 61 s. La vérification à l’étage inférieur les suit. Les deux heures du dispositif comprennent déjà la reconnaissance et la descente.',
    400,
    406,
  )
  mark(
    '405.0',
    'Hisoka se trouve aussi au casino au chapitre 420, cette fois au Swamp Ball. Rien ne garantit une partie continue. L’arrivée de son double relie uniquement les deux plans du chapitre 405.',
    405,
    420,
  )
  mark(
    '405.1',
    'Bonolenov se souvient du coup porté à Lynch au niveau 3. La montée avec le billet suit ce coup, sans durée connue. Le J12 retenu par Hunterpedia est contesté par une lecture au J10 après 393.1.',
    405,
    'Timeline',
    'chronology',
  )
  mark(
    '405.3',
    'Nobunaga a retrouvé ses compagnons. L’annonce entendue par les Araignées précède leur visite à Tajao. La diffusion annonçant un départ imminent à Chrollo peut être une répétition.',
    405,
    406,
  )
  mark(
    '406.0',
    'Tajao reçoit le groupe au niveau 5. Les conduits et la recherche du signal relient les niveaux 4 et 5. Si le signal est toujours celui de l’huître, la recherche doit intégrer le temps déjà passé depuis la transformation.',
    406,
    398,
  )
  const lynch = mark(
    '406.1',
    'Hinrigh et Zakuro se rejoignent au niveau 3. La patrouille a déjà trouvé les corps en préparant le passage du cortège. Distinguer découverte, annonce et identification. Midi date le cortège et non la mort de Lynch.',
    406,
    'Timeline',
  )
  lynch.place = 'Tier 3 · rencontre de Hinrigh et Zakuro → identification de Lynch au niveau 4'
  lynch.tiers = ['3', '4']
  const debate = extra(
    '412.0',
    'Cinq heures avant la proclamation de 14 h 15, les objections sont déjà soulevées en 1014. Environ 119 mots anglais avant la décision représentent 39 à 60 s à 2–3 mots/s. La reprise annoncée à 10 h borne le report.',
    412,
    413,
  )
  debate.lo = get('413.5').lo - h(5)
  debate.hi = h(10) - 1
  debate.why =
    'Le débat commence à 9 h 15 au J12. Kurapika reporte le cours avant la reprise de 10 h.'
  debate.basis = 'Repères du chapitre 412'
  sim('412.0', [debate.lo + 39, debate.lo + 119], {
    anchor: 'Débat à 9 h 15',
    detail:
      'Si les interventions se suivent sans pause et que le cartouche couvre la minute de 9 h 15.',
  })
  mark(
    '412.2',
    'Le cartouche de 10 h accompagne la reprise en 1014. Aucun participant ne relie celle-ci à la visite de Cleapatro. Environ 650 mots anglais avec Kanzai et Saiyu prennent 3 min 37 à 5 min 25, hors examen des dossiers. Les 1 047 cas ont déjà été étudiés.',
    412,
  )
  const deadline =
    'Si Benjamin respecte les quinze minutes annoncées à 14 h 15 pour les visites et si la fuite se poursuit sans ellipse. Un retard décale la borne haute.'
  const orders = mark(
    '419.3',
    'Les repères 2, 5, 6, 7, 8 et 10 s sont cumulatifs. Après les dix secondes, environ 138 mots avec U puis 125 mots entre soldats précèdent le verrouillage. À 2–3 mots/s avec 5 à 60 s de réactions, le total atteint 102 à 202 s.',
    419,
    413,
  )
  orders.audit.note =
    'Ordre après le témoignage des soldats, si la transmission est immédiate. Le prince n’est pas au poste de commandement.'
  mark(
    '419.4',
    'La voie A est déjà retirée quand le prince change de trajet. Les 36 m indiquent une portée. Les 30 à 45 min sont un objectif pour atteindre sa destination, pas la durée de la marche jusqu’au casino.',
    419,
    413,
  )
  mark(
    '420.0',
    'La découverte des patrouilles suit l’entrée dans le casino. L’absence de coups de feu ne permet pas de synchroniser leur mort avec les attaques du couloir.',
    420,
    419,
  )
  mark(
    '420.1',
    'La partie de Swamp Ball et l’approche du prince coïncident. Aucun échange ne donne le temps passé par Hisoka au casino depuis que Bonolenov l’a vu.',
    420,
    405,
  )
  mark(
    '420.2',
    'Le coup mortel survient en moins d’une seconde dans la vision. La fenêtre prédite de dix secondes recouvre l’action esquivée. Elle ne s’ajoute pas au temps de la rencontre.',
    420,
  )
  mark(
    '420.3',
    'L’escalier donne sur le pont extérieur du même niveau. La réserve d’aura de 3 h 48 et les rapports de consommation ne mesurent pas la durée écoulée. Une pause pendant la préparation du cercueil décale toute la fuite.',
    418,
    420,
  )
  let lo = get('413.5').lo + 120,
    hi = get('413.5').lo + 900
  for (const [id, min, max] of [
    ['418.2', 15, 300],
    ['418.3', 120, 900],
    ['419.0', 10, 180],
    ['419.1', 10, 180],
    ['419.2', 2, 90],
    ['419.3', 102, 202],
    ['419.4', 20, 420],
    ['420.0', 0, 60],
    ['420.1', 5, 180],
    ['420.2', 0, 60],
    ['420.3', 15, 300],
  ]) {
    const r = get(id)
    if (!r.recheck) extra(id, deadline, 413, 418, 419)
    lo += min
    hi += max
    sim(id, [lo, hi], {
      anchor: 'Tir en 1004 supposé entre 14 h 17 et 14 h 30',
      detail: deadline + ' ' + r.audit.note,
    })
    for (const edge of r.audit.routes ?? [])
      if (edge.left === '419.2' && edge.right === '419.3')
        Object.assign(edge, { min: 102, max: 202, detail: orders.recheck.note })
  }
  mark(
    '394.2',
    'Le tir appartient à la formation du prince. Les soldats en parlent à bord. Les 4 à 10 s du souvenir ne datent ni l’exercice ni le début de leur conversation.',
    394,
  )
  mark(
    '395.1',
    'Les enfants avancent la bande de dix minutes. Cette durée appartient à l’enregistrement. La récupération et le visionnage de la cassette restent séparés par une ellipse.',
    395,
  )
  mark(
    '396.0',
    'La répétition et la représentation ont un public différent. Le temps de doublage visible ne couvre ni les préparatifs ni l’attente avant le spectacle.',
    396,
  )
  mark(
    '397.0',
    'Le rendez-vous manqué déclenche des recherches dans plusieurs directions. Les groupes cherchent en parallèle. Leurs déplacements ne s’additionnent pas pour dater la découverte.',
    397,
  )
  mark(
    '397.1',
    'La découverte, le deuil puis la décision de Chrollo sont distincts. Le délai annoncé pour grandir concerne le projet de Brigade. Il ne mesure pas la pause entre les échanges.',
    397,
  )
  for (const r of cohort) assert(r.recheck && r.recheck.sources.length, r.id)
  normalizeAuditRoutes(rows, effective)
  linkAuditPeers(rows)
}
function normalizeAuditRoutes(rows, effective) {
  for (const r of rows.values()) {
    const m = effective(r)
    assert(r.lo <= m.lo && m.lo <= m.hi && m.hi <= r.hi, r.id)
    if (r.audit?.example != null) r.audit.example = Math.floor((m.lo + m.hi) / 2)
    if (r.audit?.routes) {
      const seen = new Set()
      r.audit.routes = r.audit.routes.filter((edge) => {
        const key = [edge.left, edge.right, edge.min, edge.max].join('/')
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    }
  }
}

function linkAuditPeers(rows) {
  for (const r of [...rows.values()].filter((r) => r.audit)) {
    const audit = r.audit
    audit.peers = []
    if (r.day)
      for (const person of r.people) {
        const same = [...rows.values()].filter(
          (p) => p.day === r.day && p !== r && p.people.includes(person),
        )
        const fixed = same.filter((p) => p.hi - p.lo <= 3600)
        if (same.length)
          audit.peers.push({ person, ids: same.map((p) => p.id), fixed: fixed.map((p) => p.id) })
      }
  }
}
