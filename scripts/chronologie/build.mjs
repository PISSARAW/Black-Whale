import { splitScenes } from './undated.mjs'
import { review170 } from './review170.mjs'
import { review176 } from './review176.mjs'
import { review43, edges43 } from './review43.mjs'
import { assignReferenceTimes } from './assign-reference-times.mjs'
import { replay61 } from './replay61.mjs'
import { nextChapters } from './next-chapters.mjs'
import { fourth12 } from './fourth12.mjs'
import { third12 } from './third12.mjs'
import { second12 } from './second12.mjs'
import { review12, linkedTimes } from './review12.mjs'
import { review13 } from './review13.mjs'
import { review14 } from './review14.mjs'
import { cuts } from './cuts.mjs'
import { mornings } from './mornings.mjs'
import { branches } from './branches.mjs'
import { routes } from './routes.mjs'
import { overlaps } from './overlaps.mjs'
import { montage } from './montage.mjs'
import { synchrony } from './synchrony.mjs'
import { anchors } from './anchors.mjs'
import { intervals } from './intervals.mjs'
import { witnesses } from './witnesses.mjs'
import { rendezvous } from './rendezvous.mjs'
import { writePositionFeed } from './position-feed.mjs'
import { connections } from './connections.mjs'
import { links } from './links.mjs'
import { passages } from './passages.mjs'
import { crosscheck } from './crosschecks.mjs'
import { review } from './review.mjs'
import { attachTiming } from './timing.mjs'
import { propagate } from './constraints.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
// Scene IDs depend on the ordering of each chapter. Pin the reviewed entries.
const { rows, undated } = splitScenes(JSON.parse(read('./scenes.json')))
const get = (id) => {
  assert(rows.has(id), id)
  return rows.get(id)
}
// Select only explicitly reviewed scene groups. No global publication-order constraint.
function select(ids) {
  return ids
    .split(' ')
    .flatMap((k) =>
      k.includes('.') ? [get(k)] : [...rows.values()].filter((r) => r.id.startsWith(k + '.')),
    )
}
function seconds(t) {
  const [h, m, s = 0] = t.split(':').map(Number)
  assert(h >= 0 && h < 24 && m >= 0 && m < 60 && s >= 0 && s < 60, t)
  return h * 3600 + m * 60 + s
}
function set(ids, [day, range], { basis, why }) {
  const [a, b = a] = range ? range.split('-') : [null, null]
  for (const r of select(ids))
    Object.assign(r, { day, lo: a ? seconds(a) : 0, hi: b ? seconds(b) : 86399, basis, why })
}
for (const r of rows.values()) {
  const time = r.raw?.match(/ · (\d\d:\d\d)$/)?.[1]
  set(r.id, [r.day, time], {
    basis: time
      ? r.raw.startsWith('≈')
        ? 'Estimation'
        : 'Repère de scène'
      : r.day
        ? 'Jour seul'
        : 'Non daté',
    why: r.raw ?? 'Aucune heure dans la fiche de scène.',
  })
}
const infer = (ids, [d, t], w) => set(ids, [d, t], { basis: 'Déduction', why: w })
const hp = (ids, [d, t], w) => set(ids, [d, t], { basis: 'Hunterpedia', why: w })
const prior = (ids, [d, t], w) => set(ids, [d, t], { basis: 'Livres · fil précédent', why: w })
assignReferenceTimes({ prior, get, infer, select, set, hp, seconds })
for (const r of select('413.4 413.5 407.0')) r.basis = 'Estimation'
for (const [id, place] of Object.entries({
  '401.0': 'Tier 1 - Room 1014 (probable)',
  '402.0': 'Tier 1 - tournée des suites (Hunterpedia)',
  '403.0': 'Tier 2 - entrée du tribunal (Hunterpedia, niveau déduit du ch. 404)',
  407.1: 'Heil-Ly Secret Hideout (déduit du ch. 408)',
}))
  get(id).place = place
for (const r of rows.values()) {
  if (r.place.includes('Heil-Ly Secret Hideout') && !r.place.includes('Tier'))
    r.place +=
      r.id === '409.0' || Number(r.id.split('.')[0]) >= 410
        ? ' · entre niveaux 2 et 3, proximité du centre supposée (ch. 409)'
        : ' · secteur entre niveaux 2 et 3 à vérifier (ch. 409)'
  r.tier = r.place.match(/Tier (\d)/)?.[1] ?? '—'
  if (r.place.includes('portal route')) r.tier = '—'
  assert(r.lo <= r.hi, r.id)
}
infer(
  '373',
  [2, '12:00-17:59:59'],
  'T. 36, p. 60, Benjamin situe la confrontation en 1001 dans l’après-midi du J2. Par convention, on cherche toute la séquence de midi à 18 h. Hunterpedia la place en soirée. Aucun cadran ne tranche la limite de fin.',
)
infer(
  '410.1',
  [12, ''],
  'Après la réponse de Borksen et avant le confinement d’Oito selon l’ordre éditorial retenu. Hypothèse révisable.',
)
infer(
  '413.1 413.2 413.3 414.3',
  [12, ''],
  'Scènes reliées au message de Kurapika par la chronologie éditoriale. Bornes conditionnelles.',
)
infer('387.1', [8, ''], 'Vision dix secondes avant le tir du ch. 385. Même confrontation.')
infer('418.1', [12, ''], 'Autre point de vue sur l’exécution apparente en 1004.')
hp(
  '395.0 398 399 400.0',
  [12, ''],
  'Hypothèse Hunterpedia du J12 pour la visite de la 3101 et la reconnaissance. La recherche initiale relève du J10.',
)
for (const r of select('395.0 398 399 400.0'))
  r.alternative =
    'Tome 38, p. 149–157. La visite se poursuit après le souvenir de Meteor City. J12 reste une hypothèse sans cartouche daté.'
get('398.0').title =
  'Nobunaga et ses compagnons inspectent la 3101 par la salle de bains. Hinrigh les rejoint ensuite.'
get('398.2').title =
  'Hinrigh arrive seul avec l’émetteur transformé en huître. Nobunaga vérifie le signal avec Phinks et Feitan avant de le rejoindre.'
get('398.2').place = 'N3 · seuil de la 3101 et repaire · salle aux sept portes'
get('398.3').title =
  'Les entailles du sabre de Nobunaga disparaissent du mur. Hinrigh et lui envisagent une surveillance de la salle aux sept portes.'
get('398.3').place = 'Repaire · salle aux sept portes, devant la paroi à porte unique'
get('405.1').title =
  'Bonolenov, déguisé en Hisoka, aperçoit le véritable joueur. Il prend les traits de la Chouette aux toilettes et retraverse le casino.'
get('399.1').place = 'Tier 2 supposé · repaire → Tier 3 · intérieur de la 3101'
get('399.1').tier = '2'
get('399.1').why +=
  ' La sortie de Nobunaga précède celle de Hinrigh. Le niveau du repaire est déduit du signal.'
get('400.0').why +=
  ' Tome 38, p. 190. Une dizaine de minutes séparent le départ de Nobunaga de ses retrouvailles avec Phinks et Feitan. La lecture du signal commence avant son retour. On ne peut pas ajouter dix minutes après son expulsion.'
get('400.0').place = 'Tier 3 · galerie marchande → escalier vers le Tier 4'
get('400.1').title =
  'Kaiser, Melody et le double de Kacho discutent de Fugetsu au Bureau judiciaire.'
get('400.1').place = 'Tier 2 selon le catalogue · Bureau judiciaire, salle d’interrogatoire'
get('400.3').title = 'Melody croise Fugetsu sous escorte avant son entretien avec Zhang Lei.'
get('400.3').place = 'Couloir judiciaire → salle vitrée · Tier 2 probable'
get('400.3').tier = '2'
get('400.3').why +=
  ' Tome 38, p. 202–205. Les escortes sont coordonnées. Ces pages ne montrent aucun trajet vers la 1014. Dix minutes sont allouées à l’entretien.'
get('410.2').why =
  'Estimation du ch. 410, environ quarante minutes après la proclamation de 14 h 15 au ch. 413.'
get('417.5').place = 'Tier 2 - Ministry of Justice (niveau déduit du ch. 410)'
get('417.5').tier = '2'
infer('361.0', [1, '12:00-14:00'], 'Le bilan des deux heures écoulées suit le vol du pouvoir.')
infer('362.3', [1, '12:00-14:00'], 'Réception de l’appel émis pendant le chapitre 360.')
const chains = [
  '395.0 398.0 398.1 398.2 399.0 399.1',
  '398.2 400.0',
  '400.1 400.2 400.3',
  '359.2 359.4 360.0 360.1 361.0',
  '363.2 363.3 363.4 364.0 364.1 365.0 365.1 365.2 366.10',
  '369.3 369.5 369.4 369.6 370.0 370.1 370.2 371.0',
  '372.0 372.1',
  '373.0 373.1 373.2',
  '378.1 379.0 380.1',
  '380.14 380.13',
  '383.0 383.1 383.2 383.3 383.4 383.5 383.6',
  '385.0 385.1 385.2 385.3',
  '386.2 386.3 386.5',
  '413.0 413.1 413.2 414.3 415.0 413.4 418.0 413.5',
  '413.2 413.3 413.5',
  // Orders must precede their execution, even when both windows start at 14:15.
  '413.4 414.2 413.5 417.2 417.3',
  '417.2 417.4',
  '413.5 417.5',
  ...select('415.2 415.3 415.4 415.5 415.6 415.7 415.8 416.2').map((r) => '413.5 ' + r.id),
  '415.0 415.1 413.5',
  '415.9 413.5',
  '413.5 409.1 410.0 410.1 415.10',
  '413.5 416.0 416.1 416.3 417.0 417.1 410.2',
  '416.2 416.3',
  '418.1 418.2 418.3 419.0 419.1 419.2 419.4 420.0 420.1 420.2 420.3',
]
const edges = chains.flatMap((chain) => {
  const keys = chain.split(' ')
  return keys.slice(1).map((b, i) => [keys[i], b])
})
edges.push(
  ['387.1', '385.1', 10, 10],

  ['385.2', '387.2', 0, 0],
  ['416.3', '418.1', 0, 0],
  ['368.0', '368.1', 0, 0],
)
propagate(rows, edges)
for (const [a, b, min = 0, max = Infinity] of edges) {
  const relation =
    min === max ? (min ? 'Décalage de ' + min + ' s' : 'Même instant') : 'Ordre proposé'
  const note = relation + ' · ' + a + ' → ' + b
  for (const key of [a, b]) (get(key).links ??= []).push(note)
}

infer(
  '381.0',
  [5, '00:00-13:44:59'],
  'Tome 37, début du ch. 381. L’entretien est déjà en cours avant l’appel à Melody. L’heure de 13 h 44 date l’appel en 1010.',
)
get('381.0').place = 'Tier 3 - commissariat central → téléphone de la 1010 au Tier 1'
get('381.0').tiers = ['3', '1']
get('381.0').title = 'Mizaistom interroge Fugetsu. Melody reçoit ensuite un appel à 13 h 44.'
// Livres, t. 35 p. 120–125 and 172–175. The escort reaches the door of 1014.
get('366.10').people.push('hashito')
get('366.14').people.push('sakata', 'hashito')
get('366.14').title =
  'Sakata et Hashito escortent la délégation de Woble jusqu’à la porte de la 1014.'
get('369.2').people.push('queen-oito')
get('381.1').place =
  'Tier 1 probable · retour de Fugetsu sous escorte, puis répétition auprès de Kacho'
get('381.1').tier = '1'
get('381.1').why +=
  ' T. 37, p. 11–15. Le statut de protection ne localise pas les cinq personnages au Bureau judiciaire. La notification et la répétition sont deux scènes distinctes.'
get('388.3').people = ['kurapika', 'bill', 'queen-oito']
get('375.0').title = 'Tyson salue ses gardes. Le récit présente plusieurs bêtes de Nen.'
get('375.0').place = 'Tier 1 - suite de Tyson, 1006 probable'
get('375.0').people = ['prince-tyson', 'izunavi']
get('375.0').why =
  'Tome 36, début du ch. 375. Le nom de Tyson et la lecture de son livre identifient le groupe. Aucune horloge dans cette séquence.'
get('367.1').title = 'Oito prend le contrôle du cafard pendant que Bill feint de le capturer.'
get('384.1').title = 'Onior est à table pendant le service.'
get('384.2').title =
  'Brocco Li contemple un tableau. La Brigade vient de demander de localiser Morena.'
for (const r of select('384.1 384.2'))
  r.alternative =
    'Tome 37, p. 72–74. Plans muets après la demande de la Brigade. Le montage ne garantit pas la simultanéité.'
get('388.3').title = 'Kurapika, Bill et Oito ressentent une nouvelle poussée d’aura en 1014.'
get('389.1').title = 'La garde de la 1007 perçoit la poussée d’aura également ressentie en 1014.'
get('389.3').title = 'Tyson et son entourage organisent un anniversaire surprise pour un garde.'
get('390.3').title = 'Au niveau 3, Perigord repère le trio des Xi-Yu depuis le restaurant.'
get('390.4').title =
  'Lynch interroge Perigord au restaurant. Bille attaque Zakuro pendant que Hinrigh s’éloigne.'
get('390.5').place = 'Tier 3 - passage à proximité des restaurants'
get('391.0').place = 'Tier 3 - galerie commerciale · secteur C31'
get('393.3').title = 'Hinrigh et Wang voient Maizan entrer dans la 3101.'
get('393.3').place = 'Tier 3 - couloir et seuil de la 3101'
get('394.2').title = 'Les soldats évoquent un incident de tir pendant la formation de Tserriednich.'
get('394.2').place = 'Lieu de formation non identifié · souvenir'
get('394.2').tier = '—'
get('394.2').people = ['prince-tserriednich']
get('395.0').title =
  'Hinrigh revoit Bille et Perigord sur un enregistrement antérieur du couloir. Nobunaga, Phinks et Feitan inspectent une cabine voisine de la 3101.'
attachTiming(rows)
get('400.3').people = ['melody', 'prince-fugetsu', 'prince-zhang-lei']
get('400.1').people = ['kaiser', 'melody', 'prince-kacho']
get('380.13').people = ['prince-fugetsu', 'mizaistom-nana']
get('380.14').people = ['mizaistom-nana', 'illumi', 'kalluto-zoldyck', 'mizuri', 'botobai-gigante']
get('380.1').title =
  'Les Cha-R présentent la surveillance au N5. Tsudonke explique comment commander un repas du N4.'
get('386.2').title =
  'Halkenburg et ses gardes examinent Sumidori endormi en 1009 et envisagent un test du transfert.'
get('414.0').title = 'Kanjidol attaque deux gardes endormis dans les lits superposés de la 1007.'
get('414.1').title =
  'Luzurus répond à Rice. Ridge rejoint la salle de repos et Basho gagne la chambre principale.'
get('398.1').title =
  'Dans le couloir de la 3101, Hinrigh transforme la balise en huître et confie le récepteur à Phinks.'
get('391.1').title =
  'Zakuro déploie les gouttes de Bloody Mary pendant la recherche avec Lynch au N3.'
get('410.0').title =
  'Le jeu limite le choix de Borksen à oui ou non. Elle répond oui devant Morena.'
get('417.2').title =
  'Yushohi et Chiyamasi trouvent Balsamilco inconscient, attaché à une chaise en 1009.'
get('417.3').title =
  'Après le contrôle d’identité de Balsamilco, il est retenu avec Coventoba dans la salle à manger de la 1001.'
get('381.2').title =
  'En 1008, Koroabde parle à Rihan. Predator dévore la gardienne de Salé-Salé près du lit.'
get('415.5').title =
  'En 1005, Rihan ordonne à Tubeppa de rejoindre la 1001 et observe sa gardienne inactive.'
get('414.2').title =
  'Au seuil de la 1009, Chiyamasi commence à charger Muteking. Yushohi se rappelle avoir détecté une seule présence à l’intérieur.'
get('415.2').title =
  'Camilla fait couper l’annonce de la loi martiale sans interrompre son massage.'
get('380.14').title =
  'Mizuri contrôle les titres VVIP des Zoldyck sur la terrasse du N3. Botobai et Mizaistom interviennent.'
get('418.2').title =
  'Les soldats contrôlent les présents en 1004. Tserriednich organise sa veillée à cercueil fermé.'
get('365.1').people = ['maor', 'kurapika']
get('365.1').place = 'Tier 1 - ligne de la 1005 → salon de la 1014'
get('365.0').place = 'Tier 1 - appel de la 1001 → salon de la 1014'
get('415.6').title =
  'Tyson avance en sautillant dans le couloir avec Orau et ses gardes, après avoir quitté la 1006.'
get('415.6').place = 'N1 · couloir royal au départ de la 1006'
get('416.3').title =
  'Benjamin enfonce la porte de la 1004. Furykov et Butch entrent avec lui. Benjamin tire sur Tserriednich.'
get('415.7').title =
  'Ridge rapporte les ordres de Luzurus après son affrontement avec Kanjidol, désormais ligoté dans la 1007. Luzurus et Rice manquent à l’appel.'
get('404.1').title =
  'Vict fait diversion derrière Balsamilco. Guidé par les signes de l’homme à l’ordinateur, Halkenburg tire à travers le mur et prend possession de Balsamilco.'
get('404.1').place = 'N2 · tribunal, couloir étroit et angle hors de vue'
get('413.1').title =
  'Depuis la 1009, Halkenburg dans le corps de Balsamilco tire vers Benjamin. Benjamin donne ses ordres, vraisemblablement en 1001.'
get('413.1').place = 'N1 · tir depuis la 1009 vers la 1001 présumée, impact inconnu'
get('419.0').title =
  'À la sortie de la 1004, Tserriednich estime le rayon de son effet à environ 36 m. Deux soldats devant la 1006 le voient.'
get('419.0').place = 'N1 · entre le seuil de la 1004 et le couloir commun VVIP'
get('419.1').place = 'N1 · entrée du couloir commun VVIP'
get('419.2').place = 'N1 · angle du couloir VVIP, côté accès au banquet'
get('419.2').title =
  'À la cinquième seconde, Tserriednich tourne au coin du couloir derrière les soldats. Un soldat entré après l’activation voit ses mouvements réels.'
get('420.1').title =
  'Au casino, Tserriednich envisage un tir à la limite des 36 m. Hisoka passe derrière lui avant qu’il tire.'
get('372.0').title = 'Le double de Hanzo interroge Tuffdy dans sa cellule et obtient ses aveux.'
get('399.1').title =
  'Les gardes matérialisés de Yokotani expulsent Nobunaga vers la 3101. Hinrigh cache la balise dans la laverie avant de le rejoindre.'
get('368.1').place = 'Tier 1 - lit de la 1012 · observation à distance depuis la 1014'
get('399.1').tiers = ['2', '3']
get('400.0').tiers = ['3', '4']
for (const r of rows.values()) {
  r.initialWide =
    !['361.0', '381.0'].includes(r.id) &&
    (r.hi - r.lo > 3600 ||
      ['369.4', '369.5', '369.6', '370.0', '370.1', '370.2', '384.0'].includes(r.id))
}

review(rows)
crosscheck(rows)
passages(rows)
links(rows)
connections(rows)
rendezvous(rows)
witnesses(rows)
intervals(rows)
anchors(rows)
synchrony(rows)
montage(rows)
overlaps(rows)
routes(rows)
branches(rows)
mornings(rows)
cuts(rows)
review14(rows)
review13(rows)
review12(rows)
second12(rows)
third12(rows)
fourth12(rows)
nextChapters(rows, edges)
replay61(rows)
review43(rows)
const graph176 = review176(rows)
export const graph170 = review170(rows, graph176)
for (const r of rows.values()) if (r.reading) delete r.reading.offsets
const list = [...rows.values(), ...undated].sort(
  (a, b) => (a.day ?? 99) - (b.day ?? 99) || a.lo - b.lo || a.hi - b.hi,
)
assert.equal(get('385.1').lo - get('387.1').lo, 10)
assert.equal(get('383.0').lo, seconds('21:00:37'))
assert.equal(get('374.3').hi, 86399)
assert.equal(get('382.4').lo, 0)
const out = new URL('../../output/chronologie/', import.meta.url)
mkdirSync(out, { recursive: true })
writeFileSync(
  new URL('index.html', out),
  read('view.html')
    .replace('/*GRAPH170*/', () => JSON.stringify(graph170))
    .replace('/*GRAPH176*/', () => JSON.stringify(graph176))
    .replace('/*PROPAGATE43*/', () => propagate.toString())
    .replace('/*EDGES43*/', () => JSON.stringify(edges43))
    .replace('/*LINKED_TIMES*/', () => linkedTimes.toString())
    .replace('/*DATA*/', () => JSON.stringify(list).replaceAll('<', '\\u003c')),
)
console.log(
  list.length,
  'scènes',
  list.filter((r) => r.day).length,
  'jours attribués',
  list.filter((r) => r.hi - r.lo <= 3600).length,
  'fenêtres ≤ 1 h',
  list.filter((r) => r.tier !== '—').length,
  'niveaux',
)
writePositionFeed(list, edges, graph170)
