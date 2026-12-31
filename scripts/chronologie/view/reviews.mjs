export function createReviews({ add, fmt, label, delta, wide }, { testOrigin }) {
  function showParts(b, v, { bounds, relative }) {
    for (const [name, l, h] of v.parts ?? []) {
      const range = relative
        ? delta(l) + ' à ' + delta(h)
        : l + (l === h && !bounds ? '' : '–' + h) + ' s'
      add(b, 'p', name + ' · ' + range)
    }
  }
  function showTimes(b, v, { fullTimes, beats }) {
    for (const [name, l, h] of v.times ?? [])
      add(b, 'p', name + ' · ' + fmt(l) + (l === h && !fullTimes ? '' : ' – ' + fmt(h)))
    if (beats)
      for (const [name, l, h] of v.beats ?? [])
        add(b, 'p', name + ' · ≈ ' + fmt(l) + ' – ' + fmt(h))
  }
  function showReview(d, v, settings) {
    const b = add(d, 'div', '')
    b.className = 'audit'
    add(b, 'strong', settings.title)
    add(b, 'p', v.text)
    showParts(b, v, settings)
    showTimes(b, v, settings)
    return b
  }
  function showReadings(d, r, book) {
    if (r.fourth12)
      showReview(d, r.fourth12, {
        title: 'Quatrième lecture · ' + r.fourth12.source,
        fullTimes: true,
      })
    if (r.third12) {
      const b = showReview(d, r.third12, {
        title: 'Troisième lecture des 12 · ' + r.third12.source,
        fullTimes: true,
      })

      if (r.id.startsWith('373.')) {
        const btn = add(b, 'button', 'Recalculer depuis le tir au poste de la 1001')
        btn.type = 'button'
        btn.onclick = () => testOrigin('post-373')
      }
    }
    if (r.second12)
      showReview(d, r.second12, { title: 'Nouveaux recoupements · ' + r.second12.source })
    if (r.review12)
      showReview(d, r.review12, { title: 'Passe des 12 · ' + book + r.review12.source })
  }
  function showComparisons(d, r, book) {
    if (r.review13) {
      const v = r.review13,
        b = showReview(d, v, { title: 'Passe des 13 · ' + book + v.source })
      if (v.witness) {
        add(b, 'strong', 'Exemple alternatif au J4 · horaires simulés')
        for (const [name, t] of v.witness) add(b, 'p', fmt(t) + ' · ' + name)
      }
      if (!wide(r)) add(b, 'p', 'Avant le raccord · ' + v.previous.map(fmt).join(' – '))
    }
    for (const [v, number, previous] of [
      [r.review14, 14, r.review13],
      [r.cuts, 16, r.review14],
    ]) {
      if (!v) continue
      const b = showReview(d, v, {
        title: 'Passe des ' + number + ' · ' + book + v.source,
        beats: true,
      })
      if (!previous && !wide(r))
        add(b, 'p', 'Avant le raccord · ' + v.previous.map(fmt).join(' – '))
    }
  }
  function showBranches(d, r, book) {
    if (r.morning) {
      const v = r.morning,
        b = showReview(d, v, { title: 'Passe des 21 · ' + book + v.source })
      if (!r.cuts && !wide(r))
        add(b, 'p', 'Avant la comparaison avec le J3 · ' + v.previous.map(fmt).join(' – '))
    }
    if (r.branch) {
      const b = showReview(d, r.branch, { title: 'Passe des 23 · ' + book + r.branch.source })
      if (r.model?.day)
        add(b, 'p', 'Variante au J4 seulement. Au J3, le catalogue ne donne pas d’heure.')
    }
  }
  function showRoute(d, r) {
    const v = r.routeCheck,
      b = showReview(d, v, {
        title: 'Passe des 26 · ' + (r.reading ? 'Relevé de Livres · ' : '') + r.montage.source,
        bounds: true,
      })
    if (!r.branch && !r.morning && !wide(r))
      add(b, 'p', 'Sans cette hypothèse · ' + label({ ...r, lo: v.previous[0], hi: v.previous[1] }))
  }
  function showOverlap(d, r) {
    const v = r.overlap,
      b = showReview(d, v, {
        title: 'Passe des 27 · ' + v.source + ' · ' + r.montage.source,
        fullTimes: true,
        relative: true,
      })
    if (!r.routeCheck && !r.branch && !r.morning && !wide(r))
      add(b, 'p', 'Sans cette hypothèse · ' + v.previous.map(fmt).join(' – '))
  }
  function showMontage(d, r) {
    if (r.montage) {
      const v = r.montage,
        b = showReview(d, v, { title: 'Passe des 30 · ' + v.source })
      if (!r.overlap && !wide(r))
        add(b, 'p', 'Plage avant cette hypothèse · ' + v.previous.map(fmt).join(' – '))
    }
    if (r.sync) {
      const v = r.sync,
        b = showReview(d, v, { title: 'Passe des 31 · ' + v.source })
      if (!r.montage && r.model && r.model.hi !== v.previous[1])
        add(b, 'p', 'Avant simulation · ' + v.previous.map(fmt).join(' – '))
    }
  }
  function showAnchor(d, r) {
    const v = r.anchorCheck,
      b = showReview(d, v, {
        title: 'Nouveaux recoupements · ' + v.source,
        bounds: true,
        fullTimes: true,
      })
    if (r.model && (v.previous[0] !== r.model.lo || v.previous[1] !== r.model.hi))
      add(b, 'p', 'Plage précédente · ' + v.previous.map(fmt).join(' – '))
  }
  return function reviews(d, r) {
    const book = r.reading ? 'Livres · ' : ''
    showReadings(d, r, book)
    showComparisons(d, r, book)
    showBranches(d, r, book)
    if (r.routeCheck) showRoute(d, r)
    if (r.overlap) showOverlap(d, r)
    showMontage(d, r)
    if (r.anchorCheck) showAnchor(d, r)
  }
}
