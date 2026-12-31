import { HATSU_PROFILES, type HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { hasLikeness, humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'

type Hair = 'crop' | 'swept' | 'bob' | 'long' | 'fringe' | 'hood' | 'shaved'
interface Portrait {
  name?: string
  skin: string
  hair: string
  clothes: string
  background: string
  style: Hair
  glasses?: boolean
  bangs?: boolean
  jaw?: number
}

/** Skill Hunter pages credit the source rather than Chrollo, their current user. */
const borrowed: Partial<Record<HatsuInteractionKind, Portrait | null>> = {
  pocket: {
    name: 'Owl',
    skin: '#cea18a',
    hair: '#201c24',
    clothes: '#9e664e',
    background: '#b0a069',
    style: 'bob',
    glasses: true,
  },
  divination: {
    name: 'Narumi McGait',
    skin: '#dfb598',
    hair: '#28212b',
    clothes: '#60556a',
    background: '#b6a1a1',
    style: 'bob',
    bangs: true,
    jaw: 4,
  },
  clone: {
    name: 'Kortopi',
    skin: '#d9bcab',
    hair: '#b5c3c4',
    clothes: '#e5ddd0',
    background: '#637884',
    style: 'fringe',
  },
  puppet: {
    name: 'Shalnark',
    skin: '#e0b595',
    hair: '#d7aa56',
    clothes: '#526b5b',
    background: '#a7bba3',
    style: 'swept',
  },
  polarity: {
    name: 'Meteor City Elder',
    skin: '#aa826b',
    hair: '#d6c6a9',
    clothes: '#c4b099',
    background: '#79675e',
    style: 'hood',
  },
  prophecy: {
    name: 'Neon Nostrade',
    skin: '#e9bea8',
    hair: '#80a9bc',
    clothes: '#9c728a',
    background: '#a7b8ad',
    style: 'bob',
  },
  devour: null,
  teleport: null,
  command: null,
  'identity-swap': null,
}

const owners = new Map<HatsuInteractionKind, string>()
for (const profile of HATSU_PROFILES) {
  if (profile.owner && !owners.has(profile.kind)) owners.set(profile.kind, profile.owner)
}

const hairlines: Record<Exclude<Hair, 'shaved'>, string> = {
  crop: 'M150 245 Q143 209 165 195 Q192 183 218 197 Q241 204 237 246 L225 228 L214 218 L183 218 L167 231 Z',
  swept:
    'M150 246 Q143 213 155 201 L171 197 L167 191 L194 196 L200 187 L215 199 Q238 209 238 241 L225 221 L215 233 L210 217 L199 231 L197 215 L175 225 L165 243 Z',
  bob: 'M145 278 Q138 223 151 200 Q169 179 194 188 Q233 188 239 223 L246 280 L231 301 L213 293 L225 251 L214 220 Q197 221 183 209 Q172 231 157 238 L166 285 L159 298 Z',
  long: 'M144 301 L141 243 Q139 208 156 194 Q190 177 218 195 Q242 206 244 246 L253 314 L222 321 L224 253 L218 220 L179 215 L163 238 L171 311 Z',
  fringe:
    'M140 317 L136 244 Q134 210 157 194 Q190 174 224 196 Q251 213 249 249 L252 309 L227 323 L209 288 L199 270 L189 254 L174 279 L166 304 L160 331 Z',
  hood: 'M133 306 L139 220 Q143 198 174 189 L209 187 L233 197 L243 229 L250 302 L230 317 L216 267 L216 236 L164 234 L169 277 L157 317 Z',
}

function seedFor(value: string) {
  let seed = 2166136261
  for (const letter of value) seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619)
  return seed >>> 0
}

const anonymousSkin = ['#b77859', '#dda889', '#c1886f', '#e3bfa8', '#915c44']
const anonymousHair = ['#362631', '#715746', '#534c64', '#283535', '#ad7657']
const anonymousClothes = ['#49616a', '#7b4858', '#806141', '#536457', '#686079']
const anonymousBackground = ['#a8a47a', '#9c8b9b', '#a8adad', '#b69e89', '#a4a799']
const anonymousStyles: Hair[] = ['crop', 'swept', 'bob', 'long', 'shaved']

function portraitFor(page: HatsuInteractionKind): Portrait {
  const stated = borrowed[page]
  if (stated) return stated
  const name = stated === null ? undefined : owners.get(page)
  const seed = seedFor(name ?? page)
  const portrait: Portrait = {
    name,
    skin: anonymousSkin[seed % anonymousSkin.length],
    hair: anonymousHair[(seed >>> 4) % anonymousHair.length],
    clothes: anonymousClothes[(seed >>> 8) % anonymousClothes.length],
    background: anonymousBackground[(seed >>> 12) % anonymousBackground.length],
    style: anonymousStyles[(seed >>> 16) % anonymousStyles.length],
    jaw: ((seed >>> 20) % 13) - 6,
  }
  if (!name) return portrait
  const id = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (!hasLikeness(id)) return portrait
  const profile = humanProfile({
    id,
    kind: 'avatar',
    size: 0.42,
    tierId: '',
    spaceId: '',
    colour: 0,
    stage: 0,
    hidden: false,
    at: [0, 0],
    y: 0,
    human: { identity: id, role: 'witness', pose: 'idle' },
  })
  const colour = (value: number) => '#' + value.toString(16).padStart(6, '0')
  const style =
    profile.hairStyle === 'shaved'
      ? 'shaved'
      : profile.hairStyle === 'long' || profile.hairStyle === 'ponytail'
        ? 'long'
        : profile.hairStyle === 'bowl'
          ? 'bob'
          : 'swept'
  return {
    ...portrait,
    skin: colour(profile.skin),
    hair: colour(profile.hair),
    clothes: colour(profile.jacket),
    style,
  }
}

export function paintOwnerPortrait(brush: CanvasRenderingContext2D, page: HatsuInteractionKind) {
  const portrait = portraitFor(page)
  const { style, jaw = 0 } = portrait
  brush.fillStyle = '#877562'
  brush.fillRect(106, 175, 172, 170)
  brush.fillStyle = portrait.background
  brush.fillRect(115, 184, 154, 152)
  brush.fillStyle = portrait.clothes
  brush.fill(new Path2D('M128 336 Q143 301 174 294 L211 294 Q241 304 255 336 Z'))
  brush.fillStyle = portrait.skin
  brush.fill(
    new Path2D(
      `M175 278 L208 278 L211 307 Q191 322 172 307 Z
      M151 236 Q154 205 190 204 Q226 202 234 236 L${223 + jaw} 279
      Q219 291 192 304 Q167 290 ${160 - jaw} 277 Z`,
    ),
  )
  brush.strokeStyle = '#644b48'
  brush.lineWidth = 2
  brush.stroke(
    new Path2D(
      'M166 245 Q173 242 181 246 M200 245 Q211 241 220 246 M192 250 L186 270 L195 271 M182 281 Q193 284 205 280',
    ),
  )
  brush.fillStyle = '#302930'
  brush.fillRect(174, 245, 4, 5)
  brush.fillRect(207, 245, 4, 5)
  if (style !== 'shaved') {
    brush.fillStyle = portrait.hair
    brush.fill(new Path2D(hairlines[style]))
  }
  if (portrait.bangs) {
    brush.fill(
      new Path2D(
        'M154 231 L159 218 L220 213 L234 236 L216 231 L204 237 L194 229 L178 236 L165 230 Z',
      ),
    )
  }
  if (portrait.glasses) {
    brush.fillStyle = '#302734'
    brush.fill(new Path2D('M158 245 L225 245 L220 267 L200 269 L191 257 L183 268 L164 267 Z'))
  }
  if (style === 'fringe') {
    brush.fillStyle = '#dec9bc'
    brush.fill(new Path2D('M184 251 Q191 245 197 251 Q194 258 188 257 Z'))
    brush.fillStyle = '#4c4a55'
    brush.fillRect(190, 250, 3, 6)
  }
  if (style === 'hood') {
    brush.fillStyle = '#51433e'
    brush.fill(new Path2D('M164 220 Q190 228 221 218 L217 250 L202 265 L176 264 L161 248 Z'))
    brush.strokeStyle = '#a69885'
    brush.stroke(
      new Path2D(
        'M147 213 Q184 219 235 207 M152 224 Q182 233 232 218 M158 285 L173 297 L212 291 L226 278',
      ),
    )
  }
  if (portrait.name) {
    brush.fillStyle = '#514537'
    brush.textAlign = 'center'
    brush.font = '17px Georgia'
    brush.fillText(portrait.name, 192, 367, 250)
  }
}
