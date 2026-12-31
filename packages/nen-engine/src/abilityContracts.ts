import type { AbilityActivation } from '@black-whale/domain'
import type {
  EffectInstance,
  EffectKind,
  EntityRef,
  ProposedWorldEvent,
  StoryCursor,
  WorldEventType,
  WorldState,
} from '@black-whale/canon-engine'
import type { AbilityArenaContract } from './arena.js'
import type { AbilitySitePresentation } from './site.js'

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface AbilityContext {
  abilityId: string
  actorId: string
  targets: string[]
  eventId: string
  actionId?: string
  actor?: EntityRef
  targetRefs?: EntityRef[]
  anchors?: Array<{
    entity?: EntityRef
    locationId?: string
    point?: { x: number; y: number; coordinateSpace: string }
  }>
  cursor?: StoryCursor
  worldState?: WorldState
  parameters?: Record<string, unknown>
}

export type AbilityConditionStatus = 'MET' | 'UNMET' | 'UNKNOWN'

export interface AbilityConditionResult {
  id: string
  label: string
  status: AbilityConditionStatus
  reason?: string
}

export interface ValidationResult {
  allowed: boolean
  reason?: string
  violatedRules?: string[]
  conditions?: AbilityConditionResult[]
}

export interface AbilityResult {
  allowed: boolean
  activationId?: string
  generatedEvents?: Array<{
    type: string
    payload: Record<string, unknown>
  }>
  perspectiveTransition?: {
    fromBodyId: string
    toBodyId: string
  }
  reason?: string
  /** Authoritative world transitions. They are persisted only by a branch/canon application service. */
  events?: ProposedWorldEvent[]
}

/**
 * What an action would do if it were run, read off the effect builders
 * themselves rather than described in prose. The plan and the execution
 * therefore speak the same vocabulary: the world event that would be proposed,
 * and the entities it would land on.
 *
 * Not every ability creates an aura effect — Dowsing Chain grants knowledge,
 * Holy Chain changes a body state, Chrollo's portal moves someone — so the
 * projection is keyed on the event, with `kind` filled in only when one of
 * them is an effect.
 */
export interface ProjectedEffect {
  event: WorldEventType
  /** The effect created, when the event creates one. */
  kind?: EffectKind
  state?: EffectInstance['state']
  abilityId: string
  /** Entity ids the event would apply to, in the order the module names them. */
  targets: string[]
  /** In: real but invisible outside Gyo or omniscience. */
  masked?: boolean
  /** Keeps running once its user is dead (Bungee Gum, ch. 357). */
  postMortem?: boolean
}

export interface AbilityActionPlan {
  abilityId: string
  actionId: string
  status: 'AVAILABLE' | 'LOCKED' | 'UNKNOWN' | 'FORBIDDEN'
  conditions: AbilityConditionResult[]
  targetSchema: {
    allowedTargets: NenAllowedTarget[]
    minimum: number
    maximum?: number
  }
  interaction?: AbilityInteractionManifest
  projectedEffects: ProjectedEffect[]
  cost?: { label: string; amount?: number; unit?: string }
}

export interface AbilityInteraction {
  id: string
  label: string
  targetTypes: string[]
  allowedTargets?: NenAllowedTarget[]
  conditions: string[]
}

export interface PerspectiveModifier {
  type: 'hide' | 'reveal' | 'distort' | 'replace'
  targetField: string
  value?: unknown
}

// ──────────────────────────────────────────────
// Interaction grammar — section 18 contract
// ──────────────────────────────────────────────

/** How the user physically interacts with the ability */
export type NenInteractionMode =
  'CLICK' | 'DRAG' | 'HOLD' | 'DRAW' | 'SEQUENCE' | 'TARGET_SELECTION' | 'CUSTOM'

/** What kinds of entities the ability can target */
export type NenAllowedTarget = 'CHARACTER' | 'BODY' | 'OBJECT' | 'LOCATION' | 'AURA' | 'EVENT'

/** Visual overlays rendered on the map during the interaction */
export type NenOverlayType = 'RANGE' | 'TRAJECTORY' | 'AURA' | 'TENSION' | 'FUTURE' | 'CONTROL_LINK'

/** Declares how the ability may change the tracked entity (section 11) */
export interface NenPerspectiveTransition {
  canChangeBody: boolean
  canChangeConsciousness: boolean
  canFollowAura: boolean
}

/**
 * Full interaction contract for a Nen ability.
 * Consumed by the frontend to render the correct input mode,
 * overlays and perspective options without reading a description.
 * (section 18)
 */
export interface AbilityInteractionManifest {
  abilityId: string

  /** Entry actions the user must trigger and required world-state predicates */
  entryPoints: {
    actions: string[]
    requiredState: string[]
  }

  /** Primary input gesture for this ability */
  inputMode: NenInteractionMode

  /** Entities that can be targeted */
  allowedTargets: NenAllowedTarget[]

  /** Map/canvas overlays to display during the interaction */
  overlays: NenOverlayType[]

  /** Perspective tracking options unlocked by this ability */
  perspectiveTransition?: NenPerspectiveTransition

  /**
   * Frontend component key for abilities that need a fully custom interface
   * (e.g. "BungeeGumInteraction", "BookOfRulesInteraction").
   */
  customComponent?: string
}

// ──────────────────────────────────────────────
// Universal interaction cycle (section 3)
// ──────────────────────────────────────────────

export type NenCycleStepId =
  | 'OBSERVE'
  | 'PREPARE_AURA'
  | 'SELECT_TARGET'
  | 'FILL_CONDITIONS'
  | 'ACTIVATE'
  | 'MAINTAIN'
  | 'PAY_COST'
  | 'SUFFER_CONSEQUENCES'

export type NenCycleStepStatus = 'pending' | 'current' | 'completed' | 'skipped' | 'blocked'

export interface NenCycleStep {
  id: NenCycleStepId
  label: string
  status: NenCycleStepStatus
  /** Human-readable note shown under the step (optional, context-dependent) */
  note?: string
}

// ──────────────────────────────────────────────
// Action wheel (section 4)
// ──────────────────────────────────────────────

/** Governs whether an action is shown and how */
export type ActionVisibility = 'available' | 'locked' | 'hidden' | 'unknown' | 'warning'

export type CanonSourceRef =
  | { kind: 'chapter'; chapter: number; label: string }
  | { kind: 'databook'; label: string }
  | { kind: 'interview'; label: string }
  | { kind: 'other'; label: string }

export interface NenActionWheelEntry {
  id: string
  label: string
  visibility: ActionVisibility
  /** Shown when visibility === 'locked' | 'warning' | 'unknown' */
  hint?: string
  /** The ability this action belongs to — null means a base Nen action */
  abilityId: string | null
  /** Structured provenance for shown and asserted module uses. */
  source?: CanonSourceRef
}

// ──────────────────────────────────────────────
// "Why?" panel (section 14)
// ──────────────────────────────────────────────

export type ConditionStatus = 'met' | 'unmet' | 'unknown'

export interface WhyCondition {
  label: string
  status: ConditionStatus
}

export interface ActionAvailability {
  actionId: string
  available: boolean
  /** Conditions listed in the panel — respects perspective (may be unknown) */
  conditions: WhyCondition[]
  /**
   * Canonical (omniscient) reason when it differs from what the character knows.
   * Only populated in omniscient perspective.
   */
  canonicalReason?: string
}

// ──────────────────────────────────────────────
// Status header (section 2)
// ──────────────────────────────────────────────

export interface NenStatusHeader {
  chapterId: string
  narrativeTime?: string
  /** The character whose consciousness is being followed */
  followedConsciousnessId: string
  /** The physical body currently occupied by that consciousness */
  occupiedBodyId: string
  /** The perspective mode currently active */
  perspectiveMode: 'character' | 'omniscient' | 'body' | 'aura' | 'apparent'
  /** How other characters currently perceive the followed entity */
  perceivedAs: string
  /** Current Nen aura level 0–100 */
  auraLevel: number
}

// ──────────────────────────────────────────────
// Ability module contract
// ──────────────────────────────────────────────

export interface AbilityManifest {
  id: string
  name: string
  ownerId: string
  category: string
  version: string
  /**
   * How the ability shows itself on the site. Optional on the type so a module
   * written for the simulation alone stays valid; the compiler that generates
   * `hatsuProfiles.gen.ts` requires it of every ability the site casts, and
   * fails by name when one is missing.
   */
  site?: AbilitySitePresentation
  /**
   * What the ability costs and risks in a duel. Optional for the same reason
   * as `site`: most of the eighty-two are never cast in the arena. The ones
   * that are declare it here rather than in a table the arena keeps beside
   * them, which is what let a cost drift from the rule that charges it.
   */
  arena?: AbilityArenaContract
}

export interface AbilityUIComponent {
  /** Component identifier to dynamically import on the frontend */
  componentKey: string
  props?: Record<string, unknown>
}

/** One module-authored wheel entry and the neutral canon preview behind it. */
export interface AbilityActionPresentation {
  entry: NenActionWheelEntry
  plan: AbilityActionPlan
  availability: ActionAvailability
  /** Exhaustive client copy, generated with the canon projection. */
  text: Record<'en' | 'fr', AbilityActionPresentationText>
}

export interface AbilityActionPresentationText {
  label: string
  hint?: string
  source?: string
  conditions: string[]
  cost?: string
}

/**
 * Client-safe projection of a module. Renderers consume this instead of
 * maintaining their own action labels, refusals, costs or component tables.
 */
export interface AbilityPresentationProjection {
  abilityId: string
  identity: {
    name: string
    ownerId: string
    category: string
    version: string
  }
  interactionManifest: AbilityInteractionManifest | null
  componentKey: string
  viewLabel: Record<'en' | 'fr', string>
  actions: AbilityActionPresentation[]
}

export interface NenAbilityModule {
  manifest: AbilityManifest
  plan(context: AbilityContext): AbilityActionPlan
  validateActivation(context: AbilityContext): ValidationResult
  execute(context: AbilityContext): AbilityResult
  getAvailableInteractions(context: AbilityContext): AbilityInteraction[]
  getPerspectiveEffects(context: AbilityContext): PerspectiveModifier[]
  getUIComponent(): AbilityUIComponent
  /**
   * Return the full interaction contract for this ability (section 18).
   * Returns null if the ability has no dedicated interaction manifest.
   */
  getInteractionManifest(): AbilityInteractionManifest | null
  /**
   * Return the action wheel entries for this ability in the given context (section 4).
   * Visibility is filtered according to the actor's knowledge and state.
   */
  getActionWheel(context: AbilityContext): NenActionWheelEntry[]
  /**
   * Explain why a specific action is unavailable (section 14).
   * The returned conditions respect the current perspective:
   * unknown conditions may be hidden or labelled as unknown.
   */
  explainAction(actionId: string, context: AbilityContext): ActionAvailability
}

// ──────────────────────────────────────────────
// Engine interface
// ──────────────────────────────────────────────

export interface INenEngine {
  /** Build the authoritative interaction plan used by both UI and execution. */
  plan(context: AbilityContext): Promise<AbilityActionPlan>

  /** Validate whether an ability can be executed without actually running it */
  validate(context: AbilityContext): Promise<ValidationResult>

  /** Execute an ability and generate domain events */
  execute(context: AbilityContext): Promise<AbilityResult>

  /**
   * List the abilities still running in a world state. Activations are not
   * stored: they are derived from the effects the state carries, so a branch
   * and canon answer with the same rule.
   */
  getActiveAbilities(state: WorldState): Promise<AbilityActivation[]>

  /** Register a plugin module for a specific ability */
  registerModule(module: NenAbilityModule): void

  /**
   * Build the action wheel for a given actor in the current world state (section 4).
   * Merges base Nen actions with actions from all registered ability modules.
   */
  buildActionWheel(context: AbilityContext): Promise<NenActionWheelEntry[]>

  /**
   * Explain why a specific action is unavailable in the given context (section 14).
   */
  explainAction(actionId: string, context: AbilityContext): Promise<ActionAvailability>
}
