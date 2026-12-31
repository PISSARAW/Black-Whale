import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import type { HumanAppearance } from '@black-whale/scene-kit/tour/humanAppearance'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { wardrobeFor } from '$lib/tour/cast/wardrobe'
import { twinWardrobe } from '@black-whale/scene-kit/tour/mangaTwinWardrobe'
import { biscuitTrueFormProfile, shapeBiscuitTrueForm } from '@black-whale/clash/biscuitFigure'
import { syncPainPackerRig } from '@black-whale/clash/painPackerRig'
import {
  buildPainPackerModel,
  PAIN_PACKER_JOINTS,
} from '@black-whale/scene-kit/tour/painPackerModel'
import { PAIN } from '@black-whale/scene-kit/tour/painPackerParts'
import type { Palette } from '@black-whale/clash/presentation/collection'
import { castClashDefinition } from '@black-whale/island-kit/cast/clashIdentity'
import { islandCast } from '@black-whale/island-kit/cast/catalogue'
import { hasVisualAppearance } from '@black-whale/island-kit/cast/preferredEdition'
import { editionDetails } from '@black-whale/island-kit/cast/editionLooks'
import {
  buildCastHuman,
  modelPaint,
  type CastModelOptions,
} from '@black-whale/island-kit/cast/tourModel'
import {
  formPaint,
  dressTourForm,
  poseEquipment,
  prologue,
  mantle,
  projection,
  snake,
  tools,
} from './sharedForms'
import { castHumanLook, castHumanProfile } from '@black-whale/island-kit/cast/humanLook'

export type Subject = { id: string; role?: string | null; restricted: boolean; fr: boolean }
export type Outfit = {
  key: string
  label: string
  source: string
  swatch: { jacket: number; shirt: number; accent: number }
  build: (palette?: Palette) => THREE.Group
  palettes?: { id: Palette; label: string; locked: boolean }[]
}

type Look = {
  key: string
  fr: string
  en: string
  appearance?: Partial<HumanAppearance>
}
const banquet: Look = {
  key: 'banquet',
  fr: 'Robe du banquet',
  en: 'Banquet dress',
  appearance: { royalCostume: 'twins-banquet' },
}
const swaddle: Look = { key: 'swaddle', fr: 'Langes', en: 'Swaddled', appearance: { pose: 'held' } }
const shipLooks: Record<string, Look[]> = {
  'feitan-portor': [{ key: 'pain-packer', fr: 'Pain Packer', en: 'Pain Packer' }],
  'prince-kacho': [banquet],
  'prince-fugetsu': [
    banquet,
    {
      key: 'night',
      fr: 'Tenue de nuit',
      en: 'Nightwear',
      appearance: { royalCostume: 'fugetsu-night' },
    },
  ],
  'keni-wang': [
    { key: 'suit', fr: 'Costume sombre', en: 'Dark suit', appearance: { plainSuit: true } },
  ],
  'prince-tserriednich': [
    { key: 'unmasked', fr: 'Sans masque', en: 'Unmasked', appearance: { unmasked: true } },
  ],
  hanzo: [mantle, projection],
  gel: [snake],
  padaille: tools,
  'bonolenov-ndongo': [
    prologue,
    {
      key: 'hisoka',
      fr: 'Déguisement de Hisoka',
      en: 'Hisoka disguise',
      appearance: { bonolenovDisguise: 'hisoka' },
    },
    {
      key: 'lynch',
      fr: 'Déguisement de Lynch',
      en: 'Lynch disguise',
      appearance: { bonolenovDisguise: 'lynch' },
    },
  ],
  'biscuit-krueger': [{ key: 'true-form', fr: 'Forme véritable', en: 'True form' }],
  'prince-woble': [swaddle],
  'oito-nephew-fake-woble': [swaddle],
}

// Use the register's own mapping, including names with different slugs on the ship.
const islandByIdentity = new Map(
  islandCast.map((character) => [castHumanLook(character, 'tour').human?.identity, character]),
)

export function supportsClash({ id, restricted }: Subject) {
  return !restricted && Boolean(castClashDefinition(id) || islandByIdentity.has(id))
}

export function equipPacker(model: ReturnType<typeof buildHumanFigure>, seen: HumanLook) {
  const glow = modelPaint()
  const root = new THREE.Group()
  buildPainPackerModel({ ...seen, size: 1 }, { THREE, root, glow, skin: glow(0xffffff, 1) })
  const joints = new Map<string, THREE.Group>()
  for (const name of PAIN_PACKER_JOINTS) {
    const part = root.getObjectByName(name)
    if (part instanceof THREE.Group) joints.set(name, part)
  }
  model.root.add(root)
  syncPainPackerRig({ THREE, figure: model.turns, outfit: { root, joints }, active: true })
}

export function shipLook({ id, role }: Subject, appearance?: Partial<HumanAppearance>): HumanLook {
  const human: HumanAppearance = {
    role: 'witness',
    ...wardrobeFor(role),
    identity: id,
    pose: 'idle',
    aura: 'none',
    ...appearance,
  }
  return {
    id,
    kind: 'avatar',
    spaceId: 'characters',
    tierId: 'profile',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human,
  }
}

function shipOutfit(subject: Subject, look: Look): Outfit {
  const { fr } = subject
  const seen = shipLook(subject, look.appearance)
  const human = seen.human!
  const base = humanProfile(seen)
  const profile =
    look.key === 'true-form' ? biscuitTrueFormProfile(base) : twinWardrobe(base, human)
  return {
    key: look.key,
    label: fr ? look.fr : look.en,
    source: 'Black Whale',
    swatch:
      look.key === 'pain-packer'
        ? { jacket: PAIN.red, shirt: PAIN.white, accent: PAIN.black }
        : profile,
    build() {
      const glow = formPaint(look.key)
      const model = buildHumanFigure({ THREE, seen, glow, profile })
      if (look.key === 'true-form') shapeBiscuitTrueForm(model)
      dressTourForm(model, look.key, glow)
      model.animate(0, human.pose)
      poseEquipment(model, look.key)
      if (look.key === 'pain-packer') equipPacker(model, seen)
      return model.root
    },
  }
}

export function islandOutfits(
  { id, fr }: Subject,
  combatBuild?: (options: CastModelOptions) => THREE.Group,
) {
  const character = islandByIdentity.get(id)
  if (!character) return []
  const labels = ['Manga', fr ? 'OAV de 1999' : '1999 OVA', fr ? 'Anime de 2011' : '2011 anime']
  const mode = combatBuild ? 'clash' : 'tour'
  const seen = castHumanLook(character, mode)
  const distinct = new Map<string, Outfit>()
  character.appearances.forEach((appearance, version) => {
    const details = editionDetails(character.id, version)
    if (!hasVisualAppearance(appearance) || !details) return
    const profile = castHumanProfile(character, seen, version)
    const signature = JSON.stringify([profile, details.iris])
    const shared = distinct.get(signature)
    if (shared) {
      shared.label += ' · ' + labels[version]
      return
    }
    distinct.set(signature, {
      key: 'island-' + version,
      label: labels[version],
      source: 'Greed Island',
      swatch: profile,
      build: () =>
        combatBuild
          ? combatBuild({ character, mode, version })
          : buildCastHuman({ character, mode, version }).root,
    })
  })
  // The register can preview a known body even for a mention (e.g. Izunavi).
  // Do not attribute an edition or an extra costume to it.
  if (combatBuild && !distinct.size && !castClashDefinition(id)) {
    return [
      {
        key: 'register',
        label: fr ? 'Modèle du registre' : 'Register model',
        source: 'Greed Island',
        swatch: humanProfile(seen),
        build: () => combatBuild({ character, mode, version: 0 }),
      },
    ]
  }
  return [...distinct.values()]
}

export function outfits(subject: Subject) {
  const standard = shipOutfit(subject, { key: 'ship', fr: 'Tenue principale', en: 'Main outfit' })
  // Scene-specific disguises are undated on the character page.
  const extras = subject.restricted ? [] : (shipLooks[subject.id] ?? [])
  return [standard, ...extras.map((look) => shipOutfit(subject, look)), ...islandOutfits(subject)]
}
