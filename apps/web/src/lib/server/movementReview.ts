import { positionAt, type WorldTimeline, type PositionObservation } from '@black-whale/world-model'
import type { Frame } from './synchronizedPositions'

// Fixed set of scene/body pairs still hypothetical at c71319c90.
export const movementReviews = new Map<string, string>()
function check(refs: string, people: string, note: string) {
  for (const ref of refs.split(' '))
    for (const person of people.split(' ')) {
      const key = ref + '/' + person
      if (movementReviews.has(key)) throw new Error('Duplicate movement review ' + key)
      movementReviews.set(key, note)
    }
}
check(
  '366.0 366.14',
  'chrollo-lucilfer',
  'Le plan de la zone 37564 ne partage ni messager ni déplacement avec les suites. Le même horaire affiché à 16 h provient de repères différents.',
)
check(
  '366.14',
  'prince-marayam biscuit-krueger belerainte sevanti-hui-guo-rou naipei saquelle vergei',
  'La rencontre de Biscuit avec Hanzo en 368.2 est postérieure. Le parcours de Sakata et Hashito depuis la 1003 ne passe pas par un poste attesté de la 1013.',
)
check(
  '366.14',
  'nagmum tuffdy',
  'La relève en 1012 distingue les gardes en poste des gardes au repos. L’agression en 368.1 ne localise pas les deux hommes à la minute du retour en 1014.',
)
check(
  '366.14',
  'prince-fugetsu illardia ladiolus prince-kacho melody keeney',
  'Les suites 1010 et 1011 sont distinctes. Le cours du lendemain et les passages ultérieurs de Fugetsu ne datent aucun mouvement des deux escortes à 16 h.',
)
check(
  '366.14',
  'prince-halkenburg nikoraurusu',
  'Le réveil en 1009 réunit la garde autour de Halkenburg. Il ne donne aucun signal commun avec l’arrivée de la délégation en 1014.',
)
check(
  '366.14',
  'prince-salesale swinko-swinko-hui-guo-rou rihan prince-luzurus basho prince-tyson giuliano izunavi prince-tubeppa butch',
  'Les échanges dans les suites 1005 à 1008 ne jalonnent pas le trajet de l’escorte. Une affectation à la garde ne garantit pas la présence pendant ce trajet.',
)
check(
  '366.14',
  'prince-tserriednich theta salkov',
  'Theta et Tserriednich sont de nouveau en 1004 en 368.4. La simulation place cet échange à partir de 20 h 15 et ne démontre pas un entraînement continu. Salkov n’y est pas situé.',
)
check(
  '366.14',
  'prince-camilla duazul-hui-guo-rou',
  'Le poste de Musse dans le couloir ne lui donne pas une vue continue de la table en 1002. Il ne peut pas confirmer le maintien des deux convives.',
)
check(
  '366.14',
  'prince-benjamin balsamilco-might furykov',
  'L’ordre donné à Babimyna relie les suites 1001 et 1014. Le soldat est déjà arrivé quand revient la délégation. Son trajet ne date plus la position des trois hommes en 1001.',
)
check(
  '374.0 374.1',
  'prince-fugetsu',
  'À 1 h 30, l’arrivée chez Kacho peut déjà avoir eu lieu ou rester à venir. Même la fenêtre simulée de 374.3 chevauche cette minute. Le trajet Nen échappe aux temps de marche.',
)
check(
  '405.4',
  'morena-prudo dogman sodom',
  'Les recherches de Dogman et Sodom dans le cortège impliquent un départ. Ni l’origine du trajet ni sa durée ne relient cette réunion à la balise de Hinrigh.',
)
check(
  '407.1 409.1',
  'morena-prudo borksen',
  'Le face-à-face lie les deux joueuses pendant le jeu. Le dernier contact signalé par Otocin et la proclamation bornent la partie, sans localiser la table au niveau 2.',
)
const gameParticipants = 'morena-prudo borksen gelato orarge voconte yokotani'
check(
  '408.0',
  gameParticipants,
  'Les positions autour de la table situent les témoins entre eux. La balise de Hinrigh ne localise pas la salle de jeu.',
)
check(
  '409.0',
  gameParticipants,
  'Borksen entend et ressent la fermeture de la porte centrale. Morena confirme que la salle est entre les niveaux 2 et 3. La proximité du centre reste une hypothèse.',
)
check(
  '410.0',
  gameParticipants,
  'À la réponse, les témoins se sont écartés. Ils entendent Morena puis se retournent vers Borksen. Leur retour autour de la table intervient après le choix.',
)
check(
  '413.1 413.2 414.3 415.0 415.1',
  'nasubi-hui-guo-rou nugui',
  'Le corps de Halkenburg reste à la rotonde, mais ni Nasubi ni Nugui ne sont immobilisés avec lui. La chaîne de 13 h 45 à 13 h 50 ne rapporte pas leur départ ni une seconde observation.',
)
check(
  '415.0 415.1',
  'bill',
  'Kurapika remet les cartes à Babimyna. Oito, Shimanu et le bébé sont revus en 1014, mais Bill ne figure pas dans le second groupe. Leur maintien ne suffit pas à le situer.',
)
check(
  '415.0 415.1',
  'balsamilco-might',
  'À 13 h 50, cinq minutes au plus après 413.1, le corps de Balsamilco est probablement encore en 1009. Yushohi et Chiyamasi se postent devant cette porte puis le trouvent à l’intérieur. Une sortie suivie d’un retour reste possible.',
)
check(
  '414.2',
  'prince-luzurus rice bharate',
  'À 14 h 10, Bharate observe les soldats depuis le seuil extérieur de la 1007. Rice va prévenir Luzurus et Basho à l’intérieur. Yushohi et Chiyamasi y préparent ensemble leur entrée. Ce recoupement vaut pour le rapport, avant la dispersion possible.',
)
check(
  '415.2 413.5',
  'prince-luzurus rice bharate',
  'Cinq minutes après le rapport en 1007, les ordres de désarmement peuvent avoir séparé le groupe. Seul Basho est de nouveau situé avec Ridge et Kanjidol en 415.7.',
)
check(
  '415.2',
  'chiyamasi yushohi',
  'Le binôme se prépare devant la 1009 puis est retrouvé à l’intérieur. Les dix secondes minimales simulées avant la découverte ne datent pas le franchissement du seuil.',
)

const royal = 'tier-1-royal-residential-sector'
const room7 = royal + '-room-1007',
  room9 = royal + '-room-1009',
  door = royal + '-corridor-outside-room-1009'
const soldiers = ['yushohi', 'chiyamasi']
type Context = {
  timeline: WorldTimeline
  index: Map<string, PositionObservation[]>
  byRef: Map<string, Frame>
}
type Evidence = [string, string, string[]]
function witnessed(c: Context, [ref, place, people]: Evidence) {
  const target = c.byRef.get(ref)?.moment
  if (!target?.time) return false
  return people.every((id) => {
    const result = positionAt({ ...c.timeline, target }, c.index.get(id) ?? [])
    return (
      result.status === 'CONFIRMED' && result.locationId === place && result.sourceIds.includes(ref)
    )
  })
}
function point(f?: Frame) {
  const t = f?.moment.time
  return t && t.earliest === t.latest ? t.earliest : undefined
}
function posted(c: Context) {
  const t = point(c.byRef.get('414.2'))
  return t !== undefined && witnessed(c, ['414.2', door, soldiers])
}
// A known departure, a conflicting place or a Nen transit breaks the proposed stay.
function uninterrupted(c: Context) {
  const ids = c.timeline.moments.map((m) => m.eventId)
  const from = ids.indexOf(c.byRef.get('413.1')!.moment.eventId)
  const to = ids.indexOf(c.byRef.get('417.2')!.moment.eventId)
  if (from < 0 || to <= from) return false
  const interval = new Set(ids.slice(from + 1, to))
  return !c.index
    .get('balsamilco-might')!
    .some((row) => interval.has(row.eventId) && !row.supportedBy && row.locationId !== room9)
}
function discovery(c: Context) {
  const report = point(c.byRef.get('414.2')),
    order = point(c.byRef.get('413.5'))
  const found = c.byRef.get('417.2')?.moment.time
  return (
    report !== undefined &&
    order !== undefined &&
    found &&
    report < order &&
    order <= found.earliest &&
    witnessed(c, ['417.2', room9, [...soldiers, 'balsamilco-might']])
  )
}
function conclude(c: Context, key: string, refs: string[]) {
  const [ref, id] = key.split('/') as [string, string]
  const target = c.byRef.get(ref)?.moment
  const rows = c.index.get(id)
  if (!target || !rows) return
  const result = positionAt({ ...c.timeline, target }, rows)
  if (
    result.status !== 'POSSIBLE' ||
    result.method !== 'persistence' ||
    !result.sourceIds.includes(refs[0]!)
  )
    return
  const support = refs.map((k) => c.byRef.get(k)!.moment)
  rows.push({
    kind: 'deduction',
    eventId: target.eventId,
    sourceId: ref,
    sourceIds: [ref, ...refs],
    locationId: result.locationId,
    supportedBy: support.map((m) => m.eventId),
    revealedAtChapter: Math.max(target.chapter, ...support.map((m) => m.chapter)),
  })
}
export function applyMovements(c: Context) {
  if (!posted(c)) return
  const group = ['prince-luzurus', 'rice', 'bharate']
  if (
    point(c.byRef.get('414.1')) === point(c.byRef.get('414.2')) &&
    witnessed(c, ['414.1', room7, ['prince-luzurus', 'rice', 'basho']]) &&
    witnessed(c, ['414.1', royal, ['bharate']])
  )
    for (const id of group) conclude(c, '414.2/' + id, ['414.1', '414.2'])
  if (!witnessed(c, ['413.1', room9, ['balsamilco-might']]) || !discovery(c) || !uninterrupted(c))
    return
  for (const ref of ['415.0', '415.1'])
    conclude(c, ref + '/balsamilco-might', ['413.1', '414.2', '413.5', '417.2'])
}
