import { scene } from '../audit/scene.server'
import { trip } from '../define.server'
import { fourthDay } from './manifest.server'
const council = scene(104, 319, {
  en: 'The twelve Zodiacs meet to set election rules.',
  fr: 'Les douze Zodiaques se réunissent pour fixer les règles de l’élection.',
})
export const medical = fourthDay(
  'In the medical sector on Tier 3.',
  'Dans le secteur médical du pont 3.',
)
const government = fourthDay(
  'In the government sector on Tier 3.',
  'Dans le secteur gouvernemental du pont 3.',
)
export const officers = [
  ...['Mizaistom', 'Botobai', 'Piyon', 'Cluck', 'Ginta'].map((name) =>
    trip(name.toLowerCase(), [name, name], [council, government]),
  ),
  ...['Cheadle', 'Gel'].map((name) => trip(name.toLowerCase(), [name, name], [council, medical])),
]
