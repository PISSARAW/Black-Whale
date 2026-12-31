<script module lang="ts">
  const SECTIONS = [
    'chapters',
    'method',
    'departures',
    'rooms',
    'levels',
    'solids',
    'unfurnished',
    'joins',
    'walls',
  ] as const

  export function isRegisterSection(id: string) {
    return id === 'register' || SECTIONS.some((section) => section === id)
  }
</script>

<script lang="ts">
  import Annex from './Annex.svelte'
  import { roomPhoto } from '$lib/photos'
  import { link, locale, t } from '$lib/i18n'
  import { deckOf, theShip } from '$lib/tour/blueprint'
  import { filterSpaces, placeOf, textOfSpace, type Naming } from '$lib/tour/search'
  import type { Provenance, Space, Tier } from '@black-whale/scene-kit/tour/types'

  const ship = theShip()

  const PROVENANCE_ORDER: Provenance[] = ['panel', 'plan', 'map', 'inferred']

  let query = $state('')
  let evidence = $state<Provenance | 'all'>('all')
  let grouping = $state<'source' | 'deck'>('source')

  const french = $derived($locale === 'fr')

  const nameOf = (entity: { name: string; nameFr: string }) =>
    french ? entity.nameFr : entity.name
  const sourceOf = (entity: { source: string; sourceFr: string }) =>
    french ? entity.sourceFr : entity.source

  const tierById = new Map(ship.tiers.map((tier) => [tier.id, tier]))

  function deckOfSpace(space: Space): Tier {
    return deckOf(ship, space.tierId) ?? tierById.get(space.tierId)!
  }

  const naming = $derived<Naming>({
    nameOf,
    sourceOf,
    insideOf: (room: string) => $t.tourSources.insideOf(room),
  })

  const place = $derived((space: Space) => placeOf(ship, space, naming))

  const provenanceLabel = (provenance: Provenance) => $t.tour.provenance[provenance]

  const provenanceClass = (provenance: Provenance) =>
    ({
      panel: 'border-[#FFD700]/60 bg-[#FFD700]/10 text-[#FFD700]',
      plan: 'border-[#FFFFF0]/30 bg-[#FFFFF0]/5 text-[#FFFFF0]/80',
      map: 'border-[#5f8f6a] bg-[#5f8f6a]/20 text-[#8fd0a0]',
      inferred: 'border-[#2b3a4a] bg-[#2b3a4a]/30 text-[#9dc4e0]',
    })[provenance]

  const tally = $derived(
    PROVENANCE_ORDER.map((provenance) => ({
      provenance,
      count: ship.blueprint.spaces.filter((space) => space.provenance === provenance).length,
    })),
  )

  const distinctSources = new Set(ship.blueprint.spaces.map((space) => space.source)).size

  const invented = ship.structures.filter((solid) => solid.provenance === 'inferred').length

  const chapters = (() => {
    // A plain record rather than a Map: this is counted once, off data that
    // never changes, so it must not become reactive state of its own.
    const counted: Record<number, number | undefined> = {}
    const cite = (text: string) => {
      for (const match of text.matchAll(/\bch\.\s*(\d+)/gi)) {
        const chapter = Number(match[1])
        counted[chapter] = (counted[chapter] ?? 0) + 1
      }
    }
    for (const tier of ship.tiers) cite(tier.source)
    for (const space of ship.blueprint.spaces) cite(space.source)
    for (const solid of ship.structures) cite(solid.source)
    for (const connection of ship.links) cite(connection.source)
    return Object.entries(counted)
      .map(([chapter, count]) => ({ chapter: Number(chapter), count: count! }))
      .sort((a, b) => a.chapter - b.chapter)
  })()

  const chapterQuery = $derived((chapter: number) =>
    french ? `chap. ${chapter}` : `ch. ${chapter}`,
  )

  // The same matching the walk's finder uses, so a query that finds a room here
  // finds it there. It lives in `$lib/tour/search` and is tested on its own.
  const matches = $derived(
    filterSpaces(ship.blueprint.spaces, { query, evidence }, (space) =>
      textOfSpace(ship, space, naming),
    ),
  )

  interface Group {
    key: string
    label: string
    provenance: Provenance | null
    spaces: Space[]
  }

  const groups = $derived.by((): Group[] => {
    // A plain record, not a Map: this is a local accumulator inside the
    // derivation, so it must not become reactive state of its own. String keys
    // keep their insertion order, which is what the sort below refines.
    const collected: Record<string, Group | undefined> = {}

    for (const space of matches) {
      const key = grouping === 'source' ? space.source : deckOfSpace(space).id
      const existing = collected[key]
      if (existing) {
        existing.spaces.push(space)
        continue
      }
      collected[key] = {
        key,
        label: grouping === 'source' ? sourceOf(space) : nameOf(deckOfSpace(space)),
        provenance: grouping === 'source' ? space.provenance : null,
        spaces: [space],
      }
    }

    const ordered = Object.values(collected).filter((group) => group !== undefined)
    for (const group of ordered) {
      group.spaces.sort((a, b) => nameOf(a).localeCompare(nameOf(b), $t.common.intlLocale))
    }

    // By source, the strongest evidence comes first and the widest claim within
    // it; by deck, the ship's own order, top tier down.
    if (grouping === 'source') {
      return ordered.sort(
        (a, b) =>
          PROVENANCE_ORDER.indexOf(a.provenance!) - PROVENANCE_ORDER.indexOf(b.provenance!) ||
          b.spaces.length - a.spaces.length ||
          a.label.localeCompare(b.label, $t.common.intlLocale),
      )
    }
    const deckOrder = ship.decks.map((deck) => deck.id)
    return ordered.sort((a, b) => deckOrder.indexOf(a.key) - deckOrder.indexOf(b.key))
  })

  const spaceUrl = (space: Space) => `${$link('/tour')}?space=${space.id}`
</script>

<div id="register" class="archive-page">
  <header class="mb-8">
    <p class="text-[10px] uppercase tracking-widest text-[#FFD700]/70">
      <a class="hover:text-[#FFD700]" href={$link('/tour')}>{$t.nav.virtualTour}</a>
      <span class="text-[#FFFFF0]/30"> / </span>{$t.tourSources.breadcrumb}
    </p>
    <h2 class="mt-2 text-3xl font-bold tracking-tight text-[#FFFFF0] sm:text-4xl">
      {$t.tourSources.title}
    </h2>
    <p class="mt-3 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/70">{$t.tourSources.intro}</p>

    <!-- The figure that answers the objection before it is made, and the only
         one strong enough to lead with: nothing standing in the ship is made up. -->
    <p
      class="mt-4 max-w-3xl border-l-2 border-[#FFD700]/60 pl-3 text-sm leading-relaxed text-[#FFFFF0]/85"
    >
      {$t.tourSources.nothingInvented(ship.structures.length, invented)}
    </p>

    <dl class="mt-5 flex flex-wrap gap-2 text-xs">
      <div class="text-[#FFFFF0]/70">
        {$t.tourSources.counts(ship.blueprint.spaces.length, distinctSources)}
      </div>
      {#each tally as entry (entry.provenance)}
        <div class="px-2.5 py-1 {provenanceClass(entry.provenance)}">
          {$t.tourSources.tally(provenanceLabel(entry.provenance), entry.count)}
        </div>
      {/each}
    </dl>

    <!-- Nothing on this page could be cited before: it had no anchors. -->
    <nav class="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-xs" aria-label={$t.tourSources.onThisPage}>
      <span class="text-[10px] uppercase tracking-widest text-[#FFD700]/70">
        {$t.tourSources.onThisPage}
      </span>
      {#each SECTIONS as section (section)}
        <a
          href="#{section}"
          class="text-[#FFFFF0]/60 underline underline-offset-2 transition-colors hover:text-[#FFD700]"
        >
          {$t.tourSources.sections[section]}
        </a>
      {/each}
    </nav>
  </header>

  <!-- The index the page is titled after: which chapters the ship is read out of -->
  <details id="chapters" class="tour-disclosure mb-4">
    <summary>
      {$t.tourSources.chapters.title}
    </summary>
    <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/60">
      {$t.tourSources.chapters.help(chapters.length)}
    </p>
    <ul class="mt-3 flex flex-wrap gap-1.5">
      {#each chapters as entry (entry.chapter)}
        <li>
          <button
            type="button"
            onclick={() => {
              query = chapterQuery(entry.chapter)
              evidence = 'all'
            }}
            title={$t.tourSources.chapters.filter(entry.chapter)}
            class="rounded border border-[#333] px-2 py-1 text-xs text-[#FFFFF0]/80 transition-colors hover:border-[#FFD700]/60 hover:text-[#FFD700]"
          >
            {$t.tourSources.chapters.chapter(entry.chapter)}
            <span class="ml-1 text-[10px] text-[#FFFFF0]/45">{entry.count}</span>
          </button>
        </li>
      {/each}
    </ul>
  </details>

  <!-- What the drawings can and cannot support, before the room-by-room list -->
  <details id="method" class="tour-disclosure mb-4">
    <summary>
      {$t.tourSources.method.title}
    </summary>
    <div class="mt-3 space-y-3 text-sm leading-relaxed text-[#FFFFF0]/70">
      <p>{$t.tourSources.method.crossSection}</p>
      <p>{$t.tourSources.method.apartmentPlan}</p>
      <p>{$t.tourSources.method.scale}</p>
      <p>{$t.tourSources.method.doorways}</p>
    </div>
  </details>

  <!-- The debts the method leaves. The order of authority puts the manga first,
       so every place the reconstruction departs from ch. 349 is owed a reason —
       and a departure nobody wrote down is indistinguishable from an oversight.
       Prose rather than a count off the blueprint: what a file leaves out is
       precisely what that file cannot be made to report. -->
  <details id="departures" class="tour-disclosure mb-4">
    <summary>
      {$t.tourSources.departures.title}
    </summary>
    <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/60">
      {$t.tourSources.departures.help}
    </p>
    <ul class="mt-3 space-y-3">
      {#each $t.tourSources.departures.items as departure (departure.drawn)}
        <li class="overflow-hidden rounded-sm border border-[#333]">
          <p class="border-b border-[#333] p-3 text-xs leading-relaxed text-[#FFFFF0]/85">
            <span class="mr-2 text-[10px] uppercase tracking-wider text-[#FFD700]/70">
              {$t.tourSources.departures.drawn}
            </span>
            {departure.drawn}
          </p>
          <p class="p-3 text-xs leading-relaxed text-[#FFFFF0]/70">
            <span class="mr-2 text-[10px] uppercase tracking-wider text-[#FFFFF0]/45">
              {$t.tourSources.departures.kept}
            </span>
            {departure.kept}
          </p>
        </li>
      {/each}
    </ul>
  </details>

  <!-- The room-by-room account -->
  <section id="rooms" class="scroll-mt-4">
    <div class="flex flex-wrap items-end gap-4">
      <label class="min-w-[16rem] flex-1">
        <span class="mb-1 block text-[10px] uppercase tracking-widest text-[#FFD700]/70">
          {$t.tourSources.controls.search}
        </span>
        <input
          type="search"
          bind:value={query}
          placeholder={$t.tourSources.controls.searchPlaceholder}
          class="w-full rounded border border-[#333] bg-transparent px-3 py-1.5 text-sm text-[#FFFFF0] placeholder:text-[#FFFFF0]/30 focus:border-[#FFD700]/60 focus:outline-none"
        />
      </label>

      <fieldset>
        <legend class="mb-1 text-[10px] uppercase tracking-widest text-[#FFD700]/70">
          {$t.tourSources.controls.evidence}
        </legend>
        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            onclick={() => (evidence = 'all')}
            aria-pressed={evidence === 'all'}
            class="rounded border px-2.5 py-1 text-xs transition-colors {evidence === 'all'
              ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#FFD700]'
              : 'border-[#333] text-[#FFFFF0]/70 hover:border-[#FFD700]/50'}"
          >
            {$t.common.all}
          </button>
          {#each PROVENANCE_ORDER as provenance (provenance)}
            <button
              type="button"
              onclick={() => (evidence = provenance)}
              aria-pressed={evidence === provenance}
              class="rounded border px-2.5 py-1 text-xs transition-colors {evidence === provenance
                ? provenanceClass(provenance)
                : 'border-[#333] text-[#FFFFF0]/70 hover:border-[#FFD700]/50'}"
            >
              {provenanceLabel(provenance)}
            </button>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend class="mb-1 text-[10px] uppercase tracking-widest text-[#FFD700]/70">
          {$t.tourSources.controls.groupBy}
        </legend>
        <div class="flex gap-1.5">
          <button
            type="button"
            onclick={() => (grouping = 'source')}
            aria-pressed={grouping === 'source'}
            class="rounded border px-2.5 py-1 text-xs transition-colors {grouping === 'source'
              ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#FFD700]'
              : 'border-[#333] text-[#FFFFF0]/70 hover:border-[#FFD700]/50'}"
          >
            {$t.tourSources.controls.bySource}
          </button>
          <button
            type="button"
            onclick={() => (grouping = 'deck')}
            aria-pressed={grouping === 'deck'}
            class="rounded border px-2.5 py-1 text-xs transition-colors {grouping === 'deck'
              ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#FFD700]'
              : 'border-[#333] text-[#FFFFF0]/70 hover:border-[#FFD700]/50'}"
          >
            {$t.tourSources.controls.byDeck}
          </button>
        </div>
      </fieldset>
    </div>

    <p class="mt-3 text-xs text-[#FFFFF0]/50">
      {$t.common.results(matches.length, ship.blueprint.spaces.length)}
    </p>

    {#if groups.length === 0}
      <p class="mt-6 rounded border border-[#333] p-6 text-center text-sm text-[#FFFFF0]/60">
        {$t.tourSources.noMatch}
      </p>
    {/if}

    <ul class="mt-4 space-y-3">
      {#each groups as group (group.key)}
        <li class="overflow-hidden rounded-sm border border-[#333]">
          <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-[#333] p-3">
            {#if group.provenance}
              <span
                class="rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wider {provenanceClass(
                  group.provenance,
                )}"
              >
                {provenanceLabel(group.provenance)}
              </span>
            {/if}
            <h3 class="flex-1 text-sm font-medium leading-snug text-[#FFFFF0]">{group.label}</h3>
            <span class="text-xs text-[#FFFFF0]/50"
              >{$t.tourSources.spaces(group.spaces.length)}</span
            >
          </div>

          <ul class="divide-y divide-[#222]">
            {#each group.spaces as space (space.id)}
              {@const photo = roomPhoto(space.id)}
              <li class="flex items-center gap-2">
                {#if photo}
                  <a
                    class="ml-3 shrink-0"
                    href={photo}
                    aria-label={french
                      ? `Voir la photo · ${nameOf(space)}`
                      : `View photo · ${nameOf(space)}`}
                  >
                    <img
                      class="rounded-sm"
                      src={photo}
                      width="80"
                      height="45"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                {/if}
                <a
                  href={spaceUrl(space)}
                  title={$t.tourSources.walkThere(nameOf(space))}
                  class="flex min-h-[3.5rem] min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-3 py-2 text-xs transition-colors hover:bg-[#FFD700]/10"
                >
                  <span class="font-medium text-[#FFFFF0]/90">{nameOf(space)}</span>
                  {#if grouping === 'source'}
                    <span class="text-[#FFFFF0]/50">{place(space)}</span>
                  {:else}
                    <span class="flex items-baseline gap-2 text-[#FFFFF0]/50">
                      <span
                        class="shrink-0 rounded border px-1 py-px text-[9px] uppercase {provenanceClass(
                          space.provenance,
                        )}"
                      >
                        {provenanceLabel(space.provenance)}
                      </span>
                      <span>{sourceOf(space)}</span>
                    </span>
                  {/if}
                </a>
              </li>
            {/each}
          </ul>
        </li>
      {/each}
    </ul>
  </section>

  <Annex />
</div>
