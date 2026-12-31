<script lang="ts">
  import { reportLabel } from './hud/reportLabel'
  import { heldRows } from './hud/heldRows'
  import TourBookControls from './TourBookControls.svelte'
  import TourOrderControls from './TourOrderControls.svelte'
  import { ghostwriterVerse } from '$lib/tour/ghostwriterVerse'
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  /**
   * What the technique is doing to the ship, said in words.
   *
   * The walk draws the aura — outlines through the hull, an emptied room, the
   * eye's feed in the corner — and this panel is the account of it: what was
   * cast last, and everything Nen is still holding. Reading it should be enough
   * to know what would change if the technique were released.
   */

  import {
    TOUR_HATSU_KINDS,
    aimsAtSolids,
    hatsuKeys,
    dialReading,
    identityOf,
    solidById,
    solidNow,
    worksOnTheBody,
  } from '$lib/tour/hatsu'
  import { gumStretch, gumTension } from '$lib/tour/gum'

  import { hatsuTechniqueGuide } from '$lib/tour/hatsuTechniqueGuide'

  import TourPainPackerControls from './TourPainPackerControls.svelte'

  import { locale, t } from '$lib/i18n'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
  import AbilityActionWheel from '$lib/nen/AbilityActionWheel.svelte'
  import AbilityViewHost from '$lib/nen/AbilityViewHost.svelte'
  import NenWhyPanel from '$lib/nen/NenWhyPanel.svelte'
  import { presentationFor, previewSurfaceAdapter } from '$lib/nen/abilityPresentation'
  import { reducedMotion } from '$lib/tour/comfort'

  import type { Props } from './tourHatsuHudProps'

  let {
    ship,
    profile,
    castable,
    world,
    report,
    aimedAt,
    aimedSolidAt,
    at,
    standingIn,
    touch = false,
    nameOf,
    sourceOf,
    personName,
    heard = null,
    abilityAdapter = null,
    onRelease,
    onCycleDouble,
    onCycleOwl,
    onCycleEye,
    onCastPage,
    onCastHand,
    bookAction,
    onBookAction,
    onSelfInjury,
  }: Props = $props()

  const named = $derived(localizeHatsu(profile, $locale))
  const presentation = $derived(presentationFor(profile.id))
  let selectedActionId = $state<string | null>(null)
  const selectedAction = $derived(
    presentation?.actions.find(({ entry }) => entry.id === selectedActionId) ??
      presentation?.actions.find(({ entry }) => entry.visibility === 'available') ??
      presentation?.actions.find(({ entry }) => entry.visibility !== 'hidden') ??
      null,
  )
  const surfaceAdapter = $derived(
    abilityAdapter ??
      previewSurfaceAdapter({
        name: named.name,
        owner: named.owner,
        reducedMotion: $reducedMotion,
      }),
  )
  const preferredAction = $derived(
    presentation?.actions.find(
      ({ entry }) =>
        entry.visibility === 'available' && (surfaceAdapter.supports?.(entry.id) ?? true),
    ) ?? null,
  )
  const abilityModel = $derived(
    presentation && selectedAction
      ? surfaceAdapter.modelFor(presentation, selectedAction.entry.id)
      : null,
  )
  $effect(() => {
    if (!presentation) {
      selectedActionId = null
      return
    }
    if (presentation.actions.some(({ entry }) => entry.id === selectedActionId)) return
    selectedActionId =
      preferredAction?.entry.id ??
      presentation.actions.find(({ entry }) => entry.visibility === 'available')?.entry.id ??
      presentation.actions.find(({ entry }) => entry.visibility !== 'hidden')?.entry.id ??
      null
  })
  const onSolids = $derived(aimsAtSolids(profile) || profile.kind === 'mimicry')
  /** Or whether it has no target at all, because the target is the visitor. */
  const onBody = $derived(worksOnTheBody(profile) && !onSolids)
  /** The pages of the book the visitor can actually play right now. */

  /** Every key this technique answers to, which is never the same list twice. */
  const keys = $derived(hatsuKeys(profile, world.book))

  /**
   * Double Face's two live pages, under the keys that play them.
   *
   * The bookmark is not cast at anything itself — it is what keeps a second
   * page alive beside the open one — so the panel does not offer one thing to
   * cast, it offers two, and says which key each is under. `null` under
   * everything else, and under a book that has not been dealt yet.
   */

  const roomName = (id: string) => {
    const space = ship.spaces.get(id)
    // Named as the walk names it, so a room the arrow swapped is not called two
    // different things by two different panels.
    return space ? nameOf(identityOf(ship, world, space)) : id
  }

  const subjectName = (id: string) => (id === 'self' ? $t.tour.hatsu.vow.self : roomName(id))

  /**
   * A stolen technique under the name of whoever it was taken from.
   *
   * The book holds kinds, not profiles — what was taken off a room is an
   * ability, not a person's copy of one — so the registry is asked for the
   * profile that carries that kind, and the visitor reads the name they know.
   */
  const pageName = (kind: string) => {
    const profile = HATSU_PROFILES.find((candidate) => candidate.kind === kind)
    return profile ? localizeHatsu(profile, $locale).name : kind
  }

  const techniqueGuide = $derived(
    hatsuTechniqueGuide({
      copy: $t.tour.hatsu,
      kind: profile.kind,
      world,
      touch,
      standingIn,
      aimedAtId: aimedAt?.id ?? null,
      personName,
      roomName,
      pageName,
    }),
  )

  /** What the dial reads from where the visitor is standing, this instant. */
  const dial = $derived(dialReading(ship, world, { at, standingIn }))

  /** The verses, as lines rather than as indices. */
  const written = $derived(
    world.verses.map((verse) => ({
      room: roomName(verse.spaceId),
      lines: ghostwriterVerse(verse.lines, $t.tour.hatsu.verse),
    })),
  )

  const solidName = (id: string) => {
    const solid = solidById(ship, world, id)
    if (!solid) return id
    // A Gallery Fake copy carries its original's name, and has to say it is one.
    return world.solids[id]?.copyOf
      ? `${nameOf(solid)} (${$t.tour.hatsu.solids.copy})`
      : nameOf(solid)
  }

  const locked = $derived(report?.kind === 'vow-locked')
  const line = $derived(
    report
      ? reportLabel(report, {
          text: $t.tour.hatsu,
          language: $locale,
          roomName,
          subjectName,
          pageName,
          solidName,
          personName,
        })
      : null,
  )

  /** How many notches the tension gauge is drawn in. */
  const GAUGE_NOTCHES = 5

  /**
   * The filament out of the wrist, measured from where the visitor is standing
   * *now*.
   *
   * Derived rather than stored, because the whole of Bungee Gum is that the
   * force rises with the stretch: a strand that read the same after the visitor
   * had backed four metres off what they stuck would be a rope with a pink
   * colour on it. The gauge is the reading `gum.ts` works out, drawn in notches.
   */
  const strand = $derived.by(() => {
    if (!world.gum) return null
    const solid = solidById(ship, world, world.gum.solidId)
    if (!solid) return null
    const now = solidNow(solid, world.solids[world.gum.solidId])
    const metres = Math.hypot(now.at[0] - at[0], now.at[1] - at[1])
    const filled = Math.round(gumTension(world.gum, metres) * GAUGE_NOTCHES)
    return {
      solidId: world.gum.solidId,
      gauge: `${gumStretch(world.gum, metres).toFixed(1)} m ${'▰'.repeat(filled)}${'▱'.repeat(GAUGE_NOTCHES - filled)}`,
    }
  })

  /** Everything the aura is holding, as one list the visitor can read down. */
  const holds = $derived(
    heldRows({
      ship,
      world,
      nameOf,
      sourceOf,
      personName,
      heard,
      roomName,
      subjectName,
      pageName,
      dial,
      solidName,
      strand,
      text: $t.tour.hatsu,
    }),
  )
</script>

<section
  class="rounded border p-3"
  style:border-color="color-mix(in srgb, {profile.color} 45%, #333)"
  style:background="color-mix(in srgb, {profile.color} 6%, transparent)"
>
  <p class="text-[10px] uppercase tracking-widest" style:color={profile.color}>
    {$t.tour.hatsu.title}
  </p>
  <p class="mt-1 text-sm font-semibold text-[#FFFFF0]">{named.name}</p>
  <p class="text-[11px] text-[#FFFFF0]/50">
    {named.owner}{castable
      ? ` · ${onBody ? $t.tour.hatsu.body.reach : onSolids ? $t.tour.hatsu.solids.reach : $t.tour.hatsu.reach}`
      : ` · ${$t.tour.hatsu.inertShort}`}
  </p>

  {#if castable}
    <p class="mt-2 text-xs text-[#FFFFF0]/80">
      {#if onBody}
        {$t.tour.hatsu.body.noTarget}
      {:else if onSolids}
        {aimedSolidAt
          ? $t.tour.hatsu.solids.aiming(nameOf(aimedSolidAt))
          : $t.tour.hatsu.solids.aimingNothing}
      {:else}
        {aimedAt ? $t.tour.hatsu.aiming(nameOf(aimedAt)) : $t.tour.hatsu.aimingNothing}
      {/if}
    </p>
    {#if presentation && selectedAction}
      <div class="mt-3 grid gap-2" data-module-wheel={profile.id}>
        <AbilityActionWheel
          {presentation}
          selected={selectedAction.entry.id}
          onSelect={(actionId) => (selectedActionId = actionId)}
          availability={surfaceAdapter.availability}
          onDispatch={(actionId) => surfaceAdapter.dispatch(actionId)}
        />
        <NenWhyPanel plan={selectedAction.plan} text={selectedAction.text[$locale]} compact />
        {#if abilityModel}<AbilityViewHost model={abilityModel} />{/if}
      </div>
    {/if}
    <p class="mt-2 text-[10px] uppercase tracking-widest text-[#FFFFF0]/45">
      {$t.tour.hatsu.keys.title}
    </p>
    <ul class="mt-1 space-y-0.5">
      {#each keys as control (control.key)}
        <li class="flex items-baseline gap-2 text-[11px]">
          <kbd class="shrink-0 font-mono text-[10px] text-[#FFD700]/70">
            {touch
              ? '·'
              : control.click
                ? `${control.key} / ${$t.tour.hatsu.keys.click}`
                : control.key}
          </kbd>
          <span class="text-[#FFFFF0]/70">
            {#if control.action === 'sun' || control.action === 'moon'}
              <MangaIcon name={control.action} />
            {:else if control.action === 'alternate'}
              <MangaIcon name="polarity" />
            {/if}
            {$t.tour.hatsu.keys.actions[control.action]}
          </span>
        </li>
      {/each}
    </ul>
    {#if touch}
      <p class="mt-1 text-[10px] leading-snug text-[#FFFFF0]/35">{$t.tour.hatsu.keys.touch}</p>
    {/if}
    {#if !onBody}
      <p class="mt-1 text-[11px] text-[#FFFFF0]/45">
        {onSolids ? $t.tour.hatsu.solids.castHint : $t.tour.hatsu.castHint}
      </p>
    {/if}

    {#if techniqueGuide}
      <aside
        class="mt-3 rounded border p-2"
        style:border-color="color-mix(in srgb, {profile.color} 30%, #333)"
        style:background="color-mix(in srgb, {profile.color} 6%, transparent)"
        data-technique-guide={profile.kind}
        data-combo-master-guide={profile.kind === 'decipher' ? '' : undefined}
        aria-live="polite"
      >
        <div class="flex items-baseline justify-between gap-2">
          <p
            class="text-[10px] font-semibold uppercase tracking-widest"
            style:color={profile.color}
          >
            {techniqueGuide.title}
          </p>
          {#if techniqueGuide.badge}
            <span class="shrink-0 text-right text-[9px] text-[#FFFFF0]/40">
              {techniqueGuide.badge}
            </span>
          {/if}
        </div>
        <p class="mt-1 text-xs leading-snug text-[#FFFFF0]/90">{techniqueGuide.status}</p>
        {#if techniqueGuide.detail}
          <p class="mt-1 text-[11px] leading-snug text-[#FFFFF0]/60">
            {techniqueGuide.detail}
          </p>
        {/if}
        {#if techniqueGuide.warning}
          <div class="mt-1 flex items-start gap-1.5">
            <svg
              viewBox="0 0 24 24"
              class="mt-0.5 h-3 w-3 shrink-0 text-[#ffcf70]"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
              />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <p class="text-[11px] leading-snug text-[#ffcf70]">
              {techniqueGuide.warning}
            </p>
          </div>
        {/if}
        {#if techniqueGuide.note}
          <div class="mt-1 flex items-start gap-1.5">
            <svg
              viewBox="0 0 24 24"
              class="mt-0.5 h-3 w-3 shrink-0 text-[#FFFFF0]/40"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <p class="text-[10px] leading-snug text-[#FFFFF0]/40">
              {techniqueGuide.note}
            </p>
          </div>
        {/if}
      </aside>
    {/if}
  {:else}
    <p class="mt-2 text-xs leading-snug text-[#FFFFF0]/60">
      {$t.tour.hatsu.inert(named.name, TOUR_HATSU_KINDS.length)}
    </p>
  {/if}

  {#if profile.kind === 'pain-armour' || profile.kind === 'sun-flare'}
    <TourPainPackerControls
      body={world.body}
      canInjure={profile.kind === 'pain-armour'}
      onInjure={onSelfInjury}
    />
  {/if}

  {#if line && castable}
    <div class="mt-2 flex items-start gap-2">
      <svg
        viewBox="0 0 10 10"
        class="mt-0.5 h-2 w-2 shrink-0"
        style:fill={locked ? '#FFFFF040' : profile.color}
      >
        <polygon points="5,0 10,5 5,10 0,5" />
      </svg>
      <p
        class={locked
          ? 'text-xs leading-snug text-[#FFFFF0]/40'
          : 'text-xs leading-snug text-[#FFFFF0]'}
      >
        {#if report?.kind === 'affected-users'}
          <MangaIcon name="warning" />
        {:else if report?.kind === 'marked'}
          <MangaIcon name={report.mark === 'sun' ? 'sun' : 'moon'} />
        {/if}
        {line}
      </p>
    </div>
  {/if}

  <p class="mt-3 text-[10px] uppercase tracking-widest text-[#FFFFF0]/45">
    {$t.tour.hatsu.holding}
  </p>
  {#if holds.length}
    <dl class="mt-1 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[11px]">
      {#each holds as hold, index (`${hold.label}-${hold.value}-${index}`)}
        <dt class="text-[#FFFFF0]/50">{hold.label}</dt>
        <dd class="truncate text-[#FFFFF0]/85">{hold.value}</dd>
      {/each}
    </dl>
  {:else}
    <p class="mt-1 text-[11px] text-[#FFFFF0]/40">{$t.tour.hatsu.nothingHeld}</p>
  {/if}

  <TourBookControls
    {world}
    {profile}
    {bookAction}
    {onBookAction}
    {onCastPage}
    {onCastHand}
    {pageName}
  />
  {#if written.length}
    <p class="mt-3 text-[10px] uppercase tracking-widest text-[#FFFFF0]/45">
      {$t.tour.hatsu.holds.verses}
    </p>
    {#each written as verse (verse.room)}
      <div class="mt-1 border-l-2 border-[#FFFFF0]/15 pl-2">
        <p class="text-[10px] uppercase tracking-wider text-[#FFFFF0]/40">{verse.room}</p>
        {#each verse.lines as line (line)}
          <p class="text-[11px] italic leading-snug text-[#FFFFF0]/70">{line}</p>
        {/each}
      </div>
    {/each}
  {/if}

  <TourOrderControls {profile} {world} {onCycleDouble} {onCycleOwl} {onCycleEye} {onCastHand} />
  <button
    type="button"
    onclick={onRelease}
    class="mt-3 w-full rounded border border-[#444] px-2 py-1 text-[11px] text-[#FFFFF0]/70 transition-colors hover:border-[#FFD700]/60 hover:text-[#FFFFF0]"
  >
    {$t.tour.hatsu.release}
  </button>
</section>
