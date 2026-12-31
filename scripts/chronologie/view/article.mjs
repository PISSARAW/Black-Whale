export function createArticle(
  { add, fmt, label, wide, localLabel, kinds, stampMinute, oneMinute, delta, narrower },
  { action43, active176, show170, showBeats },
  { index, reviews, evidence, notes },
) {
  function describeReading(title, r) {
    if (r.reading)
      add(
        title,
        'strong',
        !r.reading.max
          ? ' · Livres · durée inconnue'
          : r.cuts?.beats
            ? ' · Livres · échange réévalué à 69–104 s'
            : ' · Livres · extrait estimé à ' + r.reading.total,
      )
    if ((r.passage?.timeline || (r.connection && r.day === 12)) && !wide(r))
      add(title, 'small', ' · Hypothèse du contrôle à 11 h 45')
  }

  function describeTiming(title, r) {
    if (r.interval?.door && r.original)
      add(
        title,
        'small',
        ' · Début de tournée. Demande à la 1001 de ' +
          fmt(r.interval.door[0]) +
          ' à ' +
          fmt(r.interval.door[1]) +
          ', remise possible jusqu’à ' +
          fmt(r.interval.handover[1]),
      )
    if (r.model && !r.original)
      add(
        title,
        'small',
        ' · Simulation ≈ ' + (r.model.day ? 'J' + r.model.day + ' · ' : '') + label(r.model),
      )
  }

  function addAuditPills({ title, t }, r, { use176, crossing }) {
    const x = r.audit
    add(title, 'small', kinds[x.kind]).className = 'pill'
    if (x.offset) add(t, 'small', localLabel(x.offset)).className = 'pill'
    if (!use176 && !crossing && x.example != null && x.kind === 'scenario' && r.original)
      add(t, 'small', 'Exemple · ' + stampMinute(x.example)).className = 'pill'
  }

  function addExample(t, r, { use176, candidate, crossing, continuous }) {
    if (use176)
      add(
        t,
        'small',
        (oneMinute(candidate(r)) ? 'Minute · ' : 'Exemple · ') + stampMinute(candidate(r).example),
      ).className = 'pill'
    if (crossing && r.replay)
      add(
        t,
        'small',
        'Exemple · ' + stampMinute((continuous ? r.review43 : r.replay).example),
      ).className = 'pill'
  }

  function showSummary(a, r, mode) {
    const t = add(a, 'div', '')
    add(t, 'strong', (r.day ? 'J' + r.day + ' · ' : '') + label(r))
    add(t, 'br', '')
    add(t, 'small', r.basis)
    const title = add(a, 'div', r.title)
    add(title, 'br', '')
    add(title, 'small', 'Ch. ' + r.id)
    describeReading(title, r)
    describeTiming(title, r)
    if (r.audit) addAuditPills({ title, t }, r, mode)
    addExample(t, r, mode)
    if (r.alternative) add(title, 'em', ' · Point à vérifier')
    add(a, 'div', r.place.replaceAll(' - ', ' · ').replace(/Room /g, 'Suite '))
  }

  function showRefined(d, r) {
    const x = r.refined
    const box = add(d, 'div', '')
    box.className = 'audit'
    add(box, 'strong', 'Scénario des 176 · ' + active176(r))
    add(box, 'p', x.note)
    showBeats(box, r)
    add(
      box,
      'p',
      'J' +
        x.day +
        ' · ' +
        label(x) +
        ' · ' +
        (oneMinute(x) ? 'minute conditionnelle ' : 'exemple compatible ') +
        stampMinute(x.example),
    )
    add(
      box,
      'p',
      x.gain
        ? 'Intervalle précédent · ' +
            label(
              index.get(r.id).review43 ??
                index.get(r.id).replay ??
                index.get(r.id).model ??
                index.get(r.id),
            ) +
            ' · réduction de ' +
            delta(x.gain).replace('+', '') +
            '.'
        : 'Aucun resserrement justifié par ce rapprochement.',
    )
  }

  function showSequence(d, r) {
    const b = add(d, 'div', '')
    b.className = 'audit'
    add(b, 'strong', 'Recoupement · chapitre ' + r.id.split('.')[0])
    if (r.review43) {
      const x = r.review43
      add(b, 'strong', 'Lecture continue · ' + action43(r))
      add(b, 'p', x.note)
      add(
        b,
        'p',
        'Exemple à ' +
          stampMinute(x.example) +
          ' · de ' +
          fmt(x.lo) +
          ' à ' +
          fmt(x.hi) +
          (oneMinute(x) ? ' · une seule minute sous ces hypothèses.' : '.'),
      )
    }
    if (r.replay) {
      const x = r.replay,
        [l, h] = x.previous
      add(b, 'p', x.note)
      add(
        b,
        'p',
        'Scénario des 61 · ' +
          stampMinute(x.example) +
          ' · intervalle compatible de ' +
          fmt(x.lo) +
          ' à ' +
          fmt(x.hi) +
          '. ' +
          (narrower(x)
            ? 'Ancien intervalle de ' + fmt(l) + ' à ' + fmt(h) + '.'
            : r.id === '414.1'
              ? 'Le cartouche situe le début de la séquence.'
              : ''),
      )
    }
    add(b, 'p', r.sequence.text)
    if (r.sequence.action)
      add(
        b,
        'p',
        'Début de la séquence à 13 h 50 · remise simulée de ' +
          fmt(r.sequence.action.lo) +
          ' à ' +
          fmt(r.sequence.action.hi),
      )
    const link = add(b, 'a', 'Traduction anglaise non officielle · VoraciousDrake')
    link.href = r.sequence.url
  }

  function showSources(d, r) {
    if (r.alternative) add(d, 'em', r.alternative)
    for (const link of r.links ?? []) add(d, 'p', link)
    if (r.raw) add(d, 'p', 'Fiche d’origine · ' + r.raw)
    if (r.note) add(d, 'p', r.note)
    if (r.certainty) add(d, 'p', 'Certitude du catalogue · ' + r.certainty)
    if (r.people?.length) add(d, 'p', 'Personnages associés · ' + r.people.join(', '))
  }

  return function article(r, mode) {
    const a = document.createElement('article')
    showSummary(a, r, mode)
    const d = add(a, 'details', '')
    add(d, 'summary', 'Justification et repères')
    add(d, 'p', r.why)
    if (r.detail170) d.append(show170(r))
    if (r.refined) showRefined(d, r)
    if (r.sequence) showSequence(d, r)
    reviews(d, r)
    evidence(d, r)
    notes(d, r, mode)
    showSources(d, r)
    return a
  }
}
