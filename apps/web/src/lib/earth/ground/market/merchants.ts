const names = [
  'Iria',
  'Basko',
  'Sumi',
  'Oren',
  'Luma',
  'Nilo',
  'Avi',
  'Mika',
  'Sol',
  'Eren',
  'Yuna',
  'Nora',
  'Rami',
  'Milo',
  'Nami',
  'Tali',
  'Pio',
]
const welcomes = [
  [
    'Looking for a travel journal? Try the shelf by the window.',
    'Un carnet de voyage ? Regarde du côté de la vitrine.',
  ],
  [
    'The first batch is out. Smell that toasted crust?',
    'La première fournée est prête. Tu sens cette croûte grillée ?',
  ],
  [
    'Pick a colour and I’ll build the bouquet around it.',
    'Choisis une couleur et je composerai ton bouquet autour.',
  ],
  [
    'I saved you a seat. How do you take your coffee?',
    'Je t’ai gardé une place. Comment prends-tu ton café ?',
  ],
  ['Try a slice before you choose a basket.', 'Goûte un quartier avant de choisir ton panier.'],
  [
    'That buckle looks tired. Want me to take a look?',
    'Cette boucle a bien vécu. Tu veux que je regarde ?',
  ],
]
export function merchant(city: number, trade: number, fr: boolean) {
  return {
    name: names[(city * 7 + trade * 3) % names.length]!,
    welcome: welcomes[trade]![fr ? 1 : 0]!,
  }
}
