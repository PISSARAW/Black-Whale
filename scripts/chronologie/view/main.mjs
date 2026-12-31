export function mountChronology({ data, graph170, graph176, edges43 }, viewer) {
  const el = (id) => document.getElementById(id)
  const index = new Map(data.map((r) => [r.id, r]))
  const audit = data.filter((r) => r.audit)
  const effective = (r) => r.model ?? r
  const wide = (r) => effective(r).hi - effective(r).lo > 3600
  const kinds = {
    scenario: 'Scénario conditionnel',
    bound: 'Repère recoupé',
    open: 'Raccord incomplet',
    past: 'Hors voyage',
    relative: 'Temps relatif',
  }
  const stampMinute = (n) => fmt(n - (n % 60))
  const shifted = (n) => (n < 0 ? 'J−1 ' : n >= 86400 ? 'J+1 ' : '') + fmt((n + 86400) % 86400)
  const delta = (n) =>
    (n < 0 ? '−' : '+') +
    Math.floor(Math.abs(n) / 60) +
    ' min ' +
    String(Math.abs(n) % 60).padStart(2, '0') +
    ' s'
  function localLabel(o) {
    return (
      (o.label ? 'N' : 'Ch. ' + o.origin) +
      ' ' +
      delta(o.lo) +
      (o.hi === o.lo ? '' : ' à ' + delta(o.hi))
    )
  }
  function add(parent, tag, s) {
    const e = document.createElement(tag)
    e.textContent = s
    parent.append(e)
    return e
  }
  function fmt(n) {
    return [Math.floor(n / 3600), Math.floor(n / 60) % 60, ...(n % 60 ? [n % 60] : [])]
      .map((v) => String(v).padStart(2, '0'))
      .join(':')
  }
  function label(r) {
    if (r.day === null) return r.basis === 'Non daté' ? 'Jour inconnu' : 'Hors voyage'
    if (Math.floor(r.lo / 60) === Math.floor(r.hi / 60) && r.hi - r.lo === 59)
      return stampMinute(r.lo)
    return r.lo === r.hi
      ? fmt(r.lo)
      : !r.lo && r.hi === 86399
        ? 'Heure ouverte'
        : !r.lo
          ? 'Jusqu’à ' + fmt(r.hi)
          : r.hi === 86399
            ? 'Dès ' + fmt(r.lo)
            : fmt(r.lo) + ' – ' + fmt(r.hi)
  }
  const oneMinute = (x) => Math.floor(x.lo / 60) === Math.floor(x.hi / 60)
  const narrower = (x) => x.hi - x.lo < x.previous[1] - x.previous[0]
  const ui = {
    el,
    add,
    stampMinute,
    shifted,
    delta,
    localLabel,
    fmt,
    label,
    kinds,
    oneMinute,
    wide,
    effective,
    narrower,
  }
  const catalogue = { data, index, audit }
  const projection = viewer.mountProjection(ui, catalogue, viewer.linkedTimes)
  const clocks = viewer.mountClocks(ui, catalogue, {
    graph170,
    graph176,
    edges43,
    propagate: viewer.propagate,
    showAudit,
  })
  const readings = data.filter((r) => r.reading)
  el('coverage').textContent =
    'Chapitres 407 à 420 · ' +
    data.filter((r) => r.sequence).length +
    ' scènes vérifiées sur traduction. La proclamation de 14 h 15 sépare le récit de Morena des questions de Borksen. En 1013, la radio prévient les gardes dès 14 h. Dans le bilan initial des ' +
    audit.length +
    ' scènes réexaminées, ' +
    audit.filter((r) => r.audit.kind === 'bound').length +
    ' ont un nouveau créneau d’une heure ou moins par recoupement et ' +
    audit.filter((r) => r.audit.kind === 'scenario' && !wide(r)).length +
    ' autres sous hypothèses. Il en reste ' +
    audit.filter(wide).length +
    ' au-delà d’une heure, dont ' +
    audit.filter((r) => !r.day).length +
    ' souvenirs hors voyage. ' +
    readings.length +
    ' extraits dans Livres, soit ' +
    readings.reduce((n, r) => n + r.reading.lines.length, 0) +
    ' cases ou groupes de cases.'
  const day = el('day'),
    minute = el('minute'),
    tier = el('tier'),
    query = el('query'),
    precision = el('precision')
  for (let i = 1; i <= 12; i++) day.add(new Option('Jour ' + i, i))
  day.add(new Option('Sans jour attribué', 'x'))
  for (const i of ['1', '2', '3', '4', '5', '—'])
    tier.add(new Option(i === '—' ? 'Non attribué' : 'Tier ' + i, i))
  const select = viewer.createFilters(ui, clocks)
  const reviews = viewer.createReviews(ui, projection)
  const evidence = viewer.createEvidence(ui, index, projection)
  const notes = viewer.createNotes(ui, index, clocks)
  const article = viewer.createArticle(ui, clocks, { index, reviews, evidence, notes })
  function draw() {
    const filters = {
      day: day.value,
      minute: minute.value,
      tier: tier.value,
      query: query.value,
      precision: precision.value,
      simulate: el('simulate').checked,
    }
    const { selected, mode } = select(data, filters)
    showCount(selected, mode)
    el('results').replaceChildren()
    for (const r of selected) el('results').append(article(r, mode))
  }
  function showCount(selected, { use176, crossing, continuous, batch176 }) {
    el('count').textContent =
      selected.length +
      ' / ' +
      data.length +
      ' scènes' +
      (minute.value ? ' · heures ouvertes exclues' : '')
    if (use176)
      el('count').textContent +=
        ' · Recherche sur le début indiqué. L’exemple est le milieu du créneau compatible, sans préférence statistique.'
    if ((continuous || batch176) && !crossing && !use176)
      el('count').textContent +=
        ' · Horaires du catalogue. Cochez les créneaux simulés pour voir la lecture continue.'
    if (crossing)
      el('count').textContent +=
        ' · Exemple au milieu des intervalles compatibles, à 2–3 mots/s. La recherche couvre tout le créneau.'
  }

  function showAudit(value) {
    day.value = minute.value = tier.value = query.value = ''
    precision.value = value
    el('simulate').checked = true
    draw()
  }
  el('reviewAll').onclick = () => showAudit('audit')
  for (const id of [
    'review43',
    'minute43',
    'open43',
    'replay61',
    'narrow61',
    'next420',
    'game410',
    'batch12',
    'batch13',
    'gain13',
    'batch14',
    'gain14',
    'batch16',
    'gain16',
    'batch21',
    'royal21',
    'batch23',
    'split23',
    'routes26',
    'routesgain',
    'overlap',
    'montage',
    'montagegain',
    'sync',
    'eighth',
    'seventh',
    'seventhgain',
    'sixth',
    'sixthgain',
    'fifth',
    'fifthgain',
    'fourth',
    'fourthgain',
    'third',
    'thirdgain',
    'second',
    'newgain',
  ])
    el(id).onclick = () => showAudit(id)
  el('reviewLeft').onclick = () => showAudit('remaining')
  el('simulate').onchange = draw
  el('filters').oninput = draw
  el('filters').onsubmit = (e) => e.preventDefault()
  el('filters').onreset = () => {
    el('simulate').checked = false
    queueMicrotask(draw)
  }
  for (const b of document.querySelectorAll('[data-preset]'))
    b.onclick = () => {
      el('filters').reset()
      ;[day.value, minute.value, query.value] = b.dataset.preset.split('|')
      precision.value = '3600'
      if (!minute.value) precision.value = ''
      draw()
    }
  draw()
  return { draw, label }
}
