export function mountClocks(
  { el, add, fmt, label, oneMinute, stampMinute, delta },
  { data, index },
  { graph170, graph176, edges43, propagate, showAudit },
) {
  const action43 = (r) =>
    ({
      410.1: 'Un soldat signale les trois disparitions en 3101.',
      414.3: 'Kurapika évoque ses amis avant la réponse d’Oito sur la poste.',
      415.1: 'Kurapika présente les huit cartes à Babimyna.',
      '417.0': 'Benjamin commente le tir en 1004 avant les arrestations.',
      411.5: 'Sarahell situe le bébé dans la chambre attenante de la 1014.',
      413.2: 'Benjamin ordonne de gagner la 1009, juste avant les symptômes.',
      415.7: 'Ridge raconte son intervention contre Kanjidol en 1007.',
      416.2: 'Tserriednich demande son arme à Salkov.',
      417.3: 'Balsamilco et Coventoba sont déjà placés en détention.',
      418.2: 'Salkov lit les dernières volontés de Tserriednich.',
    })[r.id] ?? r.title
  const focus176 = {
    '373.0': 'Camilla ouvre la porte de la 1002 face à Musse.',
    373.1: 'Camilla tombe. Le chat intervient contre Musse.',
    373.2: 'Les gardes rejoignent Camilla avant sa marche vers Benjamin.',
    369.5: 'Décision d’activer Silent Majority après l’appel au silence.',
    '372.0': 'Fin des aveux de Tuffdy à Hanzo.',
    376.3: 'Cleapatro rend sa décision avant la séparation des escortes.',
    377.2: 'Chrollo quitte la réunion avec Bonolenov et Shizuku.',
    380.13: 'Le messager interrompt Mizaistom.',
    385.3: 'Theta s’effondre devant Salkov.',
    392.1: 'Lynch et Zakuro approchent du faux Hisoka.',
    398.2: 'Hinrigh atterrit dans le repaire avant Nobunaga.',
    '400.0': 'Nobunaga retrouve Phinks et Feitan.',
    '405.0': 'Hisoka demande une carte au casino.',
    405.1: 'Bonolenov repère le véritable Hisoka.',
    405.2: 'Lynch frappe le faux Hisoka au niveau 3.',
    shot: 'Salve de Musse',
    transfer: 'Transmission supposée à Benjamin à la mort de Musse',
    revival: 'Camilla rouvre les yeux',
    reply: 'Benjamin situe la confrontation dans l’après-midi',
    attack: 'Camilla tire sur Benjamin en 1001',
    control: 'Fin supposée du contrôle de Halkenburg',
    entry: 'Passage de Nobunaga au seuil de la 3101',
    oyster: 'Transformation de l’émetteur',
    return: 'Retour de l’émetteur à sa forme initiale',
    announcement: 'Début du message entendu par la Brigade',
  }
  const active176 = (r) => focus176[r.id] ?? action43(r)
  const checks176 = {
    review176: () => true,
    priority176: (x) => x.priority,
    gain176: (x) => x.gain > 0,
    minute176: oneMinute,
    open176: (x) => !oneMinute(x),
    wide176: (x) => x.hi - x.lo > 3600,
  }
  const items176 = data
    .filter((r) => r.refined)
    .sort(
      (a, b) => Number(b.refined.priority) - Number(a.refined.priority) || a.id.localeCompare(b.id),
    )
  const total176 = (key) => items176.filter((r) => checks176[key](r.refined)).length
  el('summary176').textContent =
    total176('gain176') +
    ' intervalles resserrés, dont ' +
    total176('minute176') +
    ' dans une seule minute. ' +
    total176('wide176') +
    ' dépassent encore une heure. ' +
    total176('open176') +
    ' restent compatibles avec plusieurs minutes. Les résultats supposent notamment des trajets directs et des dialogues à 2–3 mots/s. Chaque fiche précise les hypothèses.'
  for (const key of Object.keys(checks176)) el(key).onclick = () => showAudit(key)
  const points176 = new Map(
    graph176.clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]),
  )
  const beats176 = {
    '373.0': ['shot'],
    373.1: ['transfer', 'revival'],
    373.2: ['reply', 'attack'],
    404.2: ['control'],
    '405.0': ['395.0'],
    405.1: ['395.0'],
    '406.0': ['entry', 'announcement', 'return'],
  }
  const name176 = (id) => (index.has(id) ? id + ' · ' + active176(index.get(id)) : focus176[id])
  for (const id of [
    ...graph176.clocks.filter(([id]) => !index.has(id)).map(([id]) => id),
    ...items176.map((r) => r.id),
  ]) {
    const w = points176.get(id)
    el('anchor176').add(new Option('J' + w.day + ' · ' + name176(id), id))
  }
  function project176() {
    projectClock(176, { points: points176, graph: graph176, name: name176 })
  }
  function showWindows({ out, id }, windows, { points, name }) {
    for (const [key, w] of [...windows].sort((a, b) => a[1].lo - b[1].lo)) {
      const old = points.get(key)
      if (key !== id && old.lo === w.lo && old.hi === w.hi) continue
      add(
        out,
        'p',
        label(w) + ' · ' + name(key) + (key === id ? ' (repère)' : ' · avant ' + label(old)),
      )
    }
  }

  function clockInterval(batch, time) {
    const exact = batch === 170 && el('second170').checked
    const [h, m, s = 0] = time.split(':').map(Number),
      at = h * 3600 + m * 60 + (exact ? s : 0),
      end = at + (exact ? 0 : 59)
    return { exact, at, end }
  }

  function projectClock(batch, { points, graph, name }) {
    const out = el('project' + batch),
      id = el('anchor' + batch).value,
      time = el('time' + batch).value
    out.replaceChildren()
    if (!points.has(id) || !time) return
    const { exact, at, end } = clockInterval(batch, time)
    const windows = new Map([...points].map(([key, w]) => [key, { ...w }]))
    const pin = windows.get(id)
    if (at > pin.hi || end < pin.lo) {
      add(
        out,
        'p',
        (exact ? 'Seconde' : 'Minute') +
          ' incompatible sous ces hypothèses. Intervalle compatible de ' +
          fmt(pin.lo) +
          ' à ' +
          fmt(pin.hi) +
          '.',
      )
      return
    }
    pin.lo = Math.max(pin.lo, at)
    pin.hi = Math.min(pin.hi, end)
    propagate(windows, graph.edges)
    showWindows({ out, id }, windows, { points, name })
  }

  el('anchor176').onchange = () => {
    const w = points176.get(el('anchor176').value)
    el('time176').value = w ? stampMinute(Math.floor((w.lo + w.hi) / 2)) : ''
    project176()
  }
  el('time176').oninput = project176
  const points170 = new Map(
    graph170.clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]),
  )
  const name170 = (id) => graph170.labels[id] ?? name176(id)
  const checks170 = {
    review170: () => true,
    priority170: (x) => x.priority,
    gain170: (x) => x.gain > 0,
    minute170: oneMinute,
    open170: (x) => !oneMinute(x),
  }
  const items170 = items176
    .filter((r) => r.detail170)
    .sort(
      (a, b) =>
        Number(b.detail170.priority) - Number(a.detail170.priority) || a.id.localeCompare(b.id),
    )
  const total170 = (key) => items170.filter((r) => checks170[key](r.detail170)).length
  el('summary170').textContent =
    total170('gain170') +
    ' intervalles resserrés. ' +
    total170('minute170') +
    ' fiches tiennent dans une minute sous hypothèses, dont deux points de vue sur la même entrée des gardes. ' +
    total170('open170') +
    ' restent ouvertes. Les quatre priorités dépassent toujours une heure.'
  for (const key of Object.keys(checks170)) el(key).onclick = () => showAudit(key)
  const refs170 = new Set([
    ...items170.map((r) => r.id),
    ...graph170.clocks.filter(([k]) => !index.has(k)).map(([k]) => k),
    ...items170.map((r) => r.detail170.reference).filter(Boolean),
  ])
  for (const id of refs170)
    el('anchor170').add(new Option('J' + points170.get(id).day + ' · ' + name170(id), id))
  el('second170').onchange = () => {
    const field = el('time170'),
      exact = el('second170').checked
    field.step = exact ? '1' : '60'
    if (field.value) field.value = field.value.slice(0, 5) + (exact ? ':00' : '')
    field.oninput()
  }
  el('time170').oninput = () =>
    projectClock(170, { points: points170, graph: graph170, name: name170 })
  el('anchor170').onchange = () => {
    const w = points170.get(el('anchor170').value)
    el('time170').value = w
      ? (el('second170').checked ? fmt : stampMinute)(Math.floor((w.lo + w.hi) / 2))
      : ''
    el('time170').oninput()
  }
  function show170(r) {
    const x = r.detail170,
      box = document.createElement('div')
    box.className = 'audit'
    add(box, 'strong', 'Nouveau recoupement · ' + active176(r))
    add(box, 'p', x.note)
    if (x.beat) {
      add(box, 'p', 'Repère · ' + name170(x.reference) + ' · ' + label(points170.get(x.reference)))
      const button = add(box, 'button', 'Tester ce repère')
      button.type = 'button'
      button.onclick = () => {
        el('test170').open = true
        el('anchor170').value = x.reference
        el('anchor170').onchange()
        el('test170').scrollIntoView({ block: 'start' })
      }
    }
    if (x.priority) {
      if (r.id.startsWith('373.'))
        add(
          box,
          'p',
          'Depuis la salve de Musse · retour à la vie après 5 à 29 s, arrivée des gardes après 9 à 40 s, tir sur Benjamin après 1 min 32 s à 5 min. L’heure de la salve reste inconnue.',
        )
      const anchors =
        r.id === '404.2'
          ? ['413.1', '417.2']
          : ['shot', 'transfer', 'queen', 'post', 'lounge', 'attack']
      for (const key of anchors)
        if (key !== x.reference) add(box, 'p', name170(key) + ' · ' + label(points170.get(key)))
    }
    add(
      box,
      'p',
      'J' +
        x.day +
        ' · ' +
        label(x) +
        ' · ' +
        (oneMinute(x) ? 'minute conditionnelle ' : 'exemple sans préférence statistique ') +
        stampMinute(x.example),
    )
    add(
      box,
      'p',
      x.gain
        ? 'Intervalle précédent · ' +
            label(r.refined) +
            ' · réduction de ' +
            delta(x.gain).replace('+', '') +
            '.'
        : 'Ce repère ne réduit pas l’intervalle précédent.',
    )
    return box
  }
  const reviewed = data.filter((r) => r.review43).sort((a, b) => a.id.localeCompare(b.id))
  for (const r of reviewed)
    el('anchor43').add(
      new Option(r.id + ' · ' + stampMinute(r.review43.example) + ' · ' + action43(r), r.id),
    )
  function showReplays(out, windows, id) {
    for (const r of reviewed) {
      const w = windows.get(r.id)
      if (r.id !== id && w.lo === r.review43.lo && w.hi === r.review43.hi) continue
      add(
        out,
        'p',
        r.id +
          ' · ' +
          label(w) +
          ' · ' +
          action43(r) +
          (r.id === id ? ' (repère)' : ' · avant ' + label(r.review43)),
      )
    }
  }

  function project43() {
    const out = el('projection43'),
      id = el('anchor43').value,
      time = el('time43').value
    out.replaceChildren()
    if (!id || !time) return
    const [h, m] = time.split(':').map(Number),
      at = h * 3600 + m * 60
    const windows = new Map(
      data
        .filter((r) => r.replay)
        .map((r) => [r.id, { day: r.day, lo: r.replay.lo, hi: r.replay.hi, why: '' }]),
    )
    const x = index.get(id).review43
    if (at > x.hi || at + 59 < x.lo) {
      add(
        out,
        'p',
        'Minute incompatible avec cette lecture. Intervalle possible de ' +
          fmt(x.lo) +
          ' à ' +
          fmt(x.hi) +
          '.',
      )
      return
    }
    Object.assign(windows.get(id), { lo: Math.max(at, x.lo), hi: Math.min(at + 59, x.hi) })
    propagate(windows, edges43)
    showReplays(out, windows, id)
  }
  el('anchor43').onchange = () => {
    const r = index.get(el('anchor43').value)
    el('time43').value = r ? stampMinute(r.review43.example) : ''
    project43()
  }
  el('time43').oninput = project43
  function showBeats(box, r) {
    for (const key of beats176[r.id] ?? [])
      add(box, 'p', name176(key) + ' · ' + label(points176.get(key)))
  }
  return { action43, active176, checks170, checks176, show170, showBeats }
}
