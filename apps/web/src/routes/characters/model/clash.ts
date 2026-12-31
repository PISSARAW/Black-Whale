import * as THREE from 'three'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { animateChrolloBook } from '@black-whale/clash/chrolloFigure'
import { createFighter } from '@black-whale/clash/fightState'
import { emptyBattleCantabile } from '@black-whale/clash/battleCantabileTypes'
import { createTextureSurprise } from '@black-whale/clash/hisokaTextureOrigin'
import { animatePadailleWeapon } from '@black-whale/clash/padailleFigure'
import { poseEquipment, prologue, mantle, projection, snake, tools } from './sharedForms'
import { projectHanzo } from '@black-whale/clash/hanzoProjection'
import { isKameoId } from '@black-whale/clash/kameos/catalogue'
import { uncoverTserriednich } from '$lib/fighting/victory/tserriednichLikeness'
import { victoryActor } from '$lib/fighting/victory/actors'
import { PALETTES, paletteUnlocked, type Palette } from '@black-whale/clash/presentation/collection'
import { browserCareerStorage } from '$lib/fighting/career/storage'
import { loadSoloSave } from '$lib/fighting/solo/storage'
import type { SoloRouteId } from '@black-whale/clash/solo/types'
import type { ArcadeFighter, FighterId } from '@black-whale/clash/types'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { PAIN } from '@black-whale/scene-kit/tour/painPackerParts'
import { buildCastHuman, modelPaint } from '@black-whale/island-kit/cast/tourModel'
import { buildCastClash } from '@black-whale/island-kit/cast/clashModel'
import { castClashDefinition } from '@black-whale/island-kit/cast/clashIdentity'
import {
  equipPacker,
  islandOutfits,
  shipLook,
  supportsClash,
  type Outfit,
  type Subject,
} from './wardrobe'

type Form = {
  key: string
  label: [string, string]
  change?: (fighter: ArcadeFighter) => ArcadeFighter
}
function disguise(disguiseMode: 'unpinned-hisoka' | 'pinned-gittarackur'): Form['change'] {
  return (fighter) => ({
    ...fighter,
    illumi: { order: 'stay', disguised: true, preparation: 0, disguiseMode },
  })
}

function form(look: typeof mantle, change?: Form['change']): Form {
  return { key: look.key, label: [look.fr, look.en], change }
}
function astralDouble(fighter: ArcadeFighter) {
  const body = projectHanzo(fighter)
  return { ...body, hanzoProjection: { ...body.hanzoProjection!, startupFrames: 0 } }
}

// Only authored changes of dress or body. Borrowed bodies already have their own entries.
const forms: Partial<Record<FighterId, Form[]>> = {
  biscuit: [
    {
      key: 'true-form',
      label: ['Forme véritable', 'True form'],
      change: (fighter) => ({ ...fighter, biscuitTrueForm: true }),
    },
  ],
  illumi: [
    {
      key: 'gittarackur',
      label: ['Gittarackur', 'Gittarackur'],
      change: disguise('pinned-gittarackur'),
    },
    {
      key: 'hisoka',
      label: ['Visage de Hisoka', 'Hisoka’s face'],
      change: disguise('unpinned-hisoka'),
    },
  ],
  bonolenov: [
    {
      key: 'unwrapped',
      label: ['Sans bandages', 'Unwrapped'],
      change: (fighter) => ({
        ...fighter,
        battleCantabile: { ...emptyBattleCantabile(), unwrapped: true },
      }),
    },
    form(prologue, (fighter) => ({
      ...fighter,
      battleCantabile: { ...emptyBattleCantabile(), prologue: true },
    })),
  ],
  feitan: [{ key: 'pain-packer', label: ['Pain Packer', 'Pain Packer'] }],
  hanzo: [form(mantle, projectHanzo), form(projection, astralDouble)],
  gel: [form(snake)],
  padaille: tools.map((tool) => form(tool, (fighter) => ({ ...fighter, padailleTool: tool.key }))),
  hisoka: [
    {
      key: 'texture',
      label: ['Texture Surprise', 'Texture Surprise'],
      change: (fighter) => ({ ...fighter, textureSurprise: createTextureSurprise(fighter) }),
    },
  ],
  tserriednich: [{ key: 'unmasked', label: ['Sans masque', 'Unmasked'] }],
}

function poseFighter(model: ReturnType<typeof buildFightFigure>, body: ArcadeFighter, form?: Form) {
  model.animate(0, isKameoId(body.id) || form ? 'idle' : 'guard')
  poseEquipment(model, form?.key)
  if (body.padailleTool) animatePadailleWeapon(model.turns, body, 0)
  animateChrolloBook(model.turns, body)
}

function renderFighter(
  subject: Subject,
  fighter: ArcadeFighter,
  options: { form?: Form; palette?: Palette },
) {
  const { form, palette } = options
  const body = form?.change?.(fighter) ?? fighter
  const model = buildFightFigure({ THREE, glow: modelPaint(), fighter: body, palette })
  poseFighter(model, body, form)
  if (form?.key === 'pain-packer') equipPacker(model, shipLook(subject))
  if (form?.key === 'unmasked') uncoverTserriednich(victoryActor(model.root, body.id).head)
  model.root.name = 'clash:' + subject.id
  return model.root
}

function combatLooks(subject: Subject, id: FighterId, routes: readonly SoloRouteId[]): Outfit[] {
  const lang = subject.fr ? 0 : 1
  const fighter = createFighter({ id, x: 0, facing: 1, health: 100 })
  const swatch = humanProfile(shipLook(subject))
  const support = isKameoId(id)
  const label = support ? ['Renfort', 'Support'] : ['Tenue de combat', 'Combat outfit']
  const primary: Outfit = {
    key: 'clash',
    label: label[lang],
    source: 'Clash',
    swatch,
    build: (palette = 'native') =>
      renderFighter(subject, fighter, {
        palette: support || !paletteUnlocked(palette, routes) ? 'native' : palette,
      }),
  }
  if (support) return [primary]
  primary.palettes = PALETTES.map(({ id, label }) => ({
    id,
    label: label[lang],
    locked: !paletteUnlocked(id, routes),
  }))
  return [
    primary,
    ...(forms[id] ?? []).map((form) => ({
      key: form.key,
      label: form.label[lang],
      source: 'Clash',
      swatch:
        form.key === 'pain-packer'
          ? { jacket: PAIN.red, shirt: PAIN.white, accent: PAIN.black }
          : swatch,
      build: () => renderFighter(subject, fighter, { form }),
    })),
  ]
}

export function clashOutfits(subject: Subject, routes?: readonly SoloRouteId[]): Outfit[] {
  if (!supportsClash(subject)) return []
  const definition = castClashDefinition(subject.id)
  const native = definition
    ? combatLooks(
        subject,
        definition.id,
        routes ?? loadSoloSave(browserCareerStorage()).save.routes,
      )
    : []
  return [
    ...native,
    ...islandOutfits(
      subject,
      (options) => (buildCastClash(options) ?? buildCastHuman(options)).root,
    ),
  ]
}
