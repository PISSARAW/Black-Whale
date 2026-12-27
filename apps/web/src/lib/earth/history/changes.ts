const changes: [string, number, string, string][] = [
  ['he-044', 351, 'Duel underway', 'Duel en cours'],
  ['he-044', 356, 'Arena damaged by explosions', 'Arène endommagée par les explosions'],
  ['he-088', 318, 'Royal rule collapses', 'Chute du régime royal'],
  ['black-whale-1', 359, 'Under way', 'En mer'],
  ['black-whale-1', 420, 'Martial law', 'Loi martiale'],
]
export function stateAt(site: string, chapter: number, fr: boolean) {
  const change = changes.filter(([id, n]) => id === site && n <= chapter).at(-1)
  return change ? { chapter: change[1], label: change[fr ? 3 : 2] } : undefined
}
