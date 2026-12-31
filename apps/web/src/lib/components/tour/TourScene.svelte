<script lang="ts">
  import { loadingInterlude } from '$lib/components/interludes/loading'
  import TourSceneFallback from './TourSceneFallback.svelte'
  import TourTouchActions from './TourTouchActions.svelte'
  import { onMount } from 'svelte'
  import {
    createNenTechniqueState,
    isAuraAtRest,
    transitionNen,
    type NenTechniqueAction,
    type NenTechniqueState,
  } from '@black-whale/nen-engine'
  import { comfort, reducedMotion, setComfort } from '$lib/tour/comfort'
  import { liveShuTraces, shuTraceOf, type ShuTrace } from '$lib/tour/shuTrace'
  import { setStepsAuraQuiet, stepsPlaying } from '$lib/audio/steps'
  import { Passage } from '$lib/tour/passage.svelte'
  import TourPassage from './TourPassage.svelte'
  import TourSoundControls from './TourSoundControls.svelte'
  import { playNenTechniqueSound, sustainNenSound } from '$lib/audio/nenSounds'
  import { auraSightOf } from '@black-whale/scene-kit/tour/auraSight'
  import { pressTen, wasRefused } from '$lib/tour/nenPress'
  import TourNenControls from './TourNenControls.svelte'
  import TourNenJournal from './TourNenJournal.svelte'
  import type { Props } from './tourSceneProps'
  import { visitWalk } from '$lib/tour/visitWalk.svelte'
  import TourWalkStick from './TourWalkStick.svelte'
  import { tourStick } from './tourStick.svelte'
  import { mountScene } from './scene/mount'
  import { sceneOptions, type SceneBindings } from './scene/options'
  import { createSceneHud } from './scene/host'
  import GrimmelStatus from './scene/GrimmelStatus.svelte'

  const walk = visitWalk()
  let {
    unavailable = $bindable(false),
    studio = $bindable(null),
    takeScreenshot = $bindable(null),
    tierId = $bindable(),
    currentSpace = $bindable(null),
    availableLink = $bindable(null),
    retractableGangwayOpen = $bindable(true),
    gangwayPresentation = $bindable('open'),
    jumpTo = $bindable(null),
    jumpAt = $bindable(null),
    jumpHeading = $bindable(null),
    jumpPitch = $bindable(null),
    jumpEyeHeight = $bindable(null),
    jumpCameraDistance = $bindable(null),
    jumpVisibleSpaceIds = $bindable(null),
    engaged = $bindable(false),
    touch = $bindable(false),
    position = $bindable([0, 0]),
    heading = $bindable(0),
    lookPitch = $bindable(0),
    aimedAt = $bindable(null),
    aimedSolidAt = $bindable(null),
    aimedDetailAt = $bindable(null),
    aimedExtra = $bindable(null),
    fireGrimmel = $bindable(null),
    ...settings
  }: Props = $props()
  const options = sceneOptions(() => settings)
  const hud = $state(createSceneHud())
  const bindings: SceneBindings = {
    get unavailable() {
      return unavailable
    },
    set unavailable(value) {
      unavailable = value
    },
    get studio() {
      return studio
    },
    set studio(value) {
      studio = value
    },
    get takeScreenshot() {
      return takeScreenshot
    },
    set takeScreenshot(value) {
      takeScreenshot = value
    },
    get tierId() {
      return tierId
    },
    set tierId(value) {
      tierId = value
    },
    get currentSpace() {
      return currentSpace
    },
    set currentSpace(value) {
      currentSpace = value
    },
    get availableLink() {
      return availableLink
    },
    set availableLink(value) {
      availableLink = value
    },
    get retractableGangwayOpen() {
      return retractableGangwayOpen
    },
    set retractableGangwayOpen(value) {
      retractableGangwayOpen = value
    },
    get gangwayPresentation() {
      return gangwayPresentation
    },
    set gangwayPresentation(value) {
      gangwayPresentation = value
    },
    get jumpTo() {
      return jumpTo
    },
    set jumpTo(value) {
      jumpTo = value
    },
    get jumpAt() {
      return jumpAt
    },
    set jumpAt(value) {
      jumpAt = value
    },
    get engaged() {
      return engaged
    },
    set engaged(value) {
      engaged = value
    },
    get touch() {
      return touch
    },
    set touch(value) {
      touch = value
    },
    get position() {
      return position
    },
    set position(value) {
      position = value
    },
    get heading() {
      return heading
    },
    set heading(value) {
      heading = value
    },
    get lookPitch() {
      return lookPitch
    },
    set lookPitch(value) {
      lookPitch = value
    },
    get aimedAt() {
      return aimedAt
    },
    set aimedAt(value) {
      aimedAt = value
    },
    get aimedSolidAt() {
      return aimedSolidAt
    },
    set aimedSolidAt(value) {
      aimedSolidAt = value
    },
    get aimedDetailAt() {
      return aimedDetailAt
    },
    set aimedDetailAt(value) {
      aimedDetailAt = value
    },
    get aimedExtra() {
      return aimedExtra
    },
    set aimedExtra(value) {
      aimedExtra = value
    },
    get fireGrimmel() {
      return fireGrimmel
    },
    set fireGrimmel(value) {
      fireGrimmel = value
    },
  }
  let localNen = $state<NenTechniqueState>(createNenTechniqueState())
  let shuTraces = $state<ShuTrace[]>([])
  const hatsuVariants = $derived.by(() => {
    if (options.tunes) return [options.tunes.first, options.tunes.second, options.tunes.third]
    if (options.hands) return [options.hands.first, options.hands.second]
    if (options.twoHanded) return ['☀', '☾']
    if (options.world.holding === 'dowsing')
      return [options.touchLabels.cast, options.french ? 'Chercher' : 'Locate']
    if (options.selfCastable) return ['Cible', 'Soi']
    if (options.orders) return [options.touchLabels.cast, options.orders]
    return [options.touchLabels.cast]
  })
  const effectiveNen = $derived(options.nen ?? localNen)
  let previousShu: string[] = []
  const leaveShuTrace = (objectId: string) => {
    const now = Date.now()
    const trace = shuTraceOf({ ship: options.ship, world: options.world, objectId, now })
    if (trace) shuTraces = [...liveShuTraces(shuTraces, now), trace]
  }
  $effect(() => {
    const current = effectiveNen.shu
    for (const objectId of previousShu) if (!current.includes(objectId)) leaveShuTrace(objectId)
    previousShu = [...current]
  })
  $effect(() => {
    if (effectiveNen.en) hud.selectedEnRadius = effectiveNen.en.radius
  })
  const sight = $derived(auraSightOf(effectiveNen, options.awakened))
  const hatsuBlockedByMode = () =>
    effectiveNen.mode === 'zetsu' ? !options.hatsuAllowedInZetsu : options.hatsuRequiresZetsu
  function useNen(action: NenTechniqueAction) {
    if (options.inputDisabled) return
    const result = transitionNen(effectiveNen, action)
    if (!result.accepted) return
    if (options.nen === undefined) localNen = result.state
    if (wasRefused(options.onNenChange?.(action))) return
    playNenTechniqueSound(action)
  }

  // Resting Ten can be hidden for comfort while remaining active in the simulation.
  const shownNen = $derived(
    $comfort.restingAura || !isAuraAtRest(effectiveNen) ? effectiveNen : null,
  )

  const toggleTen = () =>
    pressTen({
      awakened: options.awakened,
      nen: effectiveNen,
      restingAura: $comfort.restingAura,
      setComfort,
      useNen,
    })

  $effect(() => {
    setStepsAuraQuiet(effectiveNen.mode === 'zetsu')
  })

  $effect(() => {
    if (options.drive && (!$stepsPlaying || options.inputDisabled)) return
    return shownNen ? sustainNenSound(shownNen) : undefined
  })

  let canvas = $state<HTMLCanvasElement | null>(null)
  let container = $state<HTMLDivElement | null>(null)
  const passage = new Passage()
  const joystick = tourStick((value) => options.drive?.onStick(options.drive.filterStick(value)))
  const stick = $derived(joystick.stick)

  onMount(() => {
    // A coarse pointer anywhere means there is a touchscreen, even on a hybrid
    // laptop that also has a mouse and reports hover.
    touch = window.matchMedia?.('(any-pointer: coarse)').matches ?? false
  })
  onMount(() =>
    mountScene({
      get canvas() {
        return canvas
      },
      get container() {
        return container
      },
      bridge: {
        options,
        bindings,
        hud,
        walk,
        passage,
        joystick,
        hatsuBlockedByMode,
        useNen,
        toggleTen,
        get stick() {
          return stick
        },
        get comfort() {
          return $comfort
        },
        get reducedMotion() {
          return $reducedMotion
        },
        get hatsuVariants() {
          return hatsuVariants
        },
        get effectiveNen() {
          return effectiveNen
        },
        get shownNen() {
          return shownNen
        },
        get sight() {
          return sight
        },
        get shuTraces() {
          return shuTraces
        },
      },
    }),
  )
  function chooseHatsuVariant(index: number) {
    const chosen = Math.max(0, Math.min(index, hatsuVariants.length - 1))
    hud.hatsuVariantIndex = chosen
    hud.lastHatsuVariant = chosen
    hud.hatsuWheelOpen = false
    hud.hatsuNow?.(chosen === 2 ? 'third' : chosen === 1 ? 'second' : 'first')
  }

  function openOrCastHatsu() {
    if (options.inputDisabled) return
    if (hatsuVariants.length > 1) {
      hud.hatsuVariantIndex = hud.lastHatsuVariant
      hud.hatsuWheelOpen = true
      return
    }
    chooseHatsuVariant(0)
  }
  $effect(() => {
    hud.relens?.($comfort)
  })

  // Taking a seat, once, when the page says there is one to take.
  $effect(() => {
    if (!options.seated || !hud.sitDown) return
    hud.sitDown(options.seated.at, options.seated.heading)
  })

  $effect(() => {
    const requested = jumpTo
    if (!requested || !hud.jump) return
    hud.jump(requested, {
      at: jumpAt ?? undefined,
      facing: jumpHeading ?? undefined,
      looking: jumpPitch ?? undefined,
      eyeHeight: jumpEyeHeight ?? undefined,
      cameraDistance: jumpCameraDistance ?? undefined,
      visibleSpaceIds: jumpVisibleSpaceIds ?? undefined,
    })
    jumpTo = null
    jumpAt = null
    jumpHeading = null
    jumpPitch = null
    jumpEyeHeight = null
    jumpCameraDistance = null
    jumpVisibleSpaceIds = null
  })
</script>

<div class="relative h-full w-full bg-[#050505]" bind:this={container}>
  <GrimmelStatus
    status={hud.grimmelStatus}
    active={options.grimmelActive}
    canCast={options.grimmelCanCast}
    name={options.grimmelBodyName}
    french={options.french}
    calm={$reducedMotion}
  />
  <canvas
    bind:this={canvas}
    tabindex={unavailable ? -1 : 0}
    inert={unavailable}
    aria-label={options.touchLabels.move}
    class="block h-full w-full cursor-crosshair touch-none"
  ></canvas>

  {#if !hud.ready && !unavailable}
    <div
      class="absolute inset-0 grid place-items-center text-sm text-[#FFFFF0]/60"
      use:loadingInterlude
    >
      {options.loadingLabel}
    </div>
  {/if}

  <TourSceneFallback
    {unavailable}
    label={options.unsupportedLabel}
    actions={options.fallbackActions}
  />

  <!-- The walk has a voice — its footsteps, the room answering them, the theme
       and the techniques — so it needs a way to be quietened, and to be
       balanced, without leaving the page. Top left, because the remote eye's
       feed is inset in the top right and the read-outs are along the bottom.
       See `TourSoundControls`. -->
  {#if hud.ready && !unavailable && gangwayPresentation !== 'cutaway'}
    {#if !walk}<TourSoundControls labels={options.soundLabels} />{/if}
    <TourPassage control={passage} french={options.french} calm={$reducedMotion} />
    {#if availableLink?.link.retractable && !options.gangwayLockdown}
      <button
        type="button"
        onclick={() => hud.toggle?.()}
        disabled={hud.gangwayOccupied}
        class="pointer-events-auto absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded border border-[#d4b56b]/70 bg-[#050505]/90 px-3 py-2 text-xs text-[#f2d58b] shadow-lg"
      >
        {retractableGangwayOpen ? options.gangwayLabels.retract : options.gangwayLabels.extend}
        <span class="ml-2 opacity-60">R</span>
      </button>
    {/if}
    {#if options.showNenControls}
      <TourNenControls
        nenState={effectiveNen}
        selectedZone={hud.selectedNenZone}
        onSelectZone={(zone) => (hud.selectedNenZone = zone)}
        aimedObjectId={aimedSolidAt?.id ?? null}
        availability={options.nenAvailability}
        hatsuAllowedInZetsu={options.hatsuAllowedInZetsu}
        hatsuRequiresZetsu={options.hatsuRequiresZetsu}
        restingAuraShown={$comfort.restingAura}
        awakened={options.awakened}
        enRadius={hud.selectedEnRadius}
        onEnRadius={(radius) => {
          hud.selectedEnRadius = Math.max(1, Math.min(50, Math.round(radius)))
          if (effectiveNen.en) useNen({ type: 'EN', radius: hud.selectedEnRadius })
        }}
        french={options.french}
        onAction={useNen}
        onTen={toggleTen}
        onInteract={() =>
          (options.modeKeyboard
            ? (options.onPhysicalNenAction ?? hud.interactWithNen)
            : hud.interactWithNen)?.()}
        onHatsu={openOrCastHatsu}
      />
      <TourNenJournal entries={options.nenCauses} french={options.french} />
    {/if}
    {#if hud.hatsuWheelOpen}
      <div
        class="pointer-events-auto absolute left-1/2 top-1/2 z-30 grid -translate-x-1/2 -translate-y-1/2 grid-cols-2 gap-2 rounded-full border border-[#8ecae6]/40 bg-[#02070b]/95 p-6 shadow-[0_0_4rem_rgb(76_185_220_/_0.25)] backdrop-blur"
        role="menu"
        aria-label="Variantes du Hatsu"
      >
        {#each hatsuVariants as variant, index (index)}
          <button
            type="button"
            role="menuitem"
            class:active={hud.hatsuVariantIndex === index}
            class="min-w-28 rounded border border-white/20 px-3 py-2 text-xs text-white/75 transition"
            onclick={() => chooseHatsuVariant(index)}><kbd>{index + 1}</kbd> · {variant}</button
          >
        {/each}
      </div>
    {/if}
  {/if}

  <!-- The touchscreen's keyboard: a stick to walk with, and buttons for the
       actions a phone has no keys for. Everything here is
       what the keys already do, routed through the same functions. -->
  {#if touch && hud.ready && !unavailable && gangwayPresentation !== 'cutaway'}
    <!-- Jump-only mode has nothing for the stick to do, so it is not offered. -->
    {#if !$comfort.jumpOnly && (!walk || walk.prefs.open)}
      <TourWalkStick {joystick} label={options.touchLabels.move} />
    {/if}

    <TourTouchActions
      touchUseLabel={options.touchUseLabel}
      castLabel={options.touchLabels.cast}
      take={hud.take}
      castNow={hud.castNow}
      aiming={options.aiming}
      hands={options.hands}
      tunes={options.tunes}
      twoHanded={options.twoHanded}
      auraColour={options.auraColour}
    />
  {/if}
</div>
