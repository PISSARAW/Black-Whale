export function createNotes(
  { add, effective, fmt, label, localLabel, kinds, delta, stampMinute },
  index,
  { showBeats },
) {
  function showLinks(b, rec) {
    for (const url of rec.sources) {
      const name = url.split('/').filter(Boolean).at(-1)
      const link = add(
        b,
        'a',
        url.includes('fandom.com')
          ? 'Hunterpedia · ' + name.replaceAll('_', ' ')
          : 'VoraciousDrake · ' +
              (name.startsWith('hxh')
                ? 'traduction anglaise non officielle du ch. ' + name.split('-')[1]
                : 'chronologie commentée'),
      )
      link.href = url
      add(b, 'br', '')
    }
  }

  function showRecheck(d, r, rec) {
    const b = add(d, 'div', '')
    b.className = 'audit'
    add(b, 'strong', r.recheck ? 'Passe des 70 · ' + r.id : 'Repère complémentaire · ' + r.id)
    add(b, 'p', rec.note)
    if (rec.part) add(b, 'p', rec.part)
    if (rec.shared) add(b, 'p', 'Coup de Lynch en simulation · ' + rec.shared.map(fmt).join(' – '))
    if (rec.stops) {
      add(
        b,
        'p',
        'Les deux étapes en 1001 sont simulées à partir de 7 h 50. Chercher Benjamin ou 1001 en mode simulation pour les isoler.',
      )
      for (const [name, l, u] of rec.stops) add(b, 'div', fmt(l) + ' – ' + fmt(u) + ' · ' + name)
    }
    if (
      rec.previous &&
      (rec.previous[0] !== effective(r).lo || rec.previous[1] !== effective(r).hi)
    )
      add(b, 'p', 'Avant recoupement · ' + label({ lo: rec.previous[0], hi: rec.previous[1] }))
    showLinks(b, rec)
  }

  function showPeers(d, x) {
    const pe = add(d, 'details', '')
    add(pe, 'summary', 'Autres scènes des mêmes personnages ce jour-là')
    add(
      pe,
      'p',
      'Les personnages associés peuvent être à distance ou évoqués. Les repères ci-dessous viennent de la chronologie de référence. Une mention commune ne suffit pas pour déduire un trajet.',
    )
    for (const person of x.peers) {
      const row = add(pe, 'div', '')
      row.className = 'peer'
      add(row, 'strong', person.person.replaceAll('-', ' '))
      for (const id of person.ids) {
        const p = index.get(id)
        add(row, 'div', id + ' · ' + label(p) + ' · ' + p.place + ' · ' + p.title)
      }
    }
  }

  function showAuditSource(box, r, x) {
    if (+r.id >= 401 && !r.reading)
      add(
        box,
        'p',
        'Chapitre sans relevé de cases dans Livres. Les temps de parole et de trajet proposés ici sont des hypothèses.',
      )
    if (+r.id < 411) {
      const link = add(
        box,
        'a',
        'Fiche complémentaire · Hunterpedia · ' + x.source.replaceAll('_', ' '),
      )
      link.href = 'https://hunterxhunter.fandom.com/wiki/' + x.source
    } else add(box, 'p', 'Source · catalogue local du chapitre ' + r.id.split('.')[0])
  }

  function showRoutes(box, x) {
    if (x.routes?.length)
      for (const edge of x.routes)
        add(
          box,
          'div',
          edge.left +
            ' → ' +
            edge.right +
            ' · ' +
            delta(edge.min) +
            (edge.max === null
              ? ' au minimum'
              : edge.max === edge.min
                ? ''
                : ' à ' + delta(edge.max)) +
            ' · ' +
            edge.detail,
        )
  }

  function showAudit(d, r) {
    const x = r.audit,
      box = add(d, 'div', '')
    box.className = 'audit'
    add(box, 'strong', kinds[x.kind] + ' · ch. ' + r.id)
    add(box, 'p', x.note)
    showBeats(box, r)
    if (x.offset)
      add(
        box,
        'p',
        'Origine · ' +
          (x.offset.label ?? index.get(x.offset.origin).title) +
          ' · ' +
          localLabel(x.offset),
      )
    if (x.kind === 'scenario')
      add(
        box,
        'p',
        'Plage simulée · ' +
          (r.model.day ? 'J' + r.model.day + ' · ' : '') +
          label(r.model) +
          (x.example == null ? '' : ' · Minute d’exemple · ' + stampMinute(x.example)),
      )
    showRoutes(box, x)
    showAuditSource(box, r, x)
    if (x.peers.length) showPeers(d, x)
  }

  function readingTime(span) {
    if (!span) return ''
    const [start, end] = span.map(stampMinute)
    return '≈ ' + start + (end === start ? '' : ' – ' + end) + ' · '
  }

  function showReading(d, r, { minute, at, simulate }) {
    add(d, 'strong', r.reading.source)
    add(
      d,
      'p',
      'Ordre de lecture de droite à gauche. D et G indiquent la page. Débit supposé de 120 à 180 mots par minute. Comptages approximatifs. Pour un geste accompagné de paroles, seule la durée la plus longue compte. T + indique la plage possible du geste entre son début au plus tôt et sa fin au plus tard. « Hors cumul » signale une image ou un délai sans durée ajoutée. Les bornes sont arrondies après le cumul. Sans heure de départ, la durée de cet extrait ne date pas la scène entière.',
    )
    if (r.reading.relativeNote) add(d, 'p', r.reading.relativeNote)
    if (r.reading.clock)
      add(
        d,
        'p',
        'Les heures précédées de ≈ indiquent les minutes compatibles avec chaque geste sous les hypothèses de la simulation. La recherche inclut ces gestes lorsque la simulation est activée.',
      )
    r.reading.lines.forEach((line, i) => {
      const span = r.reading.clock?.[i]
      const entry = add(
        d,
        'div',
        (r.reading.relative?.[i] ? r.reading.relative[i] + ' · ' : '') +
          r.reading.elapsed[i] +
          ' · ' +
          readingTime(span) +
          line.replace(/^T \+ [0-9–]+ s · /, '').replace(/ · 0–0 s$/, ''),
      )
      if (span && simulate && minute && span[1] >= at && span[0] < at + 60)
        entry.style = 'background:#fff0bf'
    })
  }

  function showModel(d, r) {
    if (!r.reading && !r.audit) add(d, 'p', 'Simulation sans relevé de cases dans Livres.')
    add(
      d,
      'strong',
      'Simulation à partir de ' +
        r.model.anchor +
        (r.model.reverse ? ' en remontant le temps' : '') +
        ' · ' +
        label(r.model),
    )
    if (r.original) add(d, 'p', 'Fenêtre de référence · ' + r.original)
    for (const line of r.model.steps) if (line !== r.audit?.note) add(d, 'div', line)
  }

  return function notes(d, r, mode) {
    const rec = r.recheck ?? r.supplement
    if (rec) showRecheck(d, r, rec)
    if (r.audit) showAudit(d, r)
    if (r.reading) showReading(d, r, mode)
    if (r.model) showModel(d, r)
  }
}
