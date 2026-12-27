import { linkProclamation } from './proclamationPositions'
import { applyMovements } from './movementReview'
import type { PositionObservation, WorldTimeline } from '@black-whale/world-model'
import type { Frame } from './synchronizedPositions'

// Fixed cohort from 2d9967628. Do not select by current status, which changes after review.
type Review = {
  reason: string
  source?: string
  corroboration?: string
  kind?: 'sighting' | 'deduction'
}
export const reviews = new Map<string, Review>()
function group(refs: string, people: string, decision: Review) {
  for (const ref of refs.split(' '))
    for (const id of people.split(' ')) {
      const key = ref + '/' + id
      if (reviews.has(key)) throw new Error('Duplicate position review ' + key)
      reviews.set(key, decision)
    }
}
group('366.0 366.14', 'chrollo-lucilfer', {
  reason:
    'T. 35, p. 109 · Le repère des quatre heures ouvre la visite des suites. Aucun signal commun ne synchronise la zone 37564 avec les deux plans royaux.',
})
group('366.14', 'sakata', {
  reason:
    'T. 35, p. 120–121 et 125 · Sakata quitte la 1003 sur ordre de Zhang Lei. Il est identifiable avec Hashito à l’entrée de la 1014.',
})
group('366.14', 'prince-zhanglei coventoba', {
  source: '366.10',
  kind: 'deduction',
  reason:
    'T. 35, p. 119–121 et 125 · Zhang Lei demeure à table. Coventoba reste auprès du prince alors que les autres gardes escortent la délégation.',
})
group('366.14', 'musse', {
  source: '366.12',
  kind: 'deduction',
  reason:
    'T. 35, p. 123–125 · Musse surveille la 1002 depuis son poste dans le couloir. Le retour suit dans le même panorama, sans relève signalée.',
})
group('366.14', 'prince-momoze bladge laroc nipaper', {
  source: '366.1',
  kind: 'deduction',
  reason:
    'T. 35, p. 109–110 et 125 · Momoze dort et les gardes déjà en poste tiennent la porte de la 1012. Continuité de cette garde pendant le retour, dont la minute reste estimée.',
})
group(
  '366.14',
  'prince-marayam biscuit-krueger belerainte sevanti-hui-guo-rou naipei saquelle vergei nagmum tuffdy prince-fugetsu illardia ladiolus prince-kacho melody keeney prince-halkenburg nikoraurusu',
  {
    reason:
      'T. 35, p. 109–113 et 125 · Le panorama situe les groupes avant le retour. Le cartouche initial ne date pas la fin de chaque activité ni les changements de service.',
  },
)
group(
  '366.14',
  'prince-salesale swinko-swinko-hui-guo-rou rihan prince-luzurus basho prince-tyson giuliano izunavi prince-tubeppa butch prince-tserriednich theta salkov',
  {
    reason:
      'T. 35, p. 114–118 et 125 · Repas, entretien ou entraînement dans une autre suite. La durée restante au moment du retour est inconnue.',
  },
)
group('366.14', 'prince-camilla duazul-hui-guo-rou prince-benjamin balsamilco-might furykov', {
  reason:
    'T. 35, p. 122–125 · Les plans se suivent sans horloge commune. La conversation en 1001 et le repas en 1002 ne fixent pas la présence à l’arrivée en 1014.',
})
group('369.2', 'queen-oito', {
  reason:
    'T. 35, p. 172–175 · Oito se réveille et participe à la conversation dans la chambre, pendant le bilan de Kurapika.',
})
group('374.0 374.1', 'prince-fugetsu', {
  reason:
    'T. 36, ch. 374 · Cadran à 1 h 27 en 1011 puis passage en 1010 sans second cadran. À 1 h 30, rester en 1011 est une possibilité parmi plusieurs.',
})
group('381.1', 'prince-fugetsu kaiser', {
  reason:
    'T. 37, p. 13–14 · Le retour escorté et la remise à la famille situent la rencontre dans le secteur royal. Ni le numéro de suite ni une zone judiciaire au niveau 2 ne sont établis.',
})
group('381.1', 'keeney', {
  reason:
    'T. 37, p. 11–13 · Keeney reçoit les consignes en 1010 avant le retour. Sa présence à la notification des 72 heures est inconnue.',
})
group('381.1', 'prince-kacho melody', {
  reason:
    'T. 37, p. 11–15 · Kacho et Melody sont en 1010 lors de l’appel. La prestation devant Kaiser suit la notification à Fugetsu. Aucune présence commune des jumelles à cette notification.',
})
group('389.1', 'kurapika bill queen-oito', {
  source: '388.3',
  kind: 'sighting',
  reason:
    'T. 37, p. 163 et 169 · Même quatrième poussée d’aura, même cartouche du jour 10 à 11 h 30. Les trois personnages sont dessinés en 1014.',
})

// Beyond volume 38, use only catalogue continuity. Never turn it into a panel sighting.
group('405.4', 'morena-prudo dogman sodom', {
  reason:
    'Ch. 405 · La préparation précède la recherche dans le cortège. Aucun raccord ne localise la réunion à l’étage du repaire.',
})
group('407.1 409.1', 'morena-prudo borksen', {
  reason:
    'Ch. 407–410 · La négociation se poursuit dans le même local, sans lien établi avec la pièce où Hinrigh a caché son émetteur. Le niveau 2 reste hypothétique.',
})
group('408.0', 'morena-prudo borksen gelato orarge voconte yokotani', {
  reason: 'Ch. 408 · Les témoins entourent la table. Le niveau du local reste incertain.',
})
group('409.0 410.0', 'morena-prudo borksen gelato orarge voconte yokotani', {
  reason:
    'Ch. 409–410 · Le bruit de la porte centrale et la réponse de Morena situent le local entre les niveaux 2 et 3. Le rattachement au N2 sur la carte est approximatif.',
})
group('413.1 413.2 414.3 415.0 415.1', 'nasubi-hui-guo-rou nugui', {
  reason:
    'Ch. 413–415 · La cérémonie précède ces scènes. Aucun horaire de sortie ni second plan de la rotonde ne confirme le maintien des deux témoins.',
})
group('413.1', 'prince-halkenburg', {
  source: '413.0',
  kind: 'deduction',
  reason:
    'Ch. 413 · Le corps déposé lors des funérailles reste à la rotonde. C’est la conscience de Halkenburg qui agit en 1009 dans le corps de Balsamilco.',
})
group('415.0 415.1', 'balsamilco-might', {
  reason:
    'Ch. 413 et 417 · Le corps est retrouvé plus tard en 1009. L’intervalle entre les deux scènes ne permet pas de garantir une présence continue.',
})
group('415.0 415.1', 'bill', {
  reason:
    'Ch. 414–415 · Bill participe à la discussion précédente. Ni la préparation ni la remise des cartes ne précisent son poste.',
})
group('415.1', 'queen-oito shimanu oito-nephew-fake-woble', {
  source: '415.0',
  corroboration: '415.10',
  kind: 'deduction',
  reason:
    'Ch. 415 · Le groupe reste dans la suite 1014 entre la préparation du message et le confinement. Seul Kurapika remet les cartes à Babimyna.',
})
group('414.1 414.2 415.2', 'kanjidol', {
  source: '414.0',
  corroboration: '415.7',
  kind: 'deduction',
  reason:
    'Ch. 414–415 · Ridge surprend Kanjidol en 1007 puis le maîtrise dans cette suite. Les scènes intercalées recouvrent le même affrontement.',
})
group('414.1', 'ridge', {
  reason:
    'Ch. 414 · Ridge reçoit Rice dans la chambre de Luzurus avant de rejoindre la salle de repos.',
})
group('414.2 415.2', 'ridge', {
  source: '414.1',
  corroboration: '415.7',
  kind: 'deduction',
  reason:
    'Ch. 414–415 · Ridge entend Rice avant de rejoindre la salle de repos. Il témoigne ensuite dans la même suite.',
})
group('414.2 415.2', 'basho', {
  source: '414.1',
  corroboration: '415.7',
  kind: 'deduction',
  reason:
    'Ch. 414–415 · Basho reçoit les ordres en 1007 et intervient dans cette même suite lors de la neutralisation de Kanjidol.',
})
group('414.2 415.2 413.5', 'prince-luzurus bharate rice', {
  reason:
    'Ch. 414–415 · Les ordres de Luzurus entraînent plusieurs tâches. Le rapport en 1007 ne suffit pas à situer chacun lors de la préparation en 1009 ou de l’annonce.',
})
group('415.2', 'chiyamasi yushohi', {
  reason:
    'Ch. 414–415 · Le duo attend devant la 1009. La proclamation peut déclencher son entrée, sans instant de franchissement établi.',
})
group('413.5', 'prince-camilla', {
  source: '415.2',
  kind: 'deduction',
  reason:
    'Ch. 413 et 415 · Camilla entend en détention la proclamation de Benjamin. La réception sans délai appréciable est une déduction.',
})

function exactPair(a: Frame, b: Frame) {
  const x = a.moment.time,
    y = b.moment.time
  return x && y && x.earliest === x.latest && y.earliest === y.latest && x.earliest === y.earliest
}
type Index = Map<string, PositionObservation[]>

function anchorsFor(r: Review, byRef: Map<string, Frame>, rows: PositionObservation[]) {
  const refs = [r.source!, ...(r.corroboration ? [r.corroboration] : [])]
  return refs.flatMap((ref) => {
    const eventId = byRef.get(ref)?.moment.eventId
    const row = rows.find(
      (o) => o.eventId === eventId && o.sourceId === ref && o.kind === 'sighting' && !o.supportedBy,
    )
    return row ? [row] : []
  })
}
function usable(r: Review, anchors: PositionObservation[]) {
  return (
    anchors.length === (r.corroboration ? 2 : 1) &&
    anchors.every((a) => a.locationId === anchors[0]!.locationId)
  )
}
function compatible(r: Review, source: Frame, target: Frame) {
  if (r.kind === 'sighting' || r.source === '415.2' || r.source === '415.4' || r.source === '413.5')
    return exactPair(source, target)
  const a = source.moment.time,
    b = target.moment.time
  return a && b && b.latest != null && a.earliest <= b.latest && b.latest <= a.earliest + 5 / 60
}
function addConclusion(
  key: string,
  r: Review,
  context: { byRef: Map<string, Frame>; index: Index },
) {
  if (!r.kind || !r.source) return
  const { byRef, index } = context
  const [ref, id] = key.split('/') as [string, string]
  const target = byRef.get(ref),
    source = byRef.get(r.source)
  if (!target || !source) return
  if (!compatible(r, source, target)) return
  const rows = index.get(id) ?? []
  if (rows.some((o) => o.eventId === target.moment.eventId)) return
  const anchors = anchorsFor(r, byRef, rows)
  if (!usable(r, anchors)) return
  const anchor = anchors[0]!
  rows.push({
    ...anchor,
    eventId: target.moment.eventId,
    sourceIds: [ref, ...anchors.map((a) => a.sourceId)],
    supportedBy: anchors.map((a) => a.eventId),
    kind: r.kind,
    revealedAtChapter: Math.max(target.moment.chapter, ...anchors.map((a) => a.revealedAtChapter)),
  })
}
// Ordering the proclamation before its listeners exposes six further targets.
export const announcementReviews = new Map<string, Review>()
for (const id of ['kanjidol', 'ridge', 'basho', 'chiyamasi', 'yushohi']) {
  announcementReviews.set('413.5/' + id, reviews.get('415.2/' + id)!)
}
for (const id of ['prince-tserriednich', 'salkov']) {
  announcementReviews.set('413.5/' + id, {
    source: '415.4',
    kind: 'deduction',
    reason: 'Ch. 415 · Salkov observe le Zetsu du prince en 1004 pendant la diffusion.',
  })
}
announcementReviews.set('415.2/prince-benjamin', {
  source: '413.5',
  kind: 'deduction',
  reason:
    'Benjamin prononce le message depuis la 1001. La réaction de Camilla est placée à la même minute, sous réserve du délai de diffusion.',
})

export function applyReviews(frames: Map<string, Frame>, index: Index, timeline: WorldTimeline) {
  const byRef = new Map<string, Frame>()
  for (const f of frames.values())
    if (!f.moment.eventId.startsWith('phase:')) for (const s of f.scenes) byRef.set(s.id, f)
  linkProclamation(byRef, index)
  for (const rows of [reviews, announcementReviews])
    for (const [key, r] of rows) addConclusion(key, r, { byRef, index })
  applyMovements({ timeline, byRef, index })
  return byRef
}
