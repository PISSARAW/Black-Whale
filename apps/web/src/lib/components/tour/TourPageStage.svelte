<script lang="ts">
  import WalkDirections from '../ship/WalkDirections.svelte'
  import { arabicWalk, portugueseWalk, spanishWalk } from '$lib/i18n'
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { tourFallback } from '$lib/tour/pageFallback'
  import type { ComponentProps, Snippet } from 'svelte'
  import type { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  import type { GangwayPresentation } from '$lib/tour/gangwayLockdownView'
  import { routeCheckpoint, type TserriednichRouteStep } from '$lib/tour/tserriednichRoute'
  import TourPhotoStudio from './TourPhotoStudio.svelte'
  import type { PhotoStudio } from '$lib/tour/photoStudio'
  import { hasCabinVent } from '$lib/tour/cabinVent'
  import TourEvidence from './TourEvidence.svelte'
  let evidence = $state(false)
  const limit = $derived(
    ($page.data as { cast?: { spoilerLimit?: number | null } }).cast?.spoilerLimit ?? null,
  )
  let closedVents = $state<string[]>([])
  let inspectLight = $state(false)
  let studio = $state.raw<PhotoStudio | null>(null)
  import TourSplitMap from './TourSplitMap.svelte'
  import TourCinema from './TourCinema.svelte'
  import TourMuseum from './TourMuseum.svelte'
  import TourWayfinding from './TourWayfinding.svelte'
  import TourSoundControls from './TourSoundControls.svelte'
  import { visitWalk } from '$lib/tour/visitWalk.svelte'
  import { comfort } from '$lib/tour/comfort'
  import { walkWords } from '$lib/tour/walkWords'
  const walk = visitWalk()
  import TourScene from './TourScene.svelte'
  import TourSceneOverlay from './TourSceneOverlay.svelte'
  import TourExamineCard from './TourExamineCard.svelte'
  import TourAddressCard from './TourAddressCard.svelte'
  import TourDialogueCard from './TourDialogueCard.svelte'
  import TourFrameBudget from './TourFrameBudget.svelte'
  import TourNenField from './TourNenField.svelte'
  import type { TourCastView } from '$lib/tour/pageCastView.svelte'
  import TourAuraReserve from './TourAuraReserve.svelte'
  import TourRouteGuide from './TourRouteGuide.svelte'

  type SceneProps = ComponentProps<typeof TourScene>
  type OverlayProps = ComponentProps<typeof TourSceneOverlay>
  type ExamineProps = ComponentProps<typeof TourExamineCard>
  type AddressProps = ComponentProps<typeof TourAddressCard>
  type DialogueProps = ComponentProps<typeof TourDialogueCard>
  type RouteProps = Omit<
    ComponentProps<typeof TourRouteGuide>,
    'heading' | 'pitch' | 'gangways' | 'onVisitStep' | 'onLockdownChange'
  >

  interface Props {
    immersive: boolean
    unavailable?: boolean
    navigation: TourNavigationState
    scene: Omit<
      SceneProps,
      | 'unavailable'
      | 'tierId'
      | 'currentSpace'
      | 'availableLink'
      | 'jumpTo'
      | 'jumpAt'
      | 'jumpHeading'
      | 'jumpPitch'
      | 'jumpEyeHeight'
      | 'jumpCameraDistance'
      | 'jumpVisibleSpaceIds'
      | 'retractableGangwayOpen'
      | 'gangwayLockdown'
      | 'gangwayPresentation'
      | 'guidedRoute'
      | 'engaged'
      | 'touch'
      | 'position'
      | 'heading'
      | 'aimedAt'
      | 'aimedSolidAt'
      | 'aimedDetailAt'
      | 'fireGrimmel'
    > & {
      /** The visitor's aura reserve, drawn here because the scene does not own it. */
      reserve?: number
      field?: TourCastView
    }
    overlay: OverlayProps
    /**
     * The evidence card, over the canvas rather than beside it: it answers a
     * question asked with the reticle, and reading the answer somewhere else
     * would mean looking away from the thing it is about.
     */
    examine: ExamineProps
    dialogue: DialogueProps
    /**
     * And the exchange, in the same place and for the same reason: what a body
     * answers is about the body you are standing in front of.
     */
    address: AddressProps
    takeScreenshot?: (() => Promise<Blob | null>) | null
    fireGrimmel?: (() => void) | null
    gyoMode?: boolean
    concertPanel?: Snippet
    route?: RouteProps | null
  }

  let {
    immersive,
    unavailable = $bindable(false),
    navigation,
    scene,
    overlay,
    examine,
    dialogue,
    address,
    takeScreenshot = $bindable(null),
    fireGrimmel = $bindable(null),
    gyoMode = false,
    concertPanel,
    route = null,
  }: Props = $props()
  import { visit as recordVisit } from '$lib/games/explore'
  $effect(() => {
    const room = navigation.currentSpace
    if (!room || $page.url.searchParams.get('world') !== 'free') return
    recordVisit('cabins', room.id)
    recordVisit('decks', room.tierId)
  })
  const { reserve, field, ...sceneProps } = $derived(scene)
  const open = $derived(!walk || walk.prefs.open)
  const cinematic = $derived(walk?.prefs.mode === 'cinema')
  const museum = $derived(walk?.prefs.mode === 'museum')
  const split = $derived(Boolean(walk?.prefs.split && walk.plan && !unavailable))
  let routeLockdown = $state(false)
  let gangways = $state<GangwayPresentation>('open')

  const mapReturn = $derived.by(() => {
    const eventId = $page.url.searchParams.get('eventId')
    const linkedRoom = $page.url.searchParams.get('space')
    if (!linkedRoom || !eventId || eventId !== $page.data.cast?.eventId) return null
    return tourFallback({ ship: scene.ship, navigation, eventId, url: $page.url }).mapHref
  })

  function visitRouteStep(step: TserriednichRouteStep) {
    const checkpoint = routeCheckpoint(step)
    const space = scene.ship.spaces.get(checkpoint.spaceId)
    if (!space) return
    navigation.jumpHeading = checkpoint.heading
    navigation.jumpPitch = checkpoint.pitch
    navigation.goToSpace(space, checkpoint.at)
  }
</script>

<div class="stage-layout" class:split>
  <section
    id="tour-stage-container"
    class="tour-stage"
    class:immersive
    class:dimming={walk?.lens.dimming}
  >
    <TourScene
      bind:unavailable
      bind:tierId={navigation.tierId}
      bind:currentSpace={navigation.currentSpace}
      bind:availableLink={navigation.availableLink}
      bind:jumpTo={navigation.jumpTo}
      bind:jumpAt={navigation.jumpAt}
      bind:jumpHeading={navigation.jumpHeading}
      bind:jumpPitch={navigation.jumpPitch}
      bind:jumpEyeHeight={navigation.jumpEyeHeight}
      bind:jumpCameraDistance={navigation.jumpCameraDistance}
      bind:jumpVisibleSpaceIds={navigation.jumpVisibleSpaceIds}
      bind:engaged={navigation.engaged}
      bind:touch={navigation.touch}
      bind:position={navigation.position}
      bind:heading={navigation.heading}
      bind:lookPitch={navigation.lookPitch}
      bind:aimedAt={navigation.aimedAt}
      bind:aimedSolidAt={navigation.aimedSolidAt}
      bind:aimedDetailAt={navigation.aimedDetailAt}
      {closedVents}
      {inspectLight}
      bind:studio
      bind:takeScreenshot
      bind:fireGrimmel
      {...sceneProps}
      gyoMode={open && gyoMode}
      aiming={open && scene.aiming}
      showNenControls={open && scene.showNenControls !== false}
      keyboardNen={open && scene.keyboardNen !== false}
      auraReserve={reserve}
      receiveEchoes={field?.receiveEchoes}
      retractableGangwayOpen={!route || !routeLockdown}
      gangwayLockdown={Boolean(route && routeLockdown)}
      guidedRoute={Boolean(route)}
      bind:gangwayPresentation={gangways}
    />
    {#if gangways === 'cutaway'}
      <p class="lockdown-status" role="status">
        {route?.french
          ? 'Confinement · Rétraction des trois passerelles'
          : 'Lockdown · Retracting the three gangways'}
      </p>
    {:else if !unavailable}
      {#if open && reserve !== undefined}<TourAuraReserve
          {reserve}
          french={scene.french ?? false}
        />{/if}
      {#if open && field?.enabled && !scene.reveal && scene.showNenControls !== false}<TourNenField
          {field}
          heading={navigation.heading}
          radius={scene.nen?.en?.radius ?? 0}
          gyo={gyoMode}
        />{/if}
      {#if walk && navigation.currentSpace && !evidence && !examine.open && !address.talk && !dialogue.conversation}
        <TourWayfinding
          {walk}
          {navigation}
          ship={scene.ship}
          {route}
          quiet={Boolean(
            (open && scene.aiming) || overlay.autopilot || scene.reveal || $comfort.jumpOnly,
          )}
        />
        {#if museum && !walk.destination && !scene.reveal && !overlay.autopilot && !route}
          <TourMuseum ship={scene.ship} {navigation} {limit} notice={() => (evidence = true)} />
        {:else if cinematic && !walk.destination && !scene.reveal && !overlay.autopilot}
          <TourCinema {walk} ship={scene.ship} {navigation} {limit} guided={Boolean(route)} />
        {/if}
      {/if}
      {#snippet stageTools()}
        <TourSoundControls labels={scene.soundLabels} />
        {#if studio && overlay.tourist?.available && !route}
          {#if !scene.reveal}
            {#if navigation.currentSpace}
              <button type="button" class="inspection" onclick={() => (evidence = true)}
                >{scene.french ? 'Atlas des sources' : 'Source atlas'}</button
              >
            {/if}
            {@const cabin = navigation.currentSpace?.id ?? ''}
            {#if hasCabinVent(cabin)}
              {@const shut = closedVents.includes(cabin)}
              <button
                type="button"
                class="inspection"
                aria-pressed={shut}
                onclick={() =>
                  (closedVents = shut
                    ? closedVents.filter((id) => id !== cabin)
                    : [...closedVents, cabin])}
              >
                {scene.french
                  ? shut
                    ? 'Ouvrir l’aération'
                    : 'Fermer l’aération'
                  : shut
                    ? 'Open vent'
                    : 'Close vent'}
              </button>
            {/if}
            <button
              type="button"
              class="inspection"
              aria-pressed={inspectLight}
              onclick={() => (inspectLight = !inspectLight)}
              >{scene.french ? 'Lampe d’inspection' : 'Inspection light'} · {inspectLight
                ? 'ON'
                : 'OFF'}</button
            >
          {/if}
          <TourPhotoStudio {studio} french={scene.french ?? false} />
        {/if}
        {@render concertPanel?.()}
      {/snippet}
      {#if evidence && navigation.currentSpace}
        {@const plan = scene.ship.plans.get(navigation.currentSpace.tierId)}
        {#if plan}
          {#key navigation.currentSpace.id}
            <TourEvidence
              space={navigation.currentSpace}
              {plan}
              cap={limit}
              french={scene.french ?? false}
              capture={takeScreenshot}
              close={() => (evidence = false)}
            />
          {/key}
        {/if}
      {/if}
      <TourSceneOverlay
        {...overlay}
        gyo={open ? overlay.gyo : null}
        aim={open ? overlay.aim : null}
        controls={open ? overlay.controls : []}
        examine={cinematic || museum || walk?.prefs.minimal ? null : overlay.examine}
        tools={stageTools}
        statusHint={museum
          ? ''
          : navigation.engaged || (open && scene.aiming) || $comfort.jumpOnly
            ? overlay.statusHint
            : navigation.touch
              ? $walkWords.touch
              : $walkWords.hint}
      />
      <TourExamineCard {...examine} />
      <TourDialogueCard {...dialogue} />
      <TourAddressCard {...address} />
    {/if}
    {#if route && !unavailable}
      <TourRouteGuide
        {...route}
        heading={navigation.heading}
        pitch={navigation.lookPitch}
        {gangways}
        onVisitStep={visitRouteStep}
        onLockdownChange={(active) => (routeLockdown = active)}
      />
    {/if}
    <!--
    The cost of the frame the other four are drawn over. Unconditional, and it
    costs nothing to mount: without `?frames` nothing measures and this renders
    empty. It belongs to the stage rather than to `TourSceneOverlay` because it
    is not part of the walk's HUD — it takes no prop from the tour and answers
    to a query string rather than to anything the visit knows about.
  -->
    <TourFrameBudget />
  </section>
  {#if split && walk}<TourSplitMap {walk} {navigation} {immersive} />{/if}
</div>

{#if $page.data.shipDirections}
  <WalkDirections {navigation} ship={scene.ship} />
{:else if mapReturn && !unavailable && !immersive}
  <a class="map-return" data-hatsu-pass href={$link(mapReturn)}>
    ← {$portugueseWalk
      ? 'Voltar ao mapa'
      : $spanishWalk
        ? 'Volver al mapa'
        : $arabicWalk
          ? 'العودة إلى الخريطة'
          : $locale === 'fr'
            ? 'Revenir à la carte'
            : 'Back to the ship map'}
  </a>
{/if}

<style>
  .inspection {
    border: 1px solid #816834;
    border-radius: 4px;
    padding: 0.6rem;
    color: #efe2be;
    font-size: 0.8rem;
    min-height: 44px;
  }
  .inspection[aria-pressed='true'] {
    background: #e2bf6a;
    color: #16130e;
  }
  .map-return {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--accent-gold-bright);
  }

  .stage-layout {
    display: grid;
    min-height: 0;
    min-width: 0;
    height: 100%;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
  }
  .stage-layout.split {
    grid-template-columns: minmax(0, 1fr) clamp(230px, 32%, 460px);
  }
  @media (max-width: 760px) and (orientation: portrait) {
    .stage-layout.split {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr) min(34%, 340px);
    }
  }
  .tour-stage::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: #090e11;
    opacity: 0;
    transition: opacity 0.24s;
    z-index: 5;
  }
  .tour-stage.dimming::after {
    opacity: 0.94;
    transition-duration: 0.15s;
  }
  .tour-stage {
    position: relative;
    min-width: 0;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    border: 1px solid var(--line-default);
    border-radius: 3px;
  }
  .tour-stage.immersive {
    --tool-top: calc(74px + env(safe-area-inset-top));
    height: 100%;
    min-height: 0;
    border: 0;
    border-radius: 0;
  }
  .tour-stage :global(.scene-tools .sound-controls) {
    position: static;
    flex-wrap: wrap;
  }
  .tour-stage :global(.scene-tools .sound-controls > div) {
    width: 100%;
  }
  .tour-stage :global(.scene-tools .sound-controls button) {
    width: 44px;
  }
  .tour-stage.immersive :global(.guide) {
    top: var(--tool-top);
    right: 172px;
    max-height: calc(100% - var(--tool-top) - 16px);
    overflow: auto;
  }
  @media (max-width: 760px) {
    .tour-stage.immersive :global(.guide) {
      top: calc(var(--tool-top) + 96px);
      right: 144px;
      width: calc(100% - 154px);
      max-height: calc(100% - var(--tool-top) - 250px);
    }
  }
  @media (max-height: 520px) {
    .tour-stage.immersive :global(.guide) {
      top: var(--tool-top);
      right: 295px;
      width: min(320px, calc(100% - 490px));
      max-height: calc(100% - var(--tool-top) - 12px);
    }
  }
  .lockdown-status {
    position: absolute;
    inset: 0.75rem 0.75rem auto;
    width: fit-content;
    max-width: calc(100% - 1.5rem);
    margin: 0 auto;
    padding: 0.4rem 0.65rem;
    background: #050505;
    color: #f2d58b;
    font-size: 0.8rem;
    text-align: center;
    pointer-events: none;
  }
</style>
