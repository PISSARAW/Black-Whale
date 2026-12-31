import { EMPTY_WORLD } from '$lib/tour/hatsu'
import { NO_HOUR } from '$lib/tour/hour'
import type { Props } from '../tourSceneProps'

export type SceneBindings = Required<
  Pick<
    Props,
    | 'unavailable'
    | 'studio'
    | 'takeScreenshot'
    | 'tierId'
    | 'currentSpace'
    | 'availableLink'
    | 'retractableGangwayOpen'
    | 'gangwayPresentation'
    | 'jumpTo'
    | 'jumpAt'
    | 'engaged'
    | 'touch'
    | 'position'
    | 'heading'
    | 'lookPitch'
    | 'aimedAt'
    | 'aimedSolidAt'
    | 'aimedDetailAt'
    | 'aimedExtra'
    | 'fireGrimmel'
  >
>
type Settings = Omit<
  Props,
  | keyof SceneBindings
  | 'jumpHeading'
  | 'jumpPitch'
  | 'jumpEyeHeight'
  | 'jumpCameraDistance'
  | 'jumpVisibleSpaceIds'
>

/** The rest-props object is live. Keep default arrays stable for the lifetime of the scene. */
export function sceneOptions(options: () => Settings) {
  const closedVents: Required<Props>['closedVents'] = []
  const gangwayLabels: Required<Props>['gangwayLabels'] = {
    extend: 'Extend gangway',
    retract: 'Retract gangway',
  }
  const cameraImpulse: Required<Props>['cameraImpulse'] = [0, 0]
  const concert: Required<Props>['concert'] = { mode: null, playing: false }
  const nenAvailability: Required<Props>['nenAvailability'] = {}
  const extras: Required<Props>['extras'] = []
  const collisionWalls: Required<Props>['collisionWalls'] = []
  const roomOccupancy: Required<Props>['roomOccupancy'] = {}
  const nenCauses: Required<Props>['nenCauses'] = []

  return {
    get ship() {
      return options().ship
    },
    get loadingLabel() {
      return options().loadingLabel
    },
    get unsupportedLabel() {
      return options().unsupportedLabel
    },
    get fallbackActions() {
      return options().fallbackActions
    },
    get closedVents() {
      return options().closedVents ?? closedVents
    },
    get inspectLight() {
      return options().inspectLight ?? false
    },
    get deckTransitions() {
      return options().deckTransitions ?? true
    },
    get gangwayLockdown() {
      return options().gangwayLockdown ?? false
    },
    get guidedRoute() {
      return options().guidedRoute ?? false
    },
    get touchLabels() {
      return options().touchLabels
    },
    get soundLabels() {
      return options().soundLabels
    },
    get gangwayLabels() {
      return options().gangwayLabels ?? gangwayLabels
    },
    get touchUseLabel() {
      return options().touchUseLabel ?? null
    },
    get eyeHeightOffset() {
      return options().eyeHeightOffset ?? 0
    },
    get cameraImpulse() {
      return options().cameraImpulse ?? cameraImpulse
    },
    get drive() {
      return options().drive
    },
    get thirdPerson() {
      return options().thirdPerson ?? null
    },
    get world() {
      return options().world ?? EMPTY_WORLD
    },
    get auraColour() {
      return options().auraColour ?? null
    },
    get nen() {
      return options().nen
    },
    get onNenChange() {
      return options().onNenChange
    },
    get onPhysicalNenAction() {
      return options().onPhysicalNenAction
    },
    get showNenControls() {
      return options().showNenControls ?? true
    },
    get keyboardNen() {
      return options().keyboardNen ?? true
    },
    get modeKeyboard() {
      return options().modeKeyboard ?? false
    },
    get onWalkPose() {
      return options().onWalkPose
    },
    get laplace() {
      return options().laplace
    },
    get laplaceAmbush() {
      return options().laplaceAmbush ?? false
    },
    get inputDisabled() {
      return options().inputDisabled ?? false
    },
    get movementDisabled() {
      return options().movementDisabled ?? false
    },
    get concert() {
      return options().concert ?? concert
    },
    get auraReserve() {
      return options().auraReserve
    },
    get receiveEchoes() {
      return options().receiveEchoes
    },
    get nenAvailability() {
      return options().nenAvailability ?? nenAvailability
    },
    get flash() {
      return options().flash ?? null
    },
    get aiming() {
      return options().aiming ?? false
    },
    get selfCastable() {
      return options().selfCastable ?? false
    },
    get hands() {
      return options().hands ?? null
    },
    get tunes() {
      return options().tunes ?? null
    },
    get twoHanded() {
      return options().twoHanded ?? false
    },
    get orders() {
      return options().orders ?? null
    },
    get onOrder() {
      return options().onOrder
    },
    get reveal() {
      return options().reveal ?? false
    },
    get roomDetailMode() {
      return options().roomDetailMode ?? 'default'
    },
    get seated() {
      return options().seated ?? null
    },
    get freeCrowd() {
      return options().freeCrowd ?? false
    },
    get extras() {
      return options().extras ?? extras
    },
    get landingActors() {
      return options().landingActors
    },
    get collisionWalls() {
      return options().collisionWalls ?? collisionWalls
    },
    get roomOccupancy() {
      return options().roomOccupancy ?? roomOccupancy
    },
    get paceMultiplier() {
      return options().paceMultiplier ?? 1
    },
    get nenCauses() {
      return options().nenCauses ?? nenCauses
    },
    get staggered() {
      return options().staggered ?? false
    },
    get french() {
      return options().french ?? false
    },
    get feed() {
      return options().feed ?? null
    },
    get record() {
      return options().record ?? null
    },
    get tint() {
      return options().tint ?? null
    },
    get castOnClick() {
      return options().castOnClick ?? true
    },
    get onPick() {
      return options().onPick
    },
    get hanzoContactExercise() {
      return options().hanzoContactExercise ?? false
    },
    get onHanzoContact() {
      return options().onHanzoContact
    },
    get bookPageName() {
      return options().bookPageName ?? String
    },
    get onBookShortcut() {
      return options().onBookShortcut
    },
    get convertHandsExercise() {
      return options().convertHandsExercise ?? false
    },
    get convertHandsCast() {
      return options().convertHandsCast ?? null
    },
    get onConvertHandsContact() {
      return options().onConvertHandsContact
    },
    get galleryFakeCast() {
      return options().galleryFakeCast
    },
    get onGalleryFakeContact() {
      return options().onGalleryFakeContact
    },
    get onGalleryFakeEnd() {
      return options().onGalleryFakeEnd
    },
    get skillHunterProp() {
      return options().skillHunterProp
    },
    get ghostwriterCue() {
      return options().ghostwriterCue
    },
    get chainTarget() {
      return options().chainTarget
    },
    get onChainContact() {
      return options().onChainContact
    },
    get chainPrisoner() {
      return options().chainPrisoner
    },
    get grimmelActive() {
      return options().grimmelActive ?? false
    },
    get grimmelCanCast() {
      return options().grimmelCanCast ?? false
    },
    get grimmelPossession() {
      return options().grimmelPossession ?? null
    },
    get grimmelBodyName() {
      return options().grimmelBodyName
    },
    get onGrimmelImpact() {
      return options().onGrimmelImpact
    },
    get onCast() {
      return options().onCast
    },
    get onHatsu() {
      return options().onHatsu
    },
    get hatsuAllowedInZetsu() {
      return options().hatsuAllowedInZetsu ?? false
    },
    get hatsuRequiresZetsu() {
      return options().hatsuRequiresZetsu ?? false
    },
    get onArrive() {
      return options().onArrive
    },
    get onWorm() {
      return options().onWorm
    },
    get onFish() {
      return options().onFish
    },
    get onOwl() {
      return options().onOwl
    },
    get onOwlSecond() {
      return options().onOwlSecond
    },
    get onPolarity() {
      return options().onPolarity
    },
    get onScout() {
      return options().onScout
    },
    get onBeast() {
      return options().onBeast
    },
    get onCoin() {
      return options().onCoin
    },
    get swings() {
      return options().swings ?? false
    },
    get propels() {
      return options().propels ?? false
    },
    get gumOn() {
      return options().gumOn ?? null
    },
    get hour() {
      return options().hour ?? NO_HOUR
    },
    get gyoMode() {
      return options().gyoMode ?? false
    },
    get awakened() {
      return options().awakened ?? true
    },
  }
}
