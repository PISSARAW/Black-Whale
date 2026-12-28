import type { Reason } from './review'
export function reasons(fr: boolean): Record<Reason, string> {
  return {
    missing: fr ? 'Scène absente de cette édition' : 'Scene missing from this edition',
    location: fr ? 'Lieu incompatible avec la scène' : 'Location inconsistent with the scene',
    reversed: fr ? 'Ordre contraire aux horaires indiqués' : 'Order contradicts stated times',
    estimated: fr ? 'Horaires estimés à vérifier' : 'Review estimated times',
    simultaneous: fr
      ? 'Présences simultanées dans deux zones distinctes'
      : 'Simultaneous sightings in separate areas',
    stay: fr ? 'Déplacement pendant un séjour continu' : 'Movement during a continuous stay',
    transfer: fr
      ? 'Aucun trajet possible dans le délai documenté'
      : 'No route within the documented time',
  }
}
