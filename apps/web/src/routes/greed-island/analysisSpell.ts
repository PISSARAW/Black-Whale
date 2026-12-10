import type { PlayableContest } from './course'

export const prizeEffects = {
  april:
    'Recense les personnes rencontrées au cours de ta vie, avec les souvenirs et les conversations qui vous lient.',
  august: 'Règle l’intensité de dix émotions chez une autre personne.',
  december: 'Reproduis la voix d’une personne pendant une heure par bonbon.',
  february: 'Entre deux choix, désigne celui qui sert le mieux ton intérêt.',
  january:
    'Une fois porté, le collier repousse les malédictions. Il peut aussi dissiper celles des cartes qu’il touche.',
  july: 'Mesure ton humeur et la règle selon le moment où tu souhaites en changer.',
  june: 'Procure une immense richesse au prix d’une vie solitaire.',
  march: 'Fait pousser des poils ou des cheveux sur la zone où il est appliqué.',
  may: 'Fais asseoir quelqu’un sur le coussin pour qu’il accepte une faveur.',
  november:
    'La personne à qui tu remets ce questionnaire répond sincèrement aux questions qui te concernent.',
  october:
    'Ces sauterelles portent des perles dans l’abdomen et apparaissent en grand nombre à de longs intervalles.',
  september:
    'Tranche ce qui est faux. Sur ce qui est vrai, la lame se brise et se reforme après un jour au fourreau.',
} satisfies Record<PlayableContest, string>
