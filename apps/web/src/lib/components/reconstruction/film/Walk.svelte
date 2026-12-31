<script lang="ts">
  import { onDestroy } from 'svelte'
  import { displayName } from '$lib/utils/displayNames'
  import type { ShipHour } from '$lib/tour/hour'
  import type { Frame } from '$lib/reconstruction/film/model'
  import TourScene from '$lib/components/tour/TourScene.svelte'
  import { activeHatsu } from '$lib/nen/hatsuState'
  import { theShip } from '$lib/tour/blueprint'
  import { flashFor, type Apparition, type TourFlash } from '$lib/tour/apparitions'
  import { EMPTY_WORLD, type TourReport, type TourWorld } from '$lib/tour/hatsu'
  import { TourHatsuView } from '$lib/tour/pageHatsuView.svelte'
  import { TourHatsuSession } from '$lib/tour/pageHatsuSession.svelte'
  import { TourCastController } from '$lib/tour/pageCastController'
  import type { CastHand } from '$lib/tour/pageCasting'
  import { locale, t } from '$lib/i18n'
  import { mainSceneSpace } from '$lib/reconstruction/sceneEntry'
  import { stationIn } from '$lib/tour/cast/stations'
  import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'

  let {
    frame,
    requested,
    extras,
    selectedHour,
  }: { frame: Frame; requested?: string; extras: Apparition[]; selectedHour: ShipHour } = $props()
  const ship = theShip()
  let tierId = $state(ship.tiers[0].id)
  let currentSpace = $state<Space | null>(null)
  let position = $state<Vec2>([0, 0])
  let heading = $state(0)
  let engaged = $state(false)
  let jumpTo = $state<string | null>(null)
  let jumpAt = $state<Vec2 | null>(null)
  let aimedAt = $state<Space | null>(null)
  let aimedSolidAt = $state<import('@black-whale/scene-kit/tour/types').Structure | null>(null)
  let hatsuWorld = $state<TourWorld>(EMPTY_WORLD)
  let hatsuReport = $state<TourReport | null>(null)
  let hatsuFlash = $state<(TourFlash & { seq: number }) | null>(null)
  let hatsuFlashSequence = 0
  let nextHand = $state<Record<CastHand, 'sun' | 'moon'>>({
    first: 'sun',
    second: 'sun',
    third: 'sun',
  })

  const hatsuView = new TourHatsuView({
    active: () => $activeHatsu,
    world: () => hatsuWorld,
    locale: () => $locale,
    tuneName: (air) => $t.tour.hatsu.tunes[air],
  })
  let sceneTechnique = $derived(hatsuView.technique)
  let hatsuHands = $derived(hatsuView.hands)
  let hatsuTunes = $derived(hatsuView.tunes)

  function showHatsuReport(report: TourReport) {
    hatsuReport = report
    const flash = flashFor({ report, from: position }, ship, hatsuWorld)
    if (flash) hatsuFlash = { ...flash, seq: ++hatsuFlashSequence }
  }

  function goToHatsuSpace(space: Space, landing?: Vec2 | null) {
    tierId = space.tierId
    jumpTo = space.id
    jumpAt = landing ?? null
  }

  const hatsuCasting = new TourCastController({
    read: () => ({
      world: hatsuWorld,
      ship,
      activeKind: sceneTechnique?.kind ?? null,
      pages: hatsuView.openPages,
      hands: nextHand,
      currentSpace,
      aimedAt,
      aimedSolidAt,
      position,
      heading,
    }),
    updateWorld: (next) => (hatsuWorld = next),
    updateReport: (next) => (hatsuReport = next),
    updateHands: (next) => (nextHand = next),
    show: showHatsuReport,
    goToSpace: goToHatsuSpace,
    vowRules: (subjectId) => {
      const subjectName =
        subjectId === 'self'
          ? $t.tour.hatsu.vow.self
          : displayName(ship.spaces.get(subjectId)?.name)
      return [$t.tour.hatsu.vow.ruleA(subjectName), $t.tour.hatsu.vow.ruleB(subjectName)]
    },
  })

  const hatsuSession = new TourHatsuSession({
    readActivation: () => ({
      ship,
      activeKind: sceneTechnique?.kind ?? null,
      hasAura: Boolean($activeHatsu),
      position,
      spaceId: currentSpace?.id ?? null,
    }),
    read: () => ({
      world: hatsuWorld,
      ship,
      activeKind: sceneTechnique?.kind ?? null,
      hasAura: Boolean($activeHatsu),
      position,
      spaceId: currentSpace?.id ?? null,
    }),
    updateWorld: (next) => (hatsuWorld = next),
    updateReport: (next) => (hatsuReport = next),
    resetHands: () => (nextHand = { first: 'sun', second: 'sun', third: 'sun' }),
    show: showHatsuReport,
    goToSpace: (spaceId) => {
      const space = ship.spaces.get(spaceId)
      if (space) goToHatsuSpace(space)
    },
    reboundText: () => $t.tour.hatsu.reports.snakesRebound,
    vowText: (spaceId) => $t.tour.hatsu.reports.vowBroken(spaceId),
  })
  hatsuSession.watchActivation()
  hatsuSession.watchFuture()

  let hatsuMomentId: string | null = null
  $effect(() => {
    const eventId = frame.id ?? null
    if (eventId === hatsuMomentId) return
    hatsuMomentId = eventId
    hatsuWorld = EMPTY_WORLD
    hatsuReport = null
    hatsuFlash = null
  })

  $effect(() => {
    const requestedActor = extras.find((a) => a.id === `avatar-${requested}`)
    const room = frame.subjective ? null : mainSceneSpace(ship, frame.slug ?? null)
    const fallback = frame.actors.find((a) => a.active && a.shown)?.shown ?? extras[0]
    const target = requestedActor ?? room ?? fallback
    if (!target) return
    tierId = target.tierId
    jumpTo = 'footprint' in target ? target.id : target.spaceId
    jumpAt = 'footprint' in target ? stationIn(target, `visitor:${frame.id}`).at : target.at
  })
  onDestroy(() => hatsuSession.dispose())
</script>

<div class="tour-stage">
  <TourScene
    {ship}
    bind:tierId
    bind:currentSpace
    bind:position
    bind:heading
    bind:engaged
    bind:jumpTo
    bind:jumpAt
    world={hatsuWorld}
    auraColour={sceneTechnique?.color ?? null}
    flash={hatsuFlash}
    aiming={Boolean(sceneTechnique)}
    selfCastable={hatsuView.selfCastable}
    hands={hatsuHands}
    tunes={hatsuTunes}
    twoHanded={hatsuView.twoHanded}
    bind:aimedAt
    bind:aimedSolidAt
    onCast={hatsuCasting.castOn}
    modeKeyboard
    onHatsu={hatsuCasting.castOn}
    nen={hatsuSession.nen}
    onNenChange={hatsuSession.useNen}
    onArrive={hatsuSession.arrived}
    {extras}
    touchLabels={{ move: $t.tour.touch.move, cast: $t.tour.touch.cast }}
    soundLabels={{ silence: $t.tour.sound.silence, restore: $t.tour.sound.restore }}
    hour={selectedHour}
    loadingLabel={$t.tour.loading}
    unsupportedLabel={$t.tour.unsupported}
  />
  {#if hatsuReport}
    <output class="scene-hatsu-report mode-hud mode-hud-surface" aria-live="polite">
      <strong>{sceneTechnique?.name ?? $t.reconstruction.hatsuLens}</strong>
      <span>{$t.reconstruction.hatsuApplied}</span>
    </output>
  {/if}
</div>

<style>
  .tour-stage {
    position: absolute;
    inset: 0;
  }
  .scene-hatsu-report {
    position: absolute;
    right: 0.75rem;
    bottom: 0.75rem;
    z-index: 5;
    display: grid;
    gap: 0.25rem;
    padding: 0.6rem 0.8rem;
    max-width: calc(100% - 1.5rem);
    pointer-events: none;
    font-size: 0.8rem;
  }
  .scene-hatsu-report span {
    color: #99adb5;
    font-size: 0.7rem;
  }
</style>
