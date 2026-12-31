import { poseContact } from './humanContact'
import { twinWardrobe } from './mangaTwinWardrobe'
import type { Group, MeshBasicMaterial, Object3D } from 'three'
import type { Apparition } from './apparition'
import {
  humanAnimation,
  poseHuman,
  type HumanJointSlots,
  type HumanPose,
  type HumanAnimationLayer,
} from './humanAnimation'
import { legacyHumanPose as legacyPose } from './humanRestPoses'
import { addPrisonBook } from './humanPrisonProps'
import { addMorenaDetails, addSilentMajorityCostume } from './humanCostume'
import { SILENT_MAJORITY_PALETTE } from './silentMajorityPalette'
import { addMorenaSkirt } from './mangaMorenaClothes'
import {
  hasLikeness,
  humanProfile,
  isMorena,
  profileFrameShape,
  type HumanProfile,
} from './humanProfiles'
import { finishHumanModel } from './humanModelFinish'
import { buildHumanHead } from './humanHead'
import { buildHumanLimbs } from './humanLimbs'
import { applyHumanPosture, CANON, stance } from './humanProportions'
import { buildHumanTrunk } from './humanTrunk'
import { addHumanClothes } from './humanClothes'
import { contactShadow } from './contactShadow'
import { addHumanSignatures } from './humanSignature'
import { buildHumanAura, nenState, type Glass } from './humanAura'
import { animateHumanAura } from './humanAuraAnimation'
import { auraLayersFor, type AuraSight } from './auraSight'
import { firstPersonArms } from './humanFirstPerson'
import { humanSecondaryMotionChannels } from './humanSecondaryMotion'
import { humanFaceMotion } from './humanFaceMotion'
import { humanExpressionChannel } from './expressions/humanExpressionChannel'
import { registerExpressionOwner } from './expressions/expressionPlayer'
import { buildHumanFarLod } from './humanFarLod'
import { ensureHumanExtremityAnchors } from './humanExtremityAnchors'
import { addHumanHandRigs } from './humanHandRig'
import { addHumanFootRigs } from './humanFootRig'
import {
  addWobleSwaddle,
  finishSwaddledWoble,
  WOBLE_HELD_SCALE,
  wobleSwaddleProfile,
} from './wobleSwaddle'
import { poseSilentMajority } from './silentMajorityPose'
import { animateHumanNeedle } from './humanNeedle'
import { geometry, outlined } from './humanMesh'

type Three = typeof import('three')
export type HumanLook = Apparition & { kind: 'avatar' | 'combatant' }
export interface HumanFigureBuild {
  THREE: Three
  glow: (colour: number, opacity: number) => MeshBasicMaterial
  /** The refractive shell an aura wears. Absent on the `low` palier. */
  glass?: Glass
  seen: HumanLook
  /** Explicit body variant supplied by a game; the visit keeps its catalogue profile. */
  profile?: HumanProfile
  /** What the visitor can see of aura. Absent is plain sight. See `auraSight.ts`. */
  observerSight?: AuraSight
  /** Fighting uses the visitor's Ren/On envelope; ship figures keep their skin. */
  auraStyle?: 'human' | 'visitor'
}
export interface HumanFigure {
  root: Group
  turns: Object3D
  lod: { near: Group; far: Group }
  joints: HumanJointSlots
  animate: ReturnType<typeof humanAnimation>
}

export const HUMAN_INSTANCE_THRESHOLD = 20
export const HUMAN_LOD_DISTANCE = 24

/**
 * Geometry-affecting state only; combat motion must not rebuild a full rig.
 *
 * The likeness rides along explicitly rather than implicitly — ADR-005 §4-P1.
 * `identity` was already in both branches, so a declared face was already
 * keyed correctly by accident; naming it makes the dependency legible, and
 * makes the fact that a likeness changes the *rig* — a gabarit, a hairstyle
 * built from cones, signature pieces hung on the skeleton — rather than only a
 * colour, something a later edit cannot quietly forget.
 */
export function humanStateKey(seen: Apparition): string {
  if (!seen.human) return String(seen.stage)
  const likeness = hasLikeness(seen.human.identity)
  if (seen.kind !== 'combatant') return JSON.stringify({ ...seen.human, likeness })
  return JSON.stringify({
    role: seen.human.role,
    identity: seen.human.identity,
    aura: seen.human.aura,
    expression: seen.human.expression,
    firstPerson: seen.human.firstPerson,
    likeness,
  })
}

const SKIN = 0xd8b49a
const INK = 0x171318
const SHIRT = 0xe7e1d4
const BOOTS = 0x17191d

function resolveFigureProfile({ seen, profile: suppliedProfile }: HumanFigureBuild) {
  const pose = legacyPose(seen)
  const declared = suppliedProfile ?? humanProfile(seen)
  const swaddled = wobleSwaddleProfile(declared, pose, seen)
  const baseProfile = twinWardrobe(swaddled ?? declared, seen.human)
  const profile = seen.human?.expression
    ? { ...baseProfile, expression: seen.human.expression }
    : baseProfile
  return { pose, profile, swaddled }
}

type FigureProfile = ReturnType<typeof resolveFigureProfile>

function createFigureGroups(
  { THREE, glow, seen }: HumanFigureBuild,
  { profile, swaddled }: FigureProfile,
) {
  const root = new THREE.Group()
  const figure = new THREE.Group()
  // A child is not a small man and a baby is not a small child — ADR-005 §4-P2.
  const frame = profileFrameShape(profile)
  const { lift, stature } = stance(frame)
  const size = seen.kind === 'avatar' ? seen.size / 0.42 : seen.size
  const unit = size * profile.height * stature * (swaddled ? WOBLE_HELD_SCALE : 1)
  figure.scale.setScalar(unit)
  const far = buildHumanFarLod({
    THREE,
    geometry,
    profile,
    frame,
    unit,
    materials: {
      cloth: glow(profile.jacket, 1),
      skin: glow(profile.skin || SKIN, 1),
      hair: glow(profile.hair, 1),
    },
  })
  root.add(figure)
  root.add(far)
  far.visible = false
  return { root, figure, far, frame, lift, unit }
}

type FigureGroups = ReturnType<typeof createFigureGroups>

function buildUpperBody(
  { THREE, glow, seen }: HumanFigureBuild,
  { profile, pose }: FigureProfile,
  { figure, frame }: FigureGroups,
) {
  const ink = glow(INK, 1)
  // Clothing is solid. At 0.98 it entered three.js's transparent sort, where a
  // later Zetsu trace could win the draw order and erase sleeves at some angles.
  const cloth = glow(profile.jacket, 1)
  const skin = glow(profile.skin || SKIN, 1)
  const dark = glow(BOOTS, 1)
  const hairInk = glow(profile.hair, 1)
  const accent = glow(profile.accent, 1)
  const { pelvis, torso, width, shoulder } = buildHumanTrunk({
    THREE,
    geometry,
    outlined,
    figure,
    profile,
    frame,
    materials: {
      cloth,
      ink,
      skin,
      shirt: glow(profile.shirt || SHIRT, 1),
      trousers: glow(profile.trousers, 1),
    },
  })

  const marionette = seen.human?.role === 'silent-majority'
  const head = attachHead(
    { THREE, glow, seen, profile },
    { figure, frame, marionette },
    { ink, skin, hairInk },
  )
  addHumanClothes({
    THREE,
    geometry,
    figure,
    profile,
    frame,
    width,
    shoulder,
    materials: { cloth, shirt: glow(profile.shirt, 1), dark, accent, ink, skin },
  })
  if (profile.clothing === 'gown' && !profile.likeness) {
    // Her marks belong to her. Anyone else the archive has actually drawn gets
    // the garment and not the person; anyone it has not drawn keeps exactly
    // what they had, which is ADR-005 §5's promise about diffs.
    const dressed = {
      THREE,
      geometry,
      outlined,
      figure,
      cloth,
      ink,
      accent,
      dark,
      skin,
      hair: hairInk,
    }
    addMorenaDetails({ ...dressed, head, seated: pose === 'seated' })
  }
  if (isMorena(profile))
    addMorenaSkirt({ THREE, geometry, outlined, figure, cloth, ink, seated: pose === 'seated' })
  return { marionette, head, ink, skin, dark, accent, cloth, pelvis, torso, shoulder }
}

function attachHead(
  { THREE, glow, seen, profile }: HumanFigureBuild & { profile: HumanProfile },
  { figure, frame, marionette }: Pick<FigureGroups, 'figure' | 'frame'> & { marionette: boolean },
  materials: Parameters<typeof buildHumanHead>[0]['materials'],
) {
  const head = buildHumanHead({
    THREE,
    geometry,
    outlined,
    glow,
    profile,
    seen,
    materials,
  })
  head.scale.setScalar(frame.head * CANON.headScale)
  if (profile.likeness === 'kurapika') head.scale.x *= 1.12
  if (profile.likeness === 'melody') head.scale.multiplyScalar(1.2)
  head.position.y *= frame.neck
  if (marionette) {
    head.scale.multiplyScalar(0.8)
    head.position.y -= 0.032
  }
  head.visible = !seen.human?.firstPerson
  figure.add(head)
  return head
}

function assembleSkeleton(build: HumanFigureBuild, state: FigureProfile, groups: FigureGroups) {
  const { THREE, glow, seen } = build
  const { profile, pose } = state
  const { figure, frame, lift, unit } = groups
  const { marionette, head, ink, skin, dark, accent, cloth, pelvis, torso, shoulder } =
    buildUpperBody(build, state, groups)
  const { arms, legs, elbows, knees } = buildHumanLimbs({
    THREE,
    geometry,
    outlined,
    glow,
    figure,
    seen,
    profile,
    frame,
    shoulder,
    materials: { ink, skin, dark },
  })
  const joints: HumanJointSlots = {
    elbows,
    hands: elbows.map(
      (elbow, index) => elbow.getObjectByName(index === 0 ? 'hand-left' : 'hand-right') ?? elbow,
    ),
    knees,
    feet: knees
      .map(
        (knee, index) =>
          knee.getObjectByName(index === 0 ? 'foot-left' : 'foot-right') ?? knee.children[1],
      )
      .filter(Boolean),
  }
  if (profile.clothing === 'ritual') {
    const sash = glow(SILENT_MAJORITY_PALETTE.sash, 1)
    const brass = glow(SILENT_MAJORITY_PALETTE.brass, 1)
    addSilentMajorityCostume({
      THREE,
      geometry,
      outlined,
      figure,
      arms,
      knees,
      ink,
      accent,
      dark,
      cloth,
      sash,
      brass,
    })
  }

  // Standing bodies are raised by what their legs gained; a pose that puts the
  // body somewhere else — a chair, a cushion, the floor — says so itself.
  figure.position.y = lift * unit
  poseHuman({
    pose,
    figure,
    head,
    arms,
    legs,
    elbows,
    knees,
    keepShoulderAnchors:
      isMorena(profile) ||
      profile.likeness === 'borksen' ||
      ['prince-fugetsu', 'melody', 'kaiser'].includes(seen.human?.identity ?? ''),
  })
  applyHumanPosture({ figure, head, posture: profile.proportions?.posture })
  if (marionette && pose === 'idle') poseSilentMajority({ head, arms, legs }, 0)

  return {
    pose,
    figure,
    head,
    arms,
    legs,
    knees,
    torso,
    pelvis,
    joints,
    ink,
    skin,
    accent,
    cloth,
    dark,
    marionette,
  }
}

type Skeleton = ReturnType<typeof assembleSkeleton>

function addFigureEffects(
  { THREE, glow, seen, glass, observerSight = 'sight', auraStyle = 'human' }: HumanFigureBuild,
  { root, unit }: FigureGroups,
  { rig, profile }: { rig: Skeleton; profile: HumanProfile },
) {
  const { figure, head, arms, joints, ink, skin, accent, cloth, dark } = rig
  // Annexe B, last, because §2.2 says so: the gabarit, the hair and the palette
  // have already named this person at walking distance, and a diadem or a pair
  // of round glasses is what closes it up close. Empty for everyone undeclared.
  addHumanSignatures({
    THREE,
    geometry,
    parts: {
      figure,
      head,
      arms,
      rightHand: joints.hands[1],
    },
    materials: { ink, skin, accent, cloth, dark },
    worn: {
      signatures: profile.signatures,
      attire: profile.clothing,
      manga: Boolean(profile.likeness) && !isMorena(profile),
    },
  })

  addPrisonBook({ THREE, seen, figure, paper: cloth, cover: cloth })

  // Scaled by the body rather than fixed: a child took the same coin-sized
  // patch as a guardsman before. See `$lib/tour/contactShadow`.
  root.add(contactShadow(THREE, { radius: 0.46 * unit, squash: 0.45 }))

  if (seen.human?.alert) {
    const alert = new THREE.Mesh(
      geometry(THREE, 'alert-ring', () => new THREE.RingGeometry(0.43, 0.48, 20)),
      glow(0xb92d3a, 0.55),
    )
    alert.rotation.x = -Math.PI / 2
    alert.position.y = 0.012
    root.add(alert)
  }

  const nen = nenState(seen)
  const layers = auraLayersFor(nen, observerSight)
  return buildHumanAura({
    THREE,
    auraStyle,
    geometry,
    glow,
    ...(glass ? { glass } : {}),
    seen,
    nen,
    auraVisible: layers.light,
    auraFelt: layers.felt,
    observerGyo: layers.gyo,
    figure,
    root,
  })
}

function usesPuppetIdle(marionette: boolean, pose: HumanPose, layer?: HumanAnimationLayer) {
  return marionette && pose === 'idle' && !layer?.motion
}

function animateFigure(
  { THREE, seen, glow }: HumanFigureBuild,
  { root, far }: FigureGroups,
  {
    state,
    rig,
    aura,
  }: { state: FigureProfile; rig: Skeleton; aura: ReturnType<typeof buildHumanAura> },
) {
  const { profile, swaddled } = state
  const { marionette, pose, figure, head, torso, pelvis, arms, legs, knees, joints } = rig
  far.position.copy(figure.position)
  far.rotation.copy(figure.rotation)
  const poseSwaddle = swaddled
    ? addWobleSwaddle({ THREE, geometry, figure, far, head, limbs: [...arms, ...legs] })
    : undefined
  const animationRig = {
    pose,
    figure,
    torso,
    pelvis,
    head,
    arms,
    legs,
    knees,
    joints,
  }
  registerExpressionOwner(root, figure)
  const animateHuman = humanAnimation(animationRig, {
    channels: [
      ...(seen.kind === 'combatant' ? [] : [humanFaceMotion(head, profile)]),
      ...humanSecondaryMotionChannels(animationRig, profile),
      ...(seen.kind === 'combatant'
        ? []
        : [humanExpressionChannel({ THREE, rig: animationRig, profile })]),
    ],
  })
  const animateAura = animateHumanAura(aura)
  const animateNeedle = seen.human?.needled
    ? animateHumanNeedle({ THREE, glow, rig: animationRig })
    : undefined
  const firstPerson = seen.human?.firstPerson === true
  const animate: ReturnType<typeof humanAnimation> = (seconds, nextPose, layer) => {
    animateHuman(seconds, nextPose, layer)
    const currentPose = nextPose ?? pose
    if (usesPuppetIdle(marionette, currentPose, layer))
      poseSilentMajority({ head, arms, legs }, seconds)
    poseSwaddle?.(currentPose === 'held')
    if (firstPerson) firstPersonArms({ root, arms }, currentPose)
    if (layer?.contact) poseContact(animationRig, layer.contact, firstPerson)
    animateNeedle?.(seconds)
    animateAura(seconds)
  }
  return animate
}

export function buildHumanFigure(build: HumanFigureBuild): HumanFigure {
  const { THREE, glow } = build
  const state = resolveFigureProfile(build)
  const { pose, profile, swaddled } = state
  const groups = createFigureGroups(build, state)
  const { root, figure, far } = groups
  const rig = assembleSkeleton(build, state, groups)
  const { joints } = rig
  const aura = addFigureEffects(build, groups, { rig, profile })
  const animate = animateFigure(build, groups, { state, rig, aura })
  finishHumanModel({ THREE, glow, model: { root }, profile })
  ensureHumanExtremityAnchors(root)
  addHumanHandRigs({ THREE, root, profile })
  addHumanFootRigs({ THREE, root, profile })
  if (pose === 'zetsu') {
    for (const name of ['face-eye-left', 'face-eye-right']) {
      const eye = root.getObjectByName(name)
      if (eye) eye.scale.y = 0.06
    }
  }
  const model = { root, turns: figure, lod: { near: figure, far }, joints, animate }
  if (swaddled) finishSwaddledWoble(model, profile)
  return model
}
