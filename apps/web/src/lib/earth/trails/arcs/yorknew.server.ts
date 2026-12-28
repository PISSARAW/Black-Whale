import { arc, guide, point } from '../define.server'
export const arc223 = arc(
  'arc-yorknew',
  ['Yorknew City', 'York Shin'],
  [
    guide(
      point(128, 67, 'stop'),
      'Begin with Kurapika’s recruitment before the auction.',
      'Commence par le recrutement de Kurapika avant les enchères.',
    ),
    guide(
      point(47, 71, 'stop'),
      'The separate journeys converge in the city.',
      'Les parcours se rejoignent dans la ville.',
    ),
    guide(
      point(51, 85, 'stop'),
      'Explore the market through Gon and Killua’s search for funds.',
      'Explore le marché où Gon et Kirua cherchent à réunir des fonds.',
    ),
    guide(
      point(148, 87, 'stop'),
      'Look for the market where an object’s value can be overlooked.',
      'Repère le marché où la valeur d’un objet peut passer inaperçue.',
    ),
    guide(
      point(49, 119, 'stop'),
      'Switch to the auction district and the bodyguards’ perspective.',
      'Passe dans le quartier des enchères et adopte le point de vue des gardes.',
    ),
    guide(
      point(59, 119, 'stop'),
      'End at the hideout and open the Phantom Troupe’s route.',
      'Termine au repaire et ouvre le parcours de la Brigade Fantôme.',
    ),
  ],
)
