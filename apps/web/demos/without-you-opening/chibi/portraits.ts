import { ink, oval, path, spark, type Pen, type Point } from './ink'

type Profile = {
  hair: string
  dress: string
  cut: 'sister' | 'bangs' | 'long' | 'sides' | 'crest' | 'none'
  mark?: string
}
const cast: Record<string, Profile> = {
  fugetsu: { hair: '#292939', dress: '#f3edec', cut: 'sister', mark: 'flower' },
  kacho: { hair: '#efca82', dress: '#fff1e1', cut: 'long', mark: 'flower' },
  melody: { hair: '#372f42', dress: '#403950', cut: 'sides', mark: 'bow' },
  keeney: { hair: '#c8b187', dress: '#373143', cut: 'sides', mark: 'bow' },
  kaiser: { hair: '#25273a', dress: '#414354', cut: 'bangs', mark: 'glasses' },
  mizaistom: { hair: '#202337', dress: '#4d586b', cut: 'crest', mark: 'tie' },
  steiner: { hair: '#69505c', dress: '#4f5867', cut: 'crest', mark: 'tie' },
  guard: { hair: '#545060', dress: '#59677d', cut: 'crest', mark: 'cap' },
  zhang: { hair: '#292533', dress: '#655467', cut: 'none', mark: 'crest' },
  tserriednich: { hair: '#edc491', dress: '#342735', cut: 'long', mark: 'beard' },
  benjamin: { hair: '#edcc9d', dress: '#768269', cut: 'crest', mark: 'tie' },
  tubeppa: { hair: '#d2c096', dress: '#66667c', cut: 'bangs', mark: 'glasses' },
  luzurus: { hair: '#3b3141', dress: '#ac8066', cut: 'long', mark: 'tie' },
  basho: { hair: '#3d3544', dress: '#65515e', cut: 'crest', mark: 'beard' },
}

const cut = {
  sister:
    'M-31 10Q-36-18-22-30Q-7-42 12-32Q31-27 32-5L30 19L24 12L21-8Q2-10-10-21Q-15-12-25-6L-26 20Z',
  bangs: 'M-31 10Q-43-15-22-30Q0-43 24-28Q38-18 31 11L23 4L19-10L12-5L11-12L2-9L-8-14L-18-7L-24 8Z',
  crest:
    'M-31 9L-33-12L-25-27L-16-23L-13-36L-3-32L2-37L12-30L26-28L30-19L34-14L30 8L23 2L19-12L-21-8L-24 2Z',
  long: 'M-31 11Q-37-17-21-30Q2-41 25-27Q39-15 32 15L24 9L21-8L13-5L9-13L-3-8L-8-15L-19-7L-24 18Z',
  sides: 'M-28-13Q-34 0-31 17L-34 35Q-23 33-21 19L-23-3Z M29-9Q34 6 30 22L34 37Q22 35 21 18L24-1Z',
  none: '',
}

function costume(pen: Pen, who: string, profile: Profile) {
  if (profile.cut === 'long' || profile.cut === 'sister') {
    path(pen, 'M-31-9Q-28-39 2-38Q36-37 36-6L38 27Q30 40 15 29L-20 31Q-31 42-38 31Z', {
      fill: profile.hair,
    })
  }
  path(pen, 'M-21 51Q-27 39-18 23Q0 17 18 23Q27 39 21 51Z', { fill: profile.dress })
  if (who === 'kacho' || who === 'fugetsu') {
    path(pen, 'M-21 32L0 39L21 32M-21 39L0 46L21 39', { stroke: '#93758e', width: 4 })
  } else {
    path(pen, 'M-13 24L0 30L13 24L6 39L0 33L-6 39Z', { fill: '#f8eadb', width: 1.35 })
  }
}

const faceMark: Record<string, string> = {
  beard: 'M-9 16Q0 22 9 16M-6 22Q0 25 6 22',
  glasses: 'M-17 1H-3V11H-17ZM3 1H17V11H3ZM-3 5H3',
  crest: 'M-7-17H7M0-22V-13',
  cap: 'M-28-22Q0-38 28-22L23-13L-29-15Z',
}

function face(pen: Pen, look: { profile: Profile; blink: boolean; worried: boolean }) {
  const { profile, blink, worried } = look
  oval(pen, [0, 0], { rx: 30, ry: 28, fill: '#ffe2c6', outlined: true })
  if (profile.cut !== 'none') path(pen, cut[profile.cut], { fill: profile.hair })
  for (const side of [-1, 1]) {
    oval(pen, [side * 19, 13], { rx: 5.5, ry: 2.6, fill: '#eea4aa95' })
    oval(pen, [side * 10, 5], { rx: 3.5, ry: blink ? 1 : 5.8, fill: ink })
    if (!blink) oval(pen, [side * 10 + 0.8, 3.1], { rx: 1, ry: 1.3, fill: '#fff6dc' })
  }
  const mark = profile.mark
  if (mark && faceMark[mark])
    path(pen, faceMark[mark], { width: 1.55, fill: mark === 'cap' ? '#617283' : undefined })
  if (mark === 'flower') spark(pen, [26, -12], { size: 8, fill: '#ed8cac' })
  path(pen, worried ? 'M-4 18Q0 13 4 18' : 'M-4 16Q0 21 4 16', { width: 1.5 })
}

export function chibi(
  pen: Pen,
  style: {
    actor: string
    at: Point
    time: number
    scale: number
    gesture?: number
    worried?: boolean
  },
) {
  const { actor, at, time, scale, gesture = 0, worried = false } = style
  const profile = cast[actor] ?? cast.guard!
  const blink = Math.abs(((time + at[0] * 0.03) % 3.19) - 2.76) < 0.071
  pen.save()
  pen.translate(at[0], at[1] - 8 * gesture + 1.3 * Math.sin(time * 3.7 + at[0]))
  pen.scale(scale * (1 - 0.025 * gesture), scale * (1 + 0.055 * gesture))
  pen.lineJoin = 'round'
  pen.lineCap = 'round'
  oval(pen, [0, 53], { rx: 29, ry: 5.2, fill: '#33183331' })
  costume(pen, actor, profile)
  const hand: Point = [37 + 12 * gesture, 32 - 19 * gesture]
  const arm = `M16 32Q28 40 ${hand[0]} ${hand[1]}`
  path(pen, arm, { width: 11 })
  path(pen, arm, { stroke: profile.dress, width: 7 })
  oval(pen, hand, { rx: 6, ry: 5.1, fill: '#ffe2c6', outlined: true })
  face(pen, { profile, blink, worried })
  if (profile.mark === 'bow') path(pen, 'M-8 28L0 32L8 28V36L0 32L-8 36Z', { fill: ink, width: 0 })
  pen.restore()
}
