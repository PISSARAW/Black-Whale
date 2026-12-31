export function mountProjection({ el, add, shifted, fmt, label }, { audit, index }, linkedTimes) {
  const origin = el('origin'),
    originTime = el('originTime')
  for (const id of new Set(audit.map((r) => r.audit.offset?.origin).filter(Boolean))) {
    const r = index.get(id)
    origin.add(new Option('J' + r.day + ' · ' + id + ' · ' + (r.audit.offset.label ?? r.title), id))
  }
  for (const r of audit.filter((r) => r.connection?.projection))
    origin.add(new Option('J' + r.day + ' · ' + r.connection.projection.title, 'event-' + r.id))
  for (const r of audit.filter((r) => r.witness?.cue || r.interval?.cue))
    origin.add(
      new Option(
        (r.day ? 'J' + r.day : 'Souvenir') +
          ' · ' +
          r.id +
          ' · ' +
          (r.interval?.cue ?? r.witness.cue).title,
        'cue-' + r.id,
      ),
    )
  const postCue = index.get('373.2').third12.cue
  origin.add(new Option('J2 · ' + postCue.title, 'post-373'))
  function projectPost(pane, base, hh) {
    add(
      pane,
      'strong',
      'J2 · ' + postCue.title + ' · simulation depuis la première seconde de la minute choisie',
    )
    if (hh < 12 || hh >= 18) add(pane, 'p', 'En dehors de l’après-midi retenu pour la scène.')
    for (const [name, l, h] of postCue.lines)
      add(pane, 'p', shifted(base + l) + (l === h ? '' : ' – ' + shifted(base + h)) + ' · ' + name)
  }

  function projectCue(pane, base) {
    const r = index.get(origin.value.slice(4))
    const cue = r.interval?.cue ?? r.witness.cue
    add(pane, 'strong', 'Heure testée au début du geste · ' + cue.title)
    add(pane, 'p', r.interval?.text ?? r.witness.text)
    for (const [name, l, u] of cue.lines)
      add(pane, 'p', shifted(base + l) + (u === l ? '' : ' – ' + shifted(base + u)) + ' · ' + name)
  }

  function projectEvent(pane, base) {
    for (const [label, l, u] of index.get(origin.value.slice(6)).connection.projection.lines) {
      const line = document.createElement('p')
      line.textContent = shifted(base + l) + ' – ' + shifted(base + u) + ' · ' + label
      pane.append(line)
    }
  }

  function projectOffsets(pane, base) {
    if (origin.value === '398.2') {
      const [lo, hi] = index.get('398.1').recheck.reversion
      const p = document.createElement('p')
      p.textContent =
        'Si la transformation dure exactement deux heures, retour de l’émetteur à sa forme initiale entre ' +
        shifted(base + lo) +
        ' et ' +
        shifted(base + hi) +
        '.'
      pane.append(p)
    }
    for (const r of audit
      .filter((r) => r.audit.offset?.origin === origin.value)
      .sort((a, b) => a.audit.offset.lo - b.audit.offset.lo)) {
      const o = r.audit.offset,
        p = document.createElement('p'),
        l = base + o.lo,
        u = base + o.hi
      p.textContent =
        'Ch. ' +
        r.id +
        ' · ' +
        shifted(l) +
        (u === l ? '' : ' – ' + shifted(u)) +
        ' · ' +
        (u < r.lo || l > r.hi ? 'Hors des bornes du jour · ' : '') +
        (r.id === '400.0' ? 'Retrouvailles avec Nobunaga' : r.title)
      pane.append(p)
    }
  }

  function project() {
    const pane = el('projection')
    pane.replaceChildren()
    if (!origin.value || !originTime.value) return
    const [hh, mm] = originTime.value.split(':').map(Number),
      base = hh * 3600 + mm * 60
    if (origin.value === 'post-373') return projectPost(pane, base, hh)
    if (origin.value.startsWith('cue-')) return projectCue(pane, base)
    if (origin.value.startsWith('event-')) return projectEvent(pane, base)
    projectOffsets(pane, base)
  }
  origin.onchange = originTime.oninput = project
  function projectLinked(linked, lo, hi) {
    const pin = el('pin12').value
    const [hour12, min12] = el('time12').value.split(':').map(Number)
    const joint = linkedTimes(index.get('406.0').review12.network, [lo, hi], {
      pin,
      minute: hour12 * 3600 + min12 * 60,
    })
    const names = {
      play: '405.0 · Première demande de carte',
      look: '405.1 · Regard de Bonolenov',
      camera: '395.0 · Lecture de la caméra',
      entry: '398.2 · Entrée de Nobunaga',
      office: '405.3 · Début de la réunion',
      maze: '406.0 · Première remarque de Phinks',
    }
    if (!joint)
      add(
        linked,
        'p',
        el('time12').value
          ? 'Minute incompatible avec ces hypothèses.'
          : 'Indiquez une minute à tester.',
      )
    else
      for (const [id, [l, h]] of Object.entries(joint))
        add(
          linked,
          'p',
          fmt(l) +
            ' – ' +
            fmt(h) +
            ' · ' +
            names[id] +
            ' · exemple central ' +
            fmt(Math.floor((l + h) / 2)),
        )
  }

  function showBackward(out, { start, end, margin }, { lo, hi }) {
    function line(title, l, u) {
      const p = document.createElement('p')
      p.textContent = shifted(l) + ' – ' + shifted(u) + ' · ' + title
      out.append(p)
    }
    line('Transformation de l’émetteur', start - 7200 - margin, end - 7200 + margin)
    line('N · entrée de Nobunaga', lo, hi)
    for (const r of audit.filter((r) => r.review14?.rewind)) {
      const { lower, deltaLo, deltaHi } = r.review14.rewind
      const l = lower ?? lo + deltaLo,
        h = hi + deltaHi
      if (l > h) {
        const p = document.createElement('p')
        p.textContent = r.id + ' · horaires incompatibles'
        out.append(p)
        continue
      }
      line(
        r.id + ' · ' + (h - l > 3600 ? 'plus d’une heure' : 'une heure ou moins') + ' · ' + r.title,
        l,
        h,
      )
    }
    for (const r of audit
      .filter((r) => r.passage?.nExample != null)
      .sort((a, b) => a.audit.offset.lo - b.audit.offset.lo)) {
      const o = r.audit.offset
      line(
        r.id + ' · ' + (r.id === '400.0' ? 'Retrouvailles avec Phinks et Feitan' : r.title),
        lo + o.lo,
        hi + o.hi,
      )
    }
  }

  function rewind() {
    const linked = el('linked12')
    linked.replaceChildren()
    const out = el('backward')
    out.replaceChildren()
    const [hh, mm] = el('sweep').value.split(':').map(Number)
    const earliest = hh * 3600 + mm * 60,
      start = earliest + (el('lynch12').checked ? index.get('406.0').third12.delay : 0),
      end = index.get('406.2').lo - 1,
      margin = Number(el('margin').value) * 60
    if (!(earliest >= 0 && earliest <= end)) {
      out.textContent = 'Choisissez une heure avant midi.'
      return
    }
    if (start > end) {
      out.textContent = 'Temps insuffisant pour le dialogue sur Lynch avant midi.'
      return
    }
    out.textContent = ''
    const [short, long] = index.get('398.1').recheck.reversion
    const lo = start - long - margin,
      hi = end - short + margin
    projectLinked(linked, lo, hi)
    showBackward(out, { start, end, margin }, { lo, hi })
  }
  el('lynch12').onchange =
    el('pin12').onchange =
    el('time12').oninput =
    el('sweep').oninput =
    el('margin').onchange =
      rewind
  rewind()
  const sixth = audit.filter((r) => r.follow)
  function varyDelay() {
    const out = el('delayed'),
      delay = el('delay').value || '0'
    out.replaceChildren()
    for (const r of sixth.filter((r) => r.follow.extra)) {
      const [lo, hi] =
        delay === 'open'
          ? r.follow.previous
          : [r.model.lo, Math.min(r.follow.previous[1], r.model.hi + Number(delay) * 60)]
      const p = document.createElement('p')
      p.textContent =
        'Ch. ' +
        r.id +
        ' · ' +
        label({ lo, hi }) +
        ' · ' +
        (hi - lo > 3600 ? 'plus d’une heure' : 'une heure ou moins') +
        ' · ' +
        r.title
      out.append(p)
    }
  }
  el('delay').onchange = varyDelay
  varyDelay()
  function testOrigin(value) {
    origin.value = value
    el('lab').open = true
    project()
    originTime.focus()
  }
  return { testOrigin }
}
