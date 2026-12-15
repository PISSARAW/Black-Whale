export const names = (fr: boolean) =>
  fr
    ? [
        'Renforcement',
        'Transformation',
        'Matérialisation',
        'Spécialisation',
        'Manipulation',
        'Émission',
      ]
    : ['Enhancement', 'Transmutation', 'Conjuration', 'Specialization', 'Manipulation', 'Emission']
export const ranks = (fr: boolean) =>
  fr
    ? ['Non évalué', 'Habile', 'Excellent', 'Génie', 'Ultime']
    : ['Unrated', 'Great', 'Excellent', 'Genius', 'Ultimate']
export const references = [
  ['Gon', '', 'Uvogin', 'Netero'],
  ['', '', 'Hisoka', 'Biscuit'],
  ['Shizuku', 'Knuckle', 'Genthru', 'Abengane'],
  ['Pakunoda', 'Neon', 'Chrollo', 'Alluka'],
  ['Morel', '', 'Illumi', ''],
  ['Razor', 'Knov', 'Silva', 'Zeno'],
]
export function initial() {
  return { native: 1, lean: -50, levels: [0, 0, 0, 0, 0, 0] }
}
export type Profile = ReturnType<typeof initial>
export function neighbor(p: Profile) {
  return (p.native + Math.sign(p.lean) + 6) % 6
}
export function point(index: number) {
  const angle = (index * Math.PI) / 3
  return [170 + 104 * Math.sin(angle), 136 - 104 * Math.cos(angle)]
}
export function position(p: Profile) {
  const a = point(p.native),
    b = point(neighbor(p))
  return a.map((v, i) => v + ((b[i] - v) * Math.abs(p.lean)) / 100)
}
export function affinity(p: Profile, type: number, fr: boolean) {
  if (type === p.native) return fr ? 'Naturelle' : 'Native'
  if (type === 3) return fr ? 'Éveil spécifique requis' : 'Specific awakening required'
  if (type === neighbor(p)) return leanLabel(p.lean, fr)
  if (p.native === 3) return fr ? 'À évaluer individuellement' : 'Assess individually'
  return standardDistance(Math.abs(p.native - type), fr)
}
function leanLabel(value: number, fr: boolean) {
  return Math.abs(value) === 50 ? (fr ? 'À mi-chemin' : 'Midpoint') : fr ? 'Tendance' : 'Leaning'
}
function standardDistance(gap: number, fr: boolean) {
  return gap === 1 || gap === 5 ? (fr ? 'Voisine' : 'Adjacent') : fr ? 'Éloignée' : 'Distant'
}
export function budget(
  input: {
    pool: number
    output: number
    targets: number
    range: number
    seconds: number
    attack: number
  },
  steps: number,
) {
  const rate = input.output * steps * input.targets * (1 + input.range / 20)
  return {
    cost: Math.ceil(rate * input.seconds),
    duration: Math.floor(input.pool / rate),
    guard: 100 - input.attack,
  }
}
export type Step = { effect: string; type: number; branch: number }
export function activeSteps(steps: Step[], branch: number) {
  return steps.filter((s) => !s.branch || s.branch === branch)
}
export function presets(fr: boolean) {
  return [
    {
      title: 'Kastro · Double',
      native: 0,
      steps: [
        { effect: fr ? 'Créer le corps' : 'Create the body', type: 2, branch: 0 },
        { effect: fr ? 'Piloter la copie' : 'Control the copy', type: 4, branch: 0 },
      ],
    },
    {
      title: 'Gon · Jajanken',
      native: 0,
      steps: (fr ? ['Pierre', 'Feuille', 'Ciseaux'] : ['Rock', 'Paper', 'Scissors']).map(
        (effect, i) => ({ effect, type: [0, 5, 1][i], branch: i + 1 }),
      ),
    },
  ]
}
export function vote(answers: number[]) {
  const counts = Array.from({ length: 6 }, (_, i) => answers.filter((a) => a === i).length)
  return counts.flatMap((n, i) => (n === Math.max(...counts) ? [i] : []))
}
