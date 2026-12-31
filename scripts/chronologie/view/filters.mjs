export function createFilters(
  { wide, narrower, oneMinute, label },
  { checks170, checks176, active176, action43 },
) {
  function norm(s) {
    return s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  }
  const predicates = {
    replay61: (r) => r.replay,
    narrow61: (r) => r.replay && narrower(r.replay),
    next420: (r) => r.sequence,
    game410: (r) => r.sequence?.game,
    batch12: (r) => r.review12,
    batch13: (r) => r.review13,
    gain13: (r) => r.review13 && !wide(r),
    batch14: (r) => r.review14,
    gain14: (r) => r.review14 && !r.review13 && !wide(r),
    batch16: (r) => r.cuts,
    gain16: (r) => r.cuts && !r.review14 && !wide(r),
    batch21: (r) => r.morning,
    royal21: (r) => r.morning && !r.cuts && !wide(r),
    batch23: (r) => r.branch,
    split23: (r) => r.branch && !r.morning && !wide(r),
    routes26: (r) => r.routeCheck,
    routesgain: (r) => r.routeCheck && !r.branch && !r.morning && !wide(r),
    overlap: (r) => r.overlap,
    montage: (r) => r.montage,
    montagegain: (r) => r.montage && !r.overlap && !wide(r),
    sync: (r) => r.sync,
    eighth: (r) => r.interval,
    seventh: (r) => r.witness,
    seventhgain: (r) => r.witness && !r.interval && !wide(r),
    sixth: (r) => r.follow,
    sixthgain: (r) => r.follow && !r.witness && !r.interval && !wide(r),
    fifth: (r) => r.connection,
    fifthgain: (r) => r.connection && !r.follow && !wide(r),
    fourth: (r) => r.linkup,
    fourthgain: (r) => r.linkup && !r.connection && !wide(r),
    third: (r) => r.passage,
    thirdgain: (r) => r.passage && !r.linkup && !wide(r),
    second: (r) => r.recheck,
    newgain: (r) => r.recheck && !r.passage && !wide(r),
    audit: (r) => r.audit,
    remaining: (r) => r.audit && wide(r),
    gained: (r) => r.audit?.kind === 'scenario' && !wide(r),
    initial: (r) => r.initialWide,
    pending: (r) => r.initialWide && !r.reading,
    clock: (r) => r.reading?.clock,
    model: (r) => r.model,
    reading: (r) => r.reading,
    wide: (r) => r.hi - r.lo > 3600,
    conflict: (r) => r.alternative,
    unknown: (r) => r.hi - r.lo === 86399,
  }
  function matchesPrecision(r, { p, batch170, batch176, continuous }) {
    if (!p) return true
    if (batch170) return r.detail170 && checks170[p](r.detail170)
    if (batch176) return r.refined && checks176[p](r.refined)
    if (continuous)
      return r.review43 && (p === 'review43' || oneMinute(r.review43) === (p === 'minute43'))
    return matchesCategory(r, p)
  }
  function matchesCategory(r, p) {
    if (Object.hasOwn(predicates, p)) return predicates[p](r)
    if (['bound', 'open', 'relative', 'past'].includes(p)) return r.audit?.kind === p
    return r.hi - r.lo <= Number(p)
  }
  function viewMode({ minute, precision: p, simulate }) {
    const [h, m] = minute.split(':').map(Number),
      at = h * 3600 + m * 60
    const batch170 = Object.hasOwn(checks170, p)
    const batch176 = batch170 || Object.hasOwn(checks176, p)
    const candidate = (r) => (batch170 ? r.detail170 : r.refined)
    const use176 = batch176 && simulate
    const continuous = ['review43', 'minute43', 'open43'].includes(p)
    const crossing = simulate && (continuous || p === 'replay61' || p === 'narrow61')
    return { at, p, minute, simulate, batch170, batch176, candidate, use176, continuous, crossing }
  }
  function displayScene(r, mode) {
    const { use176, candidate, crossing, continuous, simulate } = mode
    if (use176 && candidate(r)) {
      const { day, lo, hi } = candidate(r)
      return {
        ...r,
        title: active176(r),
        day,
        lo,
        hi,
        original: label(r),
        basis: oneMinute(candidate(r)) ? 'Minute sous hypothèses' : 'Intervalle sous hypothèses',
      }
    }
    if (crossing && continuous && r.review43)
      return {
        ...r,
        title: action43(r),
        lo: r.review43.lo,
        hi: r.review43.hi,
        original: label(r),
        basis: 'Lecture continue · hypothèse',
      }
    if (crossing && r.replay)
      return {
        ...r,
        lo: r.replay.lo,
        hi: r.replay.hi,
        original: label(r),
        basis: 'Recoupement sous hypothèses',
      }
    return simulate ? simulation(r) : r
  }
  function simulation(r) {
    if (r.sequence?.action)
      return { ...r, ...r.sequence.action, basis: 'Simulation · remise des cartes' }
    if (r.model)
      return {
        ...r,
        day: r.model.day ?? r.day,
        lo: r.model.lo,
        hi: r.model.hi,
        original: (r.model.day ? 'J' + r.day + ' · ' : '') + label(r),
        basis: 'Simulation sous hypothèses',
      }
    return r
  }
  function locationMatches(r, { day, tier }) {
    return (!day || day === String(r.day ?? 'x')) && (!tier || (r.tiers ?? [r.tier]).includes(tier))
  }
  function search({ at, minute, simulate, batch176 }, query) {
    const q = norm(query)
    const contains = (term) => term.includes(q)
    const overlaps = (lo, hi) => hi >= at && lo < at + 60
    function visitFor(r) {
      return query && r.interval?.request?.terms.some(contains)
        ? r.interval.request
        : r.connection?.visit
    }
    function matchesMinute(r) {
      if (!minute) return true
      if (!(r.hi - r.lo < 86399)) return false
      if (overlaps(r.lo, r.hi)) return true
      if (batch176 || !simulate) return false
      return matchingVisit(r) || matchingClock(r)
    }
    function matchingVisit(r) {
      const v = visitFor(r)
      return v && v.terms.some(contains) && overlaps(v.lo, v.hi)
    }
    function matchingClock(r) {
      return (
        r.cuts?.beats?.some(([, l, h]) => overlaps(l, h)) ||
        r.reading?.clock?.some(([lo, hi]) => overlaps(lo, hi))
      )
    }
    function matchesBeats(r) {
      return (
        r.cuts.beats.some(
          ([name, l, h]) => norm(name).includes(q) && (!minute || overlaps(l, h)),
        ) ||
        (!minute && r.reading.lines.some((line) => norm(line).includes(q)))
      )
    }
    function matchesReading(r) {
      return r.reading?.lines.some((line, i) => {
        const span = r.reading.clock?.[i]
        return (
          norm(line).includes(q) && (!span || !minute || !simulate || overlaps(span[0], span[1]))
        )
      })
    }
    function matchesTitle(r) {
      return norm([r.title, r.place, r.id, ...(r.people ?? [])].join(' ')).includes(q)
    }
    function matchesQuery(r) {
      const visit = visitFor(r)
      if (q && visit?.terms.some(contains))
        return !minute || !simulate || overlaps(visit.lo, visit.hi)
      if (matchesTitle(r)) return true
      if (simulate && r.cuts?.beats) return matchesBeats(r)
      return matchesReading(r)
    }
    return { matchesMinute, matchesQuery }
  }
  return function select(data, filters) {
    const mode = viewMode(filters)
    const { matchesMinute, matchesQuery } = search(mode, filters.query)
    const selected = data
      .map((r) => displayScene(r, mode))
      .sort((a, b) => (a.day ?? 99) - (b.day ?? 99) || a.lo - b.lo)
      .filter(
        (r) =>
          locationMatches(r, filters) &&
          matchesMinute(r) &&
          matchesPrecision(r, mode) &&
          matchesQuery(r),
      )
    return { selected, mode }
  }
}
