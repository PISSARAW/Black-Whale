import { splitScenes } from './undated.mjs'
import { review170 } from './review170.mjs'
import { review176 } from './review176.mjs'
import { review43, edges43 } from './review43.mjs'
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
function set(ids, day, range, basis, why) {
  const [a, b = a] = range ? range.split('-') : [null, null]
  for (const r of select(ids))
    Object.assign(r, { day, lo: a ? seconds(a) : 0, hi: b ? seconds(b) : 86399, basis, why })
}
for (const r of rows.values()) {
  const time = r.raw?.match(/ · (\d\d:\d\d)$/)?.[1]
  set(
    r.id,
    r.day,
    time,
    time
      ? r.raw.startsWith('≈')
        ? 'Estimation'
        : 'Repère de scène'
      : r.day
        ? 'Jour seul'
        : 'Non daté',
    r.raw ?? 'Aucune heure dans la fiche de scène.',
  )
}
const infer = (ids, d, t, w) => set(ids, d, t, 'Déduction', w)
const hp = (ids, d, t, w) => set(ids, d, t, 'Hunterpedia', w)
const prior = (ids, d, t, w) => set(ids, d, t, 'Livres · fil précédent', w)
prior(
  '359.1',
  1,
  '12:15-12:30',
  'Mort de Woody. La découverte du corps est ultérieure et la salle de bains est le lieu de découverte.',
)
get('359.1').place = 'Tier 1 - Room 1014 · salle de bains pour la découverte uniquement'
infer(
  '359.2 359.3 359.4 360',
  1,
  '12:00-14:00',
  'Entre la cérémonie de départ et la neutralisation de Sayird au ch. 361. Les scènes du banquet se chevauchent.',
)
infer(
  '362 363.0 363.2 363.3 363.4 364 365',
  1,
  '14:00-16:00',
  'Hypothèse du catalogue. Alerte puis déploiement et entrevue avant le panorama du ch. 366. Hunterpedia propose un horaire plus tardif.',
)
for (const r of select('363.3 363.4 364 365'))
  r.alternative =
    'Hunterpedia situe le déploiement vers 18 h, les appels vers 19 h et la rencontre en 1003 à 19 h 15. Incompatible avec le panorama à 16 h si ce dernier montre déjà la rencontre.'
for (const r of select('366 380'))
  if (r.basis === 'Repère de scène') {
    r.basis = 'Panorama'
    r.why =
      'Heure du plan d’ensemble. Elle situe les personnages sans dater le début de chaque action.'
  }
infer(
  '367 368.0 368.1',
  1,
  '16:00-21:00',
  'Après le retour en 1014 et avant la perte de connaissance estimée. Oito observe la 1012 à distance depuis la 1014.',
)
set(
  '368.3',
  1,
  '21:00',
  'Estimation',
  'Réveil J2 à 06 h moins environ neuf heures. Emperor Time reste actif.',
)
prior('369.1', 2, '06:00', 'Dix-huit heures après le départ à midi.')
infer(
  '369.4 369.5 369.6 370 371.0',
  2,
  '09:00-12:30',
  'Premier cours. Début au ch. 369, fin à 12 h 30 selon Hunterpedia. Aucun minutage individuel.',
)
infer(
  '369.4 369.5 369.6 370',
  2,
  '09:00-09:45',
  'Début du cours à 9 h. Au tome 36, p. 7, Loberry est déjà interpellée après la mort de Barrigen. Le cartouche p. 8 indique 9 h 45 dans la 1014.',
)
infer(
  '371.0',
  2,
  '09:45-12:30',
  'Tome 36, p. 8. La discussion sur les armes a lieu à 9 h 45. Les participants ont jusqu’à 10 h pour décider. Cette échéance ne date pas la fin de la leçon.',
)
infer('371.1 371.2', 2, '', 'Jour proposé par la chronologie du voyage, heure ouverte.')
infer(
  '372',
  2,
  '10:01-',
  'Le cadran de la relève indique environ 10 h 01 (tome 36, p. 31). L’aveu puis la mort suivent.',
)
prior('374.2', 3, '01:27', 'Réveil de Fugetsu, heure lue au chevet.')
prior('374.0', 3, '01:30', 'Départ à midi + 37 h 30. Le cartouche change de point de vue.')
infer(
  '374.3',
  3,
  '01:27-',
  'Après le réveil. Rien ne garantit une arrivée avant le cartouche de 01 h 30.',
)
Object.assign(get('376.0'), {
  place: 'Transition vers la 1014 · Tier 1',
  basis: 'Livres · t. 36, p. 109',
  why: 'Cartouche après la levée de séance et avant la découverte du corps en 1014. Il ne date pas l’ouverture du procès.',
})
infer(
  '376.1 376.2 376.3',
  3,
  '',
  'Tome 36, p. 108–109. Audience levée avant le cartouche dans le récit. Le scénario suppose un raccord immédiat, sans garantie de continuité.',
)
hp(
  '376.4',
  3,
  '10:05',
  'Hunterpedia situe Myuhan à 10 h 05. La page 110 montre déjà la victime. Le moment exact du début de l’attaque reste incertain.',
)
infer(
  '376.5 376.6',
  3,
  '10:05-',
  'Réactions à la mort de Myuhan, sous réserve de la datation Hunterpedia.',
)
infer(
  '378.1 379.0 380.1',
  4,
  '-10:00',
  'Entrepôt, fuite puis visionnage avant la coupe de 10 h du ch. 380. J4 estimé.',
)
infer('379.1 380.0', 4, '-10:00', 'Enquête de Mizaistom avant la coupe de 10 h.')
infer(
  '380.13 380.14',
  4,
  '10:00-',
  'La rencontre suit la coupe de 10 h dans le récit. Cette heure suppose que le montage conserve l’ordre temporel.',
)
get('380.13').title = 'Un messager prévient Mizaistom, qui rejoint Fugetsu au quartier général.'
get('380.13').place = 'Tier 3 - pont d’observation → pièce du quartier général'
get('380.1').title = 'Les Cha-R présentent la surveillance au N5. Tsudonke explique comment commander un repas du N4.'
get('386.2').title = 'Halkenburg et ses gardes examinent Sumidori endormi en 1009 et envisagent un test du transfert.'
get('414.0').title = 'Kanjidol attaque deux gardes endormis dans les lits superposés de la 1007.'
get('414.1').title = 'Luzurus répond à Rice. Ridge rejoint la salle de repos et Basho gagne la chambre principale.'
get('398.1').title = 'Dans le couloir de la 3101, Hinrigh transforme la balise en huître et confie le récepteur à Phinks.'
get('391.1').title = 'Zakuro déploie les gouttes de Bloody Mary pendant la recherche avec Lynch au N3.'
get('414.2').title = 'Au seuil de la 1009, Chiyamasi commence à charger Muteking. Yushohi se rappelle avoir détecté une seule présence à l’intérieur.'
get('415.2').title = 'Camilla fait couper l’annonce de la loi martiale sans interrompre son massage.'
get('380.14').title = 'Mizaistom retrouve Illumi et Kalluto sur le pont d’observation.'
get('380.14').people = get('380.14').people.filter((x) => !/fugetsu|fūgetsu|fugestsu/i.test(x))
get('378.1').title = 'La Brigade découvre la victime de Luini dans l’entrepôt.'
get('378.0').why +=
  ' Le numéro 302 est visible. Le niveau vient du catalogue. La scène peut être rétrospective.'
get('379.0').why += ' Le temps pour rejoindre le bureau après la rencontre avec Ken’i est inconnu.'

infer(
  '381.1',
  5,
  '13:44-',
  'Les mesures de Kaiser suivent l’entretien de la police au niveau 3. Le changement de lieu empêche de recopier son heure.',
)
for (const r of select('382.0 382.1 382.2 382.3 382.6'))
  r.alternative =
    'Hunterpedia place la première flèche au J6. Le catalogue retient environ J8. Jour à arbitrer.'
prior('382.5', 8, '20:00', 'Début du banquet. Le décès de Salé-Salé ne reçoit pas cette heure.')
set(
  '384.0',
  7,
  '22:30',
  'Livres · t. 37, début du ch. 384',
  'Cartouche du samedi, septième jour. L’heure date le début de la séquence, avant le dialogue au bureau.',
)
infer(
  '384.1 384.2 384.3',
  7,
  '22:30-',
  'Même soirée supposée après le cartouche du samedi. Le passage au dimanche est explicite au ch. 385. Un montage parallèle ou un passage de minuit restent possibles.',
)
for (const r of select('384.1 384.2'))
  r.alternative =
    'Le découpage du catalogue en deux entretiens distincts reste à vérifier. Les plans de la pièce et le dialogue téléphonique ne suffisent pas à les dater individuellement.'
get('384.3').why += ' Theta envisage d’agir le lendemain.'
get('385.3').title =
  'Theta perd connaissance puis se réveille auprès de Salkov. Ils examinent sa blessure.'
get('385.3').place = 'Tier 1 - Room 1004 → pièce de repos, numéro non visible'
get('383.2').title = 'Le canot des jumelles est éjecté. Keeney reste à bord du Black Whale.'

prior('385.0 387.0', 8, '19:35', 'Même début d’exercice, deux points de vue.')
const end = seconds('21:03:37'),
  start = end - 180
const fmt = (n) =>
  [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
    .map((x) => String(x).padStart(2, '0'))
    .join(':')
const music = fmt(start) + '-' + fmt(end)
infer(
  '383.0 383.1 383.2',
  8,
  music,
  'Hypothèse continue. Fin à 21 h 03 min 37 s selon Hunterpedia moins trois minutes au ch. 383. Le départ du canot se situe pendant le solo. L’annonce de 20 h 59 précède la musique.',
)
infer(
  '383.3 383.4 383.5 383.6',
  8,
  fmt(start) + '-',
  'Après la mise à l’eau. La fin du morceau ne borne ni la mort de Kacho ni le retour.',
)
infer(
  '385.1',
  8,
  '20:59-21:03:37',
  'Hunterpedia associe le tir à l’annonce à 20 h 59. Fenêtre prudente jusqu’à la fin du morceau. Ne pas confondre vision et tir.',
)
infer(
  '385.2 387.2',
  8,
  '20:59-21:18',
  'Entrée après le tir et avant le réveil de Theta, situé avant 21 h 18 par Hunterpedia.',
)
infer('385.3', 8, '20:59-', 'Après le tir. L’examen ne reçoit pas l’heure du réveil.')
infer(
  '386.0',
  8,
  '21:03:37-',
  'Retour sur le tir après le récital. Hunterpedia place la reprise de conscience avant 21 h 18, sans dater toute la conversation.',
)
infer(
  '386.2 386.3 386.4',
  9,
  '-10:00',
  'Le rapport de 10 h sur la mort de Shikaku fournit une borne supérieure selon Hunterpedia.',
)
infer(
  '391 392 393 394.0 394.1 400.1 400.2 400.3 405.2',
  10,
  '',
  'J10 proposé pour la recherche et les séquences intercalées. Aucun délai fiable entre les différents groupes.',
)
set(
  '394.2 395.1 396 397',
  null,
  '',
  'Retour en arrière',
  'Hors de la séquence courante. Aucun horaire du voyage transféré.',
)
hp(
  '402',
  11,
  '06:00-08:50',
  'Tournée de Fugetsu entre l’examen de la marque et le retour sous protection.',
)
infer(
  '404.2 404.3',
  12,
  '-12:00',
  'Matin du J12 dans les fiches de scènes. Midi est une limite conventionnelle.',
)
get('404.2').why += ' Le décès du corps précède l’appel de 8 h et l’annonce du cortège.'
infer(
  '407.1 408',
  12,
  '-14:15',
  'Le jeu est déjà engagé quand retentit la proclamation. Le signalement à 13 h ne date pas le début du jeu.',
)
infer('409.0', 12, '14:15-', 'Le choc de la fermeture suit le message aux passagers et la carte Marché. Morena confirme ensuite la localisation.')
infer('415.9', 12, '-14:15', 'Le poste radio annonce encore la déclaration à venir. Le cartouche situe la réception à 14 h.')
get('415.1').why = '13 h 50 situe le début de la séquence de la 1014. La demande à Babimyna suit la discussion sur le code et précède la diffusion.'
infer('409.1 410.0', 12, '14:15-', 'Suite du jeu après l’annonce, selon l’ordre du catalogue.')
infer('412.0', 12, '09:00-', 'Le report suit l’ouverture de la deuxième session.')
infer(
  '414.0 414.1 414.2',
  12,
  '14:10',
  'Repère de séquence du ch. 414, cinq minutes avant la proclamation de 14 h 15. Horaire du catalogue à contrôler sur planche.',
)
infer('415.2 415.4', 12, '14:15', 'Réception supposée immédiate de la proclamation du ch. 413.')
infer(
  '415.3 415.5 415.6 415.7 415.8 416 417 418.1 418.2 418.3 419 420',
  12,
  '14:15-',
  'Séquence de la loi martiale. Le passage au Bureau de la justice à 14 h 55 ne borne pas les autres fils.',
)
infer('418.0', 12, '-14:15', 'Essai peu avant la proclamation. Durée de « peu avant » inconnue.')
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
    r.place += r.id === '409.0' || Number(r.id.split('.')[0]) >= 410
      ? ' · entre niveaux 2 et 3, proximité du centre supposée (ch. 409)'
      : ' · secteur entre niveaux 2 et 3 à vérifier (ch. 409)'
  r.tier = r.place.match(/Tier (\d)/)?.[1] ?? '—'
  if (r.place.includes('portal route')) r.tier = '—'
  assert(r.lo <= r.hi, r.id)
}
infer(
  '373',
  2,
  '12:00-17:59:59',
  'T. 36, p. 60, Benjamin situe la confrontation en 1001 dans l’après-midi du J2. Par convention, on cherche toute la séquence de midi à 18 h. Hunterpedia la place en soirée. Aucun cadran ne tranche la limite de fin.',
)
infer(
  '410.1',
  12,
  '',
  'Après la réponse de Borksen et avant le confinement d’Oito selon l’ordre éditorial retenu. Hypothèse révisable.',
)
infer(
  '413.1 413.2 413.3 414.3',
  12,
  '',
  'Scènes reliées au message de Kurapika par la chronologie éditoriale. Bornes conditionnelles.',
)
infer('387.1', 8, '', 'Vision dix secondes avant le tir du ch. 385. Même confrontation.')
infer('418.1', 12, '', 'Autre point de vue sur l’exécution apparente en 1004.')
hp(
  '395.0 398 399 400.0',
  12,
  '',
  'Hypothèse Hunterpedia du J12 pour la visite de la 3101 et la reconnaissance. La recherche initiale relève du J10.',
)
for (const r of select('395.0 398 399 400.0'))
  r.alternative =
    'Tome 38, p. 149–157. La visite se poursuit après le souvenir de Meteor City. J12 reste une hypothèse sans cartouche daté.'
get('398.0').title =
  'Nobunaga et ses compagnons inspectent la 3101 par la salle de bains. Hinrigh les rejoint ensuite.'
get('398.2').title = 'Hinrigh arrive seul avec l’émetteur transformé en huître. Nobunaga vérifie le signal avec Phinks et Feitan avant de le rejoindre.'
get('398.2').place = 'N3 · seuil de la 3101 et repaire · salle aux sept portes'
get('398.3').title = 'Les entailles du sabre de Nobunaga disparaissent du mur. Hinrigh et lui envisagent une surveillance de la salle aux sept portes.'
get('398.3').place = 'Repaire · salle aux sept portes, devant la paroi à porte unique'
get('405.1').title = 'Bonolenov, déguisé en Hisoka, aperçoit le véritable joueur. Il prend les traits de la Chouette aux toilettes et retraverse le casino.'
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
infer('361.0', 1, '12:00-14:00', 'Le bilan des deux heures écoulées suit le vol du pouvoir.')
infer('362.3', 1, '12:00-14:00', 'Réception de l’appel émis pendant le chapitre 360.')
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
  ...select('415.2 415.3 415.4 415.5 415.6 415.7 415.8 416.2').map(r=>'413.5 '+r.id),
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
  5,
  '00:00-13:44:59',
  'Tome 37, début du ch. 381. L’entretien est déjà en cours avant l’appel à Melody. L’heure de 13 h 44 date l’appel en 1010.',
)
get('381.0').place = 'Tier 3 - commissariat central → téléphone de la 1010 au Tier 1'
get('381.0').tiers = ['3', '1']
get('381.0').title = 'Mizaistom interroge Fugetsu. Melody reçoit ensuite un appel à 13 h 44.'
// Livres, t. 35 p. 120–125 and 172–175. The escort reaches the door of 1014.
get('366.10').people.push('hashito')
get('366.14').people.push('sakata', 'hashito')
get('366.14').title = 'Sakata et Hashito escortent la délégation de Woble jusqu’à la porte de la 1014.'
get('369.2').people.push('queen-oito')
get('381.1').place = 'Tier 1 probable · retour de Fugetsu sous escorte, puis répétition auprès de Kacho'
get('381.1').tier = '1'
get('381.1').why += ' T. 37, p. 11–15. Le statut de protection ne localise pas les cinq personnages au Bureau judiciaire. La notification et la répétition sont deux scènes distinctes.'
get('388.3').people = ['kurapika','bill','queen-oito']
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
get('390.4').title = 'Lynch interroge Perigord au restaurant. Bille attaque Zakuro pendant que Hinrigh s’éloigne.'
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
get('380.1').title = 'Les Cha-R présentent la surveillance au N5. Tsudonke explique comment commander un repas du N4.'
get('386.2').title = 'Halkenburg et ses gardes examinent Sumidori endormi en 1009 et envisagent un test du transfert.'
get('414.0').title = 'Kanjidol attaque deux gardes endormis dans les lits superposés de la 1007.'
get('414.1').title = 'Luzurus répond à Rice. Ridge rejoint la salle de repos et Basho gagne la chambre principale.'
get('398.1').title = 'Dans le couloir de la 3101, Hinrigh transforme la balise en huître et confie le récepteur à Phinks.'
get('391.1').title = 'Zakuro déploie les gouttes de Bloody Mary pendant la recherche avec Lynch au N3.'
get('410.0').title = 'Le jeu limite le choix de Borksen à oui ou non. Elle répond oui devant Morena.'
get('417.2').title = 'Yushohi et Chiyamasi trouvent Balsamilco inconscient, attaché à une chaise en 1009.'
get('417.3').title = 'Après le contrôle d’identité de Balsamilco, il est retenu avec Coventoba dans la salle à manger de la 1001.'
get('381.2').title = 'En 1008, Koroabde parle à Rihan. Predator dévore la gardienne de Salé-Salé près du lit.'
get('415.5').title = 'En 1005, Rihan ordonne à Tubeppa de rejoindre la 1001 et observe sa gardienne inactive.'
get('414.2').title = 'Au seuil de la 1009, Chiyamasi commence à charger Muteking. Yushohi se rappelle avoir détecté une seule présence à l’intérieur.'
get('415.2').title = 'Camilla fait couper l’annonce de la loi martiale sans interrompre son massage.'
get('380.14').title = 'Mizuri contrôle les titres VVIP des Zoldyck sur la terrasse du N3. Botobai et Mizaistom interviennent.'
get('418.2').title = 'Les soldats contrôlent les présents en 1004. Tserriednich organise sa veillée à cercueil fermé.'
get('365.1').people = ['maor', 'kurapika']
get('365.1').place = 'Tier 1 - ligne de la 1005 → salon de la 1014'
get('365.0').place = 'Tier 1 - appel de la 1001 → salon de la 1014'
get('415.6').title = 'Tyson avance en sautillant dans le couloir avec Orau et ses gardes, après avoir quitté la 1006.'
get('415.6').place = 'N1 · couloir royal au départ de la 1006'
get('416.3').title = 'Benjamin enfonce la porte de la 1004. Furykov et Butch entrent avec lui. Benjamin tire sur Tserriednich.'
get('415.7').title = 'Ridge rapporte les ordres de Luzurus après son affrontement avec Kanjidol, désormais ligoté dans la 1007. Luzurus et Rice manquent à l’appel.'
get('404.1').title = 'Vict fait diversion derrière Balsamilco. Guidé par les signes de l’homme à l’ordinateur, Halkenburg tire à travers le mur et prend possession de Balsamilco.'
get('404.1').place = 'N2 · tribunal, couloir étroit et angle hors de vue'
get('413.1').title = 'Depuis la 1009, Halkenburg dans le corps de Balsamilco tire vers Benjamin. Benjamin donne ses ordres, vraisemblablement en 1001.'
get('413.1').place = 'N1 · tir depuis la 1009 vers la 1001 présumée, impact inconnu'
get('419.0').title = 'À la sortie de la 1004, Tserriednich estime le rayon de son effet à environ 36 m. Deux soldats devant la 1006 le voient.'
get('419.0').place = 'N1 · entre le seuil de la 1004 et le couloir commun VVIP'
get('419.1').place = 'N1 · entrée du couloir commun VVIP'
get('419.2').place = 'N1 · angle du couloir VVIP, côté accès au banquet'
get('419.2').title = 'À la cinquième seconde, Tserriednich tourne au coin du couloir derrière les soldats. Un soldat entré après l’activation voit ses mouvements réels.'
get('420.1').title = 'Au casino, Tserriednich envisage un tir à la limite des 36 m. Hisoka passe derrière lui avant qu’il tire.'
get('372.0').title = 'Le double de Hanzo interroge Tuffdy dans sa cellule et obtient ses aveux.'
get('399.1').title = 'Les gardes matérialisés de Yokotani expulsent Nobunaga vers la 3101. Hinrigh cache la balise dans la laverie avant de le rejoindre.'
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
    .replace('/*LINKED_TIMES*/', () => linkedTimes.toString()).replace('/*DATA*/', () => JSON.stringify(list).replaceAll('<', '\\u003c')),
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
