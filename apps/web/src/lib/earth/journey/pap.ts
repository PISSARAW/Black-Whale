import { sites } from './sites'
import type { Sector } from './guide.server'
export function pap(fr: boolean): Sector {
  return {
    id: 'pap',
    chapter: 344,
    scene: 'ridge',
    at: sites.pap,
    name: fr ? 'Pap · chaîne du nord-est' : 'Pap · northeastern range',
    note: fr
      ? 'Expédition vers la pierre énergétique. La chaîne montagneuse longe le nord-est du lac. Relief et passage simulés.'
      : 'Expedition for the energy stone. Mountains border the northeast shore. Peaks and pass are simulated.',
  }
}
// Two nested ridgelines in local chart units.
export function peaks() {
  return Array.from({ length: 11 }, (_, i) => ({
    x: 10 + i * 27,
    y: 36 + Math.sin(i * 1.7) * 16,
    h: 36 + ((i * 19) % 34),
  }))
}
