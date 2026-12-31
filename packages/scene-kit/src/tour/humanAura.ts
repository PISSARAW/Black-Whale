import type { Group, Material, Mesh, MeshBasicMaterial, ShaderMaterial } from 'three'
import { createNenTechniqueState, type NenTechniqueState } from '@black-whale/nen-engine'
import type { BufferGeometry } from 'three'
import { auraGlassFor, type AuraGlass } from './auraRefraction'
import type { Apparition } from './apparition'
import type { HumanLook } from './humanFigure'
import { buildEnDome, unitDome } from './humanAuraDome'
import { buildRenFlames } from './humanAuraFlames'
import { skinLevelOf, wrapInAura } from './humanAuraSkin'
import { sharedVisitorAuraMaterial, visitorAuraGeometry } from './visitorAura'

type Three = typeof import('three')

export type HumanZone = 'head' | 'torso' | 'hands' | 'feet'

/** A refractive material for one bend, or null on a palier that cannot pay. */
export type Glass = (glass: AuraGlass) => Material | null

/**
 * The aura a figure is wearing, as meshes.
 *
 * Built apart from the body because it answers to a different source: the body
 * comes from the passenger's profile, the aura from their Nen state and from
 * whether the observer is using Gyo. The animation loop closes over what this
 * returns; nothing here moves on its own.
 */
export interface HumanAuraBuild {
  THREE: Three
  geometry: (THREE: Three, key: string, make: () => BufferGeometry) => BufferGeometry
  glow: (colour: number, opacity: number) => MeshBasicMaterial
  /** Absent on `low`, where the walk does not resample the frame at all. */
  glass?: Glass
  auraStyle?: 'human' | 'visitor'
  seen: HumanLook
  nen: NenTechniqueState<HumanZone>
  /** False when the aura is concealed with In and the observer has no Gyo. */
  auraVisible: boolean
  /** True wherever the air bends around it, light or not. See `auraSight.ts`. */
  auraFelt: boolean
  /** Whether the observer is in Gyo, which reads the fine grain and the Zetsu trace. */
  observerGyo: boolean
  figure: Group
  root: Group
}

export interface HumanAura {
  onFlames: Mesh[]
  renFlames: Mesh[]
  eyeAuras: Mesh[]
  koPoints: Mesh[]
  ryuPoints: Mesh[]
  enFields: Mesh[]
  onCore: Mesh | null
  /** Ten, Ren or Ken as a layer on the body's own meshes. See `humanAuraSkin`. */
  skin: Mesh[]
  /** The volume the aura occupies, seen from outside. See `auraRefraction`. */
  auraGlass: Mesh | null
  visitorShell: Mesh<BufferGeometry, ShaderMaterial> | null
}

const zonePositions: Record<HumanZone, [number, number, number]> = {
  head: [0, 1.7, 0],
  torso: [0, 1.08, 0],
  hands: [0, 1.02, 0.24],
  feet: [0, -0.05, 0.08],
}

/**
 * What aura a body is carrying, for the shapes that predate the declaration.
 *
 * Two functions rather than one because they answer different questions: the
 * first is a guess made from a card's stage number, and the second is the
 * engine state every human figure consumes. They moved here out of the figure
 * builder — the subject is the aura, and this is the aura's file.
 */
function legacyAura(seen: HumanLook): NonNullable<Apparition['human']>['aura'] {
  if (seen.human?.aura) return seen.human.aura
  if (seen.kind !== 'combatant') return 'none'
  return (['ten', 'ren', 'zetsu'] as const)[seen.stage % 3]
}

export function nenState(seen: HumanLook): NenTechniqueState<HumanZone> {
  if (seen.human?.nen) return seen.human.nen
  const state = createNenTechniqueState<HumanZone>()
  const aura = legacyAura(seen)
  state.mode = aura === 'none' || !aura ? 'zetsu' : aura
  return state
}

function visitorTechniqueFor(
  { auraStyle, nen }: HumanAuraBuild,
  level: ReturnType<typeof skinLevelOf>,
) {
  if (auraStyle !== 'visitor' || nen.mode === 'zetsu') return null
  if (nen.on) return 'on'
  return level === 'ren' ? 'ren' : null
}

type VisitorTechnique = ReturnType<typeof visitorTechniqueFor>

function buildAuraSkin(
  build: HumanAuraBuild,
  level: ReturnType<typeof skinLevelOf>,
  visitorTechnique: VisitorTechnique,
) {
  const { THREE, geometry, figure, auraVisible, observerGyo, seen } = build
  let visitorShell: HumanAura['visitorShell'] = null
  // The skin wraps the body as it stands, so it goes on before any aura mesh.
  const skin =
    auraVisible && level && !visitorTechnique
      ? wrapInAura(THREE, figure, { colour: seen.colour, level })
      : []
  if (auraVisible && visitorTechnique) {
    visitorShell = new THREE.Mesh(
      geometry(THREE, 'aura:visitor', () => visitorAuraGeometry(THREE)),
      sharedVisitorAuraMaterial(THREE, visitorTechnique),
    )
    visitorShell.name = `nen-visitor-${visitorTechnique}`
    // Centre the visitor's 2.4 m envelope on the rig rather than the camera.
    visitorShell.position.y = -0.2
    figure.add(visitorShell)
  }
  // Under Gyo, a declared user in Zetsu shows the trace of nodes kept shut.
  if (observerGyo && seen.human?.aura === 'zetsu')
    skin.push(...wrapInAura(THREE, figure, { colour: seen.colour, level: 'zetsu' }))
  return { skin, visitorShell }
}

function buildAuraGlass(build: HumanAuraBuild, visitorTechnique: VisitorTechnique) {
  const { THREE, geometry, figure, auraFelt, nen, glass } = build
  // The shell goes on before anything else so that the flames, the mantle and
  // the Ko point are all *inside* it: the aura is one volume, and a Ren whose
  // own tongues hung outside the air it bends would read as two effects on the
  // same body. It is the only thing here that is not additive light, which is
  // the whole of the argument in `auraRefraction`: seen from across a room, an
  // aura displaces the corridor behind it rather than adding a halo to it.
  // Not under Ko: the rest of the body is bare, so there is no volume to bend.
  const worn = auraFelt && !nen.ko && !visitorTechnique ? auraGlassFor(nen) : null
  const glassMaterial = worn && glass ? glass(worn) : null
  if (glassMaterial) {
    const shell = new THREE.Mesh(
      geometry(THREE, 'aura:glass', () => new THREE.SphereGeometry(1, 24, 16)),
      glassMaterial,
    )
    shell.name = 'nen-aura-glass'
    shell.scale.set(1, 1.5, 1)
    shell.position.y = 0.9
    figure.add(shell)
    return shell
  }
  return null
}

function buildOn(build: HumanAuraBuild, visitorTechnique: VisitorTechnique) {
  const { THREE, geometry, glow, figure, auraVisible, nen } = build
  const onFlames: Mesh[] = []
  let onCore: Mesh | null = null
  if (auraVisible && nen.on && !visitorTechnique) {
    const core = new THREE.Mesh(
      geometry(THREE, 'aura:on-core', () => new THREE.SphereGeometry(0.92, 22, 16)),
      glow(0x020612, 0.46),
    )
    core.name = 'nen-on-core'
    core.scale.y = 1.48
    core.position.y = 0.9
    figure.add(core)
    onCore = core
    for (let index = 0; index < 28; index++) {
      const outer = index % 2 === 0
      const flame = new THREE.Mesh(
        geometry(
          THREE,
          `aura:on-flame:${index % 4}:${index % 5}`,
          () => new THREE.ConeGeometry(0.07 + (index % 4) * 0.018, 0.58 + (index % 5) * 0.1, 7),
        ),
        glow(outer ? 0x123b7a : 0x01040c, outer ? 0.44 : 0.76),
      )
      const angle = (index / 28) * Math.PI * 2
      flame.name = 'nen-on-flame'
      flame.position.set(Math.cos(angle) * 0.62, 0.2 + (index % 7) * 0.27, Math.sin(angle) * 0.62)
      flame.rotation.z = Math.cos(angle) * -0.3
      flame.rotation.x = Math.sin(angle) * 0.3
      flame.userData.onAngle = angle
      flame.userData.onLayer = index % 7
      onFlames.push(flame)
      figure.add(flame)
    }
  }
  return { onFlames, onCore }
}

function buildGyoEyes(build: HumanAuraBuild) {
  const { THREE, geometry, glow, figure, auraVisible, observerGyo, seen, nen } = build
  const eyeAuras: Mesh[] = []
  // En, Ryu and another's Gyo are the fine grain of an aura: Gyo reads them.
  if (auraVisible && observerGyo && nen.gyo) {
    for (const side of [-1, 1]) {
      const eyeAura = new THREE.Mesh(
        geometry(THREE, 'aura:gyo-eye', () => new THREE.SphereGeometry(0.055, 10, 7)),
        glow(seen.colour, 0.72),
      )
      eyeAura.name = side < 0 ? 'nen-gyo-left' : 'nen-gyo-right'
      eyeAura.position.set(side * 0.05, 1.71, 0.125)
      eyeAura.userData.eyeSide = side
      eyeAuras.push(eyeAura)
      figure.add(eyeAura)
    }
  }
  return eyeAuras
}

function buildEnFields(build: HumanAuraBuild) {
  const { THREE, geometry, glow, root, auraVisible, observerGyo, seen, nen } = build
  const enFields: Mesh[] = []
  if (auraVisible && observerGyo && nen.en) {
    // Keyed on the radius, and shared: the cast now sweeps at one constant
    // radius (`WATCH_EN_RADIUS`), so a deck of guards on watch is three ring
    // geometries in total rather than three per body.
    const radius = Math.round(nen.en.radius * 100) / 100
    for (let index = 0; index < 3; index++) {
      const field = new THREE.Mesh(
        geometry(
          THREE,
          `aura:en:${radius}:${index}`,
          () =>
            new THREE.RingGeometry(
              Math.max(0.05, radius - 0.035 - index * 0.012),
              radius + index * 0.018,
              64,
            ),
        ),
        glow(seen.colour, 0.24 - index * 0.045),
      )
      field.name = `nen-en-${index}`
      field.rotation.x = -Math.PI / 2
      field.position.y = 0.025 + index * 0.004
      enFields.push(field)
      root.add(field)
    }
    const dome = geometry(THREE, 'aura:en-dome', () => unitDome(THREE))
    buildEnDome(THREE, root, { colour: seen.colour, radius, geometry: dome })
  }
  return enFields
}

function buildKoPoints(build: HumanAuraBuild) {
  const { THREE, geometry, glow, figure, auraVisible, seen, nen } = build
  const koPoints: Mesh[] = []
  if (auraVisible && nen.ko) {
    const zone = nen.ko as HumanZone
    const [x, y, z] = zonePositions[zone]
    for (const side of zone === 'hands' || zone === 'feet' ? [-1, 1] : [0]) {
      const point = new THREE.Mesh(
        geometry(THREE, `aura:ko:${nen.ko}`, () => new THREE.SphereGeometry(0.16, 12, 9)),
        glow(seen.colour, 0.78),
      )
      point.name = `nen-ko-${zone}`
      point.position.set(x + side * 0.23, y, z)
      point.userData.auraBase = [x + side * 0.23, y, z]
      koPoints.push(point)
      figure.add(point)
    }
  }
  return koPoints
}

function buildRyuPoints(build: HumanAuraBuild) {
  const { THREE, geometry, glow, figure, auraVisible, observerGyo, seen, nen } = build
  const ryuPoints: Mesh[] = []
  if (auraVisible && observerGyo && !nen.ko) {
    for (const [zone, share] of Object.entries(nen.ryu) as [HumanZone, number][]) {
      if (!share) continue
      const [x, y, z] = zonePositions[zone]
      const point = new THREE.Mesh(
        geometry(THREE, `aura:ryu:${zone}`, () => new THREE.SphereGeometry(0.2, 12, 9)),
        glow(seen.colour, Math.min(0.68, 0.1 + share * 0.58)),
      )
      point.name = `nen-ryu-${zone}`
      point.position.set(x, y, z)
      point.scale.setScalar(0.65 + share * 0.85)
      point.userData.auraBase = [x, y, z]
      point.userData.auraShare = share
      point.userData.auraPhase = ryuPoints.length * 1.9
      ryuPoints.push(point)
      figure.add(point)
    }
  }
  return ryuPoints
}

export function buildHumanAura(build: HumanAuraBuild): HumanAura {
  const { THREE, geometry, glow, figure, auraVisible, seen, nen } = build
  const level = skinLevelOf(nen)
  const visitorTechnique = visitorTechniqueFor(build, level)
  const { skin, visitorShell } = buildAuraSkin(build, level, visitorTechnique)
  const auraGlass = buildAuraGlass(build, visitorTechnique)
  const { onFlames, onCore } = buildOn(build, visitorTechnique)
  const renFlames: Mesh[] = []
  // Ten, Ren and Ken follow the body; Ren's tongues rise off it. `humanAuraSkin`.
  if (auraVisible && level === 'ren' && !visitorTechnique)
    renFlames.push(...buildRenFlames({ THREE, geometry, glow, colour: seen.colour, figure }))

  const eyeAuras = buildGyoEyes(build)
  const enFields = buildEnFields(build)
  const koPoints = buildKoPoints(build)
  const ryuPoints = buildRyuPoints(build)
  return {
    onFlames,
    renFlames,
    eyeAuras,
    koPoints,
    ryuPoints,
    enFields,
    onCore,
    skin,
    auraGlass,
    visitorShell,
  }
}
