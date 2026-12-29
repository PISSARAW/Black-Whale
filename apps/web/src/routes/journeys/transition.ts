import type { Locale } from '$lib/i18n/config'
const links: Record<string, [string, string]> = {
  '359-369': [
    'Après la découverte des gardes, Kurapika rassemble les délégations dans la même suite.',
    'After the guards are found, Kurapika brings the delegations together in the same suite.',
  ],
  '369-370': [
    'Le cours continue. Loberry est la seule élève à voir la poupée.',
    'The lesson continues. Loberry is the only student who can see the doll.',
  ],
  '370-371': [
    'Après l’attaque, les élèves restés dans le salon reprennent leur formation.',
    'After the attack, the students still in the lounge resume their training.',
  ],
  '371-376': [
    'Le cours a repris dans la chambre 1014. Une nouvelle attaque vient l’interrompre.',
    'Another attack interrupts the training in room 1014.',
  ],
  '376-388': [
    'Pour convaincre les délégués, Kurapika et Bill passent à la démonstration.',
    'Kurapika and Bill give the delegates a demonstration.',
  ],
  '388-401': [
    'Le cours a ouvert un dialogue avec la délégation de Tubeppa. Longhi revient avec une proposition.',
    'The lessons opened talks with Tubeppa’s delegation. Longhi returns with an offer.',
  ],
}
export function bridge(from: number, to: number, locale: Locale) {
  return links[from + '-' + to]?.[locale === 'fr' ? 0 : 1]
}
