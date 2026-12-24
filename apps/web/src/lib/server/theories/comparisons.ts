type Comparison = {
  slug: string
  left: string
  right: string
  fr: string
  en: string
}

// Each question is scoped to the first public versions of both hypotheses.
export const comparisons: Comparison[] = [
  {
    slug: 'silent-majority',
    left: 'bw-002',
    right: 'bw-006',
    fr: 'Silent Majority · Qui donne les ordres et qui agit à distance ?',
    en: 'Silent Majority · Who gives the orders and who acts remotely?',
  },
  {
    slug: 'beyond-netero',
    left: 'bw-012',
    right: 'beyond-no-royal-child',
    fr: 'Beyond Netero est-il le père de Tserriednich ?',
    en: 'Is Beyond Netero Tserriednich’s father?',
  },
  {
    slug: 'woble',
    left: 'bw-016',
    right: 'bw-064',
    fr: 'Woble est-elle à bord du Black Whale ou à terre ?',
    en: 'Is Woble aboard the Black Whale or on land?',
  },
  {
    slug: 'chrollo',
    left: 'bw-027',
    right: 'bw-080',
    fr: 'Chrollo envisage-t-il de mourir pour sauver la Brigade ?',
    en: 'Does Chrollo plan to die to save the Phantom Troupe?',
  },
  {
    slug: 'borksen-contagion',
    left: 'bw-028',
    right: 'bw-052',
    fr: 'Borksen pourrait-elle modifier Contagion et transmettre ces changements ?',
    en: 'Could Borksen rewrite Contagion and pass on the changes?',
  },
  {
    slug: 'black-whale',
    left: 'bw-030',
    right: 'bw-042',
    fr: 'Quel rôle Borksen pourrait-elle jouer dans un naufrage du Black Whale ?',
    en: 'Could Borksen cause the Black Whale to sink?',
  },
  {
    slug: 'theta',
    left: 'bw-040',
    right: 'bw-041',
    fr: 'Que risque Theta si elle ment encore à Tserriednich ?',
    en: 'What happens if Theta lies to Tserriednich again?',
  },
  {
    slug: 'tubeppa',
    left: 'bw-066',
    right: 'bw-067',
    fr: 'Tubeppa pourrait-elle créer et partager un remède au TSK-17 ?',
    en: 'Could Tubeppa make and share a TSK-17 remedy?',
  },
  {
    slug: 'zhang-lei-coins',
    left: 'bw-154',
    right: 'bw-170',
    fr: 'Les monnaies de Zhang Lei',
    en: 'Zhang Lei’s coins',
  },
]
export function comparisonPath(item: Comparison) {
  return '/theories/arena/' + item.slug
}

export function visibleComparisons(entries: readonly { id: string }[]) {
  const ids = new Set(entries.map((entry) => entry.id))
  return comparisons
    .filter((item) => ids.has(item.left) && ids.has(item.right))
    .map((item) => ({ ...item, path: comparisonPath(item) }))
}
