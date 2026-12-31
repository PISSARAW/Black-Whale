<script lang="ts">
  import type { ComponentProps } from 'svelte'
  import type { Arena } from '$lib/hunt/arena'
  import type { InfiltrationState } from '$lib/infiltration/state'
  import { locale, t } from '$lib/i18n'
  import { crossingsOn, theShip } from '$lib/tour/blueprint'
  import { centroid, EMPTY_WORLD } from '$lib/tour/hatsu'
  import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
  import TourScene from '$lib/components/tour/TourScene.svelte'
  import TourMinimapPanel from '$lib/components/tour/TourMinimapPanel.svelte'
  import TourModeFullscreen from '$lib/components/tour/TourModeFullscreen.svelte'
  import { infiltrationFigures, infiltrationMapMarkers } from './scene'

  type SceneProps = Pick<
    ComponentProps<typeof TourScene>,
    | 'tierId'
    | 'position'
    | 'heading'
    | 'currentSpace'
    | 'jumpTo'
    | 'jumpAt'
    | 'jumpHeading'
    | 'nen'
    | 'inputDisabled'
    | 'onNenChange'
    | 'onPhysicalNenAction'
    | 'onHatsu'
    | 'onWalkPose'
  >
  let {
    game,
    arena,
    destination,
    objectiveLabel,
    markerAt,
    tierId = $bindable(),
    position = $bindable(),
    heading = $bindable(),
    currentSpace = $bindable(),
    jumpTo = $bindable(),
    jumpAt = $bindable(),
    jumpHeading = $bindable(),
    ...scene
  }: SceneProps & {
    game: InfiltrationState
    arena: Arena
    destination: Space
    objectiveLabel: string
    markerAt?: Vec2
  } = $props()

  const ship = theShip()
  const plan = $derived(ship.plans.get(arena.tierId)!)
  const figures = $derived(infiltrationFigures(game, arena, plan))
  const crossings = $derived(crossingsOn(ship, arena.tierId))

  function roomName(space: { name: string; nameFr: string } | undefined) {
    return space ? ($locale === 'fr' ? space.nameFr : space.name) : '—'
  }
</script>

<TourModeFullscreen shiftShortcut />
<TourMinimapPanel
  compact
  {plan}
  position={position ?? game.player.position}
  heading={heading ?? 0}
  currentSpaceId={currentSpace?.id ?? null}
  {crossings}
  nameOf={roomName}
  extraMarkers={infiltrationMapMarkers(game, {
    arena,
    destinationId: destination.id,
    fr: $locale === 'fr',
  })}
  marker={{ at: markerAt ?? centroid(destination), label: objectiveLabel }}
/>
<TourScene
  {...scene}
  {ship}
  bind:tierId
  bind:position
  bind:heading
  bind:currentSpace
  bind:jumpTo
  bind:jumpAt
  bind:jumpHeading
  world={EMPTY_WORLD}
  deckTransitions={false}
  showNenControls
  modeKeyboard
  extras={figures}
  touchLabels={{ move: $t.tour.touch.move, cast: $t.tour.touch.cast }}
  soundLabels={{ silence: $t.tour.sound.silence, restore: $t.tour.sound.restore }}
  loadingLabel={$t.tour.loading}
  unsupportedLabel={$t.tour.unsupported}
/>
