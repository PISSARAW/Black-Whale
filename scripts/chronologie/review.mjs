import { reviewLaterDays } from './review-later-days.mjs'
import { reviewDaysNineTen } from './review-days-nine-ten.mjs'
import { reviewOpening } from './review-opening.mjs'
import { negotiation } from './next-chapters.mjs'
import { propagate } from './constraints.mjs'
import assert from 'node:assert/strict'

// Fixed cohort from ec3defcd2. A review concerns the start of the named excerpt.
// A path with a missing delay is restarted as a relative sequence, never at midnight.
export function review(rows) {
  const get = (id) => {
    assert(rows.has(id), id)
    return rows.get(id)
  }
  const cohort = [...rows.values()].filter((r) => {
    const t = r.model ?? r
    return t.hi - t.lo > 3600
  })
  assert.equal(cohort.length, 123)
  const deltas = []
  const targets = new Set(cohort.map((r) => r.id))
  const h = (hour, minute = 0) => hour * 3600 + minute * 60
  const hp = 'Timeline'
  function entry(id, note, source = hp) {
    const r = get(id)
    assert(targets.has(id) && !r.audit, id)
    r.audit = { note, source, previous: [r.lo, r.hi], kind: r.day ? 'open' : 'past' }
    return r
  }
  function ref(id, [lo, hi], { note, source = hp }) {
    const r = entry(id, note, source)
    r.lo = Math.max(r.lo, lo)
    r.hi = Math.min(r.hi, hi)
    assert(r.lo <= r.hi, id)
    r.audit.kind = r.hi - r.lo <= 3600 ? 'bound' : 'open'
    r.basis = 'Recoupement'
    return r
  }
  function model(id, [lo, hi], { anchor, note, source = hp, steps = [] }) {
    const r = get(id).audit ? get(id) : entry(id, note, source)
    assert(!r.model, id)
    if (r.audit.note !== note) r.audit.note += ' ' + note
    r.model = { lo: Math.max(lo, r.lo), hi: Math.min(hi, r.hi), anchor, steps: [...steps, note] }
    assert(r.model.lo <= r.model.hi, id)
    r.audit.kind = 'scenario'
    return r
  }
  function step(id, parent, { min, max, note, source = hp }) {
    const p = get(parent),
      base = p.model ?? p
    assert(p.day === get(id).day && min <= max && base.hi - base.lo < 86399, id)
    deltas.push([parent, id, min, max, note])
    return model(id, [base.lo + min, base.hi + max], {
      anchor: parent,
      note,
      source,
      steps: [
        ...(p.model?.steps ?? []),
        parent + ' → ' + id + ' · décalage entre débuts de ' + min + ' à ' + max + ' s.',
      ],
    })
  }
  function next(id, parent, { min, max, note, source = hp }) {
    const t = get(parent).reading
    return step(id, parent, { min: t.min + min, max: t.max + max, note, source })
  }
  function relative(id, origin, { lo, hi, note, source = hp }) {
    const r = entry(id, note, source)
    assert.equal(r.day, get(origin).day, id)
    r.audit.kind = 'relative'
    r.audit.offset = { origin, lo, hi }
    return r
  }
  function local(id, parent, { min, max, note, source = hp }) {
    const p = get(parent),
      o = p.audit.offset,
      t = p.reading
    return relative(id, o.origin, { lo: o.lo + t.min + min, hi: o.hi + t.max + max, note, source })
  }
  function correct(id, { title, place, people, reason }) {
    const r = get(id)
    r.alternative = reason
    Object.assign(r, { title, place, people })
  }
  reviewOpening({ get, model, next, ref, h, entry, step, relative, local })
  const { ben } = reviewDaysNineTen({
    correct,
    get,
    entry,
    model,
    step,
    next,
    ref,
    h,
    relative,
    local,
  })
  reviewLaterDays({ entry, ref, h, model, get, step, relative, negotiation })
  // Bound the apparent shooting from both ends of Benjamin’s itinerary.
  const raid = get('418.1'),
    arrival = get('410.2')
  const earliest = Math.max(raid.lo, get('413.5').lo + 120)
  const latest = Math.min(raid.hi, arrival.hi - 180)
  model('418.2', [earliest + 15, latest + 300], {
    anchor: '416.3 = 418.1, puis 417.0',
    note: 'Scénario continu. Benjamin consacre au moins 2 min à Camilla et au trajet avant le tir, puis au moins 3 min à la 1001 et au Bureau après le tir. Si la préparation de la veillée commence 15 s à 5 min après le tir, elle se déroule en parallèle du départ de Benjamin.',
    source: 'Chapter_418',
  })
  nextRoute()
  function nextRoute() {
    step('418.3', '418.2', {
      min: 120,
      max: 900,
      note: 'Testament, armes dans le cercueil, lecture de Salkov et déguisement en 2 à 15 min. Les 3 h 48 d’aura restantes sont une réserve, pas une heure de départ.',
      source: 'Chapter_418',
    })
    step('419.0', '418.3', {
      min: 10,
      max: 180,
      note: 'De la 1004 au premier essai en 10 s à 3 min. Les 36 m sont la portée du pouvoir, pas la longueur mesurée du couloir.',
      source: 'Chapter_419',
    })
    step('419.1', '419.0', {
      min: 10,
      max: 180,
      note: 'Essai de distance puis approche des quatre premiers soldats en 10 s à 3 min. Leurs morts précèdent l’activation contre les autres.',
      source: 'Chapter_419',
    })
    step('419.2', '419.1', {
      min: 2,
      max: 90,
      note: 'De 2 à 90 s pour les quatre attaques et la reprise du Zetsu dans ce scénario. Les dix secondes prédites ne sont pas un temps mort à chaque case.',
      source: 'Chapter_419',
    })
    step('419.3', '419.2', {
      min: 10,
      max: 300,
      note: 'Réaction de l’armée après les pertes et les témoignages, si l’ordre de verrouillage prend 10 s à 5 min. Le prince n’assiste pas au poste de commandement.',
      source: 'Chapter_419',
    })
    get('419.3').people = []
    step('419.4', '419.3', {
      min: 20,
      max: 420,
      note: 'Le prince constate le retrait de la voie A avant le casino. Scénario de 20 s à 7 min pour le retrait et le passage dans les couloirs déserts.',
      source: 'Chapter_419',
    })
    step('420.0', '419.4', {
      min: 0,
      max: 60,
      note: 'Entre l’entrée au casino et la première inspection, 0 à 60 s. La découverte des patrouilles ne date pas leur mort.',
      source: 'Chapter_420',
    })
    step('420.1', '420.0', {
      min: 5,
      max: 180,
      note: 'Observation des blessures et marche vers la machine en 5 s à 3 min. La partie d’Hisoka au ch. 405 n’a pas de durée connue.',
      source: 'Chapter_420',
    })
    step('420.2', '420.1', {
      min: 0,
      max: 60,
      note: 'Hypothèse d’activation dans la minute suivant la rencontre. Le geste fatal appartient à la vision des dix prochaines secondes et ne se rejoue pas dans le temps réel.',
      source: 'Chapter_420',
    })
    step('420.3', '420.2', {
      min: 15,
      max: 300,
      note: 'Après l’esquive, recherche de la sortie et descente de l’escalier en 15 s à 5 min. Le pont est toujours au niveau 1. Une pause au casino déplacerait l’arrivée.',
      source: 'Chapter_420',
    })
  }
  for (const [id, note] of [
    [
      '394.2',
      'Le tir appartient au souvenir des soldats. La conversation près de C31 est à bord, mais aucune horloge du voyage ne date la formation.',
    ],
    [
      '395.1',
      'La cassette précède le doublage. Le déplacement à l’église est coupé et précède le voyage de plusieurs années.',
    ],
    [
      '396.0',
      'La représentation et la répétition suivante sont des séances différentes. Le temps de lecture de la cassette ne donne pas l’heure de début.',
    ],
    [
      '397.0',
      'L’absence de Sarasa déclenche les recherches. Les trajets à Meteor City et l’attente avant la découverte sont élidés.',
    ],
    [
      '397.1',
      'La découverte du sac précède les décisions de Chrollo. La durée du deuil et les intervalles entre conversations sont inconnus.',
    ],
  ])
    entry(id, note, 'Chapter_' + id.split('.')[0])
  // Reconcile both ends of a trip, using a separate copy for conditional edges.
  // The midpoint of two feasible schedules remains feasible for difference constraints.
  const routes = [
    ['359.2', '359.4', 60, 600, 'Retour de la réception vers la 1014'],
    ['359.4', '360.0', 0, 120, 'Découverte puis interrogatoire dans le même secteur'],
    ['386.5', '389.0', 99, 1327, 'Réaction, convocation, déplacement de Kanjidol'],
    ['390.4', '391.1', 48, Infinity, 'Fin de l’interrogatoire du client avant le départ du duo'],
    ['411.4', '411.5', 0, 959, 'Même séance, chambre attenante'],
    ['415.3', '417.3', 60, Infinity, 'Coventoba quitte la 1003 avant la détention'],
    ['415.5', '417.1', 30, Infinity, 'Ordre en 1005 puis trajet de Tubeppa en 1001'],
    ['415.6', '417.1', 30, Infinity, 'Trajet de Tyson de la 1006 vers la 1001'],
    ['413.5', '416.0', 0, Infinity, 'Benjamin quitte la 1001 après l’annonce'],
    ['416.0', '416.1', 0, Infinity, 'Camilla puis sacrifice de Moswana'],
    ['416.1', '416.3', 15, Infinity, 'Benjamin rejoint la 1004'],
    ['416.2', '416.3', 0, Infinity, 'Consignes à Salkov avant le tir'],
    ['416.3', '418.1', 0, 0, 'Même tir, deux perceptions'],
    [
      '413.5',
      '416.3',
      120,
      Infinity,
      'Au moins deux minutes pour le premier déplacement et la confrontation',
    ],
    ['416.3', '417.0', 0, Infinity, 'Mort apparente puis ordre d’arrestation'],
    ['417.0', '417.1', 30, Infinity, 'Retour de Benjamin vers la 1001'],
    ['417.1', '410.2', 60, Infinity, 'Benjamin rejoint le Bureau judiciaire'],
    ['416.3', '410.2', 180, Infinity, 'Au moins trois minutes après le tir pour les deux étapes'],
    ['418.1', '418.2', 15, 300, 'Préparation de la veillée après le tir'],
    ['417.0', '418.2', 0, Infinity, 'Benjamin croit le prince mort avant la veillée'],
    ['417.2', '417.3', 60, 1200, 'Déplacement du corps de Balsamilco'],
    ['419.2', '419.4', 0, Infinity, 'Le prince rejoint le casino après les essais'],
    ...deltas,
  ]
  const times = new Map(
    [...rows].map(([id, r]) => [
      id,
      { day: r.day, lo: (r.model ?? r).lo, hi: (r.model ?? r).hi, why: '' },
    ]),
  )
  propagate(times, routes)
  applyScenarioTimes(times, get)
  recordRoutes(routes, times, get)
  const trio = ['hinrigh-biganduffno', 'lynch-fullbokko', 'zakuro-custard']
  get('390.2').people = trio
  get('390.4').people = trio.slice(1)
  get('390.5').people = trio.slice(0, 1)
  get('392.1').title = 'Lynch tente de frapper Bonolenov déguisé en Hisoka. Il la neutralise.'
  get('398.0').people.push('phinks-magcub', 'feitan-portor', 'keni-wang')
  get('398.2').place = 'Tier 2 supposé · pièce aux sept portes'
  get('406.2').place = 'Tier 3 - place de l’escalier central'
  get('406.3').place = get('406.2').place
  get('418.3').people = ['prince-tserriednich']
  get('417.4').place = 'Rapport · trajet antérieur vers le niveau 2, lieu de transmission inconnu'
  get('386.5').people = [...ben, 'prince-luzurus', 'basho']
  get('405.2').tier = '3'
  get('375.1').basis = 'Borne indicative'
  get('404.1').basis = 'Recoupement'
  for (const r of cohort) completeAudit(r)
}
function applyScenarioTimes(times, get) {
  for (const [id, t] of times) {
    const r = get(id)
    if (r.audit?.kind === 'scenario') {
      r.model.lo = t.lo
      r.model.hi = t.hi
    }
    if (r.audit && ['bound', 'scenario'].includes(r.audit.kind))
      r.audit.example = Math.floor((t.lo + t.hi) / 2)
  }
}

function recordRoutes(routes, times, get) {
  for (const [left, right, min, max, detail] of routes) {
    const u = times.get(left),
      v = times.get(right)
    const diff = Math.floor((v.lo + v.hi) / 2) - Math.floor((u.lo + u.hi) / 2)
    assert(min <= diff && diff <= max, left + ' → ' + right)
    for (const id of [left, right]) {
      const audit = get(id).audit
      if (audit)
        (audit.routes ??= []).push({
          left,
          right,
          min,
          max: Number.isFinite(max) ? max : null,
          detail,
        })
    }
  }
}

function completeAudit(r) {
  assert(r.audit, 'Fiche manquante ' + r.id)
  if (r.audit.kind === 'open' && r.model) r.audit.kind = 'scenario'
  const m = r.model ?? r
  assert(r.lo <= m.lo && m.lo <= m.hi && m.hi <= r.hi, r.id)
  // Only short continuous excerpts get a clock. Do not interpolate across cuts.
  if (
    r.reading &&
    !r.reading.clock &&
    m.hi - m.lo <= 3600 &&
    !['386.5', '386.6', '389.5', '390.5', '391.0', '388.1', '384.1', '384.2'].includes(r.id)
  ) {
    r.reading.clock = r.reading.offsets.map(([l, u, , y]) => [
      m.lo + Math.floor(l),
      m.hi + Math.ceil(u + y),
    ])
  }
}
