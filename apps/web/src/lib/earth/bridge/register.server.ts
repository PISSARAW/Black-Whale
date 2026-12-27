import raw from '../../../../../../data/geography/places.tsv?raw'
// Editorial reading limits, including a separate uncapped-only group.
// Do not publish notes, evidence URLs or unreviewed names from the register.
const reviewed: Record<number, [number, string, string?]> = {
  14: [1, 'Whale Island', 'he-015'],
  37: [43, 'Zoldyck estate', 'he-036'],
  57: [119, 'Lingon Airport'],
  82: [188, 'Kite’s research area'],
  95: [Infinity, 'Nebaska'],
  96: [220, 'Mitsumaru Hotel / Tri-Orb', 'he-133'],
  111: [341, 'International Permit Agency'],
  112: [341, 'Agency basement', 'he-111'],
  113: [Infinity, 'Hoihoi Hotel'],
  114: [359, 'Black Whale departure port', 'he-008'],
  115: [359, 'Black Whale 1 / B.W.1'],
  116: [360, 'Princes’ quarters', 'he-115'],
  117: [359, 'Tier 2 theatre', 'he-115'],
  118: [359, 'Limit of known waters', 'sector-sea'],
  119: [359, 'Knov’s relay island'],
  121: [344, 'Dark Continent gate', 'he-110'],
  122: [344, 'Pap coastal range', 'sector-pap'],
  123: [344, 'Northern forest', 'sector-wood'],
  124: [344, 'Ancient labyrinth city', 'sector-brion'],
  125: [344, 'Hellbell wetlands', 'sector-hellbell'],
  126: [344, 'Minbo expedition site', 'sector-ai'],
  127: [344, 'Metallion harvesting site', 'sector-zobae'],
  128: [67, 'Nostrade Mansion'],
  129: [102, 'Dayroad Park'],
  130: [186, 'Queen’s cave'],
}
export const registry = raw
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => {
    const [id, , , , names] = line.split('\t')
    return { id: id!, names: names! }
  })
export function references(cap: number, fr: boolean) {
  return registry.flatMap(({ id, names }) => {
    const rule = reviewed[Number(id.slice(3))]
    if (!rule || !(rule[0] <= cap)) return []
    return [
      {
        id,
        label: fr ? names : rule[1],
        chapter: Number.isFinite(rule[0]) ? rule[0] : null,
        related: rule[2],
      },
    ]
  })
}
