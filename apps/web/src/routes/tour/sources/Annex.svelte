<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { deckOf, theShip } from '$lib/tour/blueprint'
  import type { Provenance, Space, Tier } from '@black-whale/scene-kit/tour/types'

  const ship = theShip()

  const REPOSITORY_FILE =
    'https://github.com/PISSARAW/Black-Whale/blob/main/data/ship/blueprint.json'

  const PROVENANCE_ORDER: Provenance[] = ['panel', 'plan', 'map', 'inferred']
  const french = $derived($locale === 'fr')

  const nameOf = (entity: { name: string; nameFr: string }) =>
    french ? entity.nameFr : entity.name
  const sourceOf = (entity: { source: string; sourceFr: string }) =>
    french ? entity.sourceFr : entity.source
  const reasonOf = (entity: { reason: string; reasonFr: string }) =>
    french ? entity.reasonFr : entity.reason

  const tierById = new Map(ship.tiers.map((tier) => [tier.id, tier]))

  function deckOfSpace(space: Space): Tier {
    return deckOf(ship, space.tierId) ?? tierById.get(space.tierId)!
  }

  const provenanceLabel = (provenance: Provenance) => $t.tour.provenance[provenance]

  const provenanceClass = (provenance: Provenance) =>
    ({
      panel: 'border-[#FFD700]/60 bg-[#FFD700]/10 text-[#FFD700]',
      plan: 'border-[#FFFFF0]/30 bg-[#FFFFF0]/5 text-[#FFFFF0]/80',
      map: 'border-[#5f8f6a] bg-[#5f8f6a]/20 text-[#8fd0a0]',
      inferred: 'border-[#2b3a4a] bg-[#2b3a4a]/30 text-[#9dc4e0]',
    })[provenance]
  const levels = $derived(
    ship.tiers.map((tier) => ({
      tier,
      inside: tier.parentSpaceId ? (ship.spaces.get(tier.parentSpaceId) ?? null) : null,
    })),
  )

  const furnished = new Set(ship.structures.map((solid) => solid.spaceId))

  const unfurnished = $derived.by(() => {
    const collected: Record<
      string,
      { key: string; label: string; provenance: Provenance; spaces: Space[] }
    > = {}
    for (const space of ship.blueprint.spaces) {
      if (space.provenance === 'inferred' || furnished.has(space.id)) continue
      const existing = collected[space.source]
      if (existing) existing.spaces.push(space)
      else {
        collected[space.source] = {
          key: space.source,
          label: sourceOf(space),
          provenance: space.provenance,
          spaces: [space],
        }
      }
    }
    return Object.values(collected).sort(
      (a, b) =>
        PROVENANCE_ORDER.indexOf(a.provenance) - PROVENANCE_ORDER.indexOf(b.provenance) ||
        b.spaces.length - a.spaces.length,
    )
  })

  const unfurnishedCount = $derived(
    unfurnished.reduce((total, entry) => total + entry.spaces.length, 0),
  )
  const verticalLinks = $derived(
    ship.links.map((connection) => {
      const from = ship.spaces.get(connection.from)
      const to = ship.spaces.get(connection.to)
      return {
        connection,
        fromLabel: from ? nameOf(from) : connection.from,
        toLabel: to ? nameOf(to) : connection.to,
        fromDeck: from ? nameOf(deckOfSpace(from)) : '',
        toDeck: to ? nameOf(deckOfSpace(to)) : '',
      }
    }),
  )

  const solids = $derived.by(() => {
    const collected: Record<
      string,
      | { key: string; label: string; provenance: Provenance; rooms: Set<string>; count: number }
      | undefined
    > = {}

    for (const structure of ship.structures) {
      const room = ship.spaces.get(structure.spaceId)
      const existing = collected[structure.source]
      if (existing) {
        existing.count += 1
        if (room) existing.rooms.add(nameOf(room))
        continue
      }
      collected[structure.source] = {
        key: structure.source,
        label: sourceOf(structure),
        provenance: structure.provenance,
        rooms: new Set(room ? [nameOf(room)] : []),
        count: 1,
      }
    }

    return Object.values(collected)
      .filter((entry) => entry !== undefined)
      .sort(
        (a, b) =>
          PROVENANCE_ORDER.indexOf(a.provenance) - PROVENANCE_ORDER.indexOf(b.provenance) ||
          b.count - a.count,
      )
  })

  function byReason(entries: Array<{ reason: string; reasonFr: string }>) {
    const counted: Record<string, { key: string; label: string; count: number } | undefined> = {}
    for (const entry of entries) {
      const existing = counted[entry.reason]
      if (existing) existing.count += 1
      else counted[entry.reason] = { key: entry.reason, label: reasonOf(entry), count: 1 }
    }
    return Object.values(counted)
      .filter((entry) => entry !== undefined)
      .sort((a, b) => b.count - a.count)
  }

  const sealReasons = $derived(byReason(ship.seals))
  const doorReasons = $derived(byReason(ship.doors))

  const spaceUrl = (space: Space) => `${$link('/tour')}?space=${space.id}`
</script>

<!-- The levels themselves. These were the only claims in the blueprint the
       page did not publish, and they are the ones everything else rests on: a
       room is on a deck because one cross-section says so. -->
<section id="levels" class="mt-10 scroll-mt-4">
  <h2 class="text-xs uppercase tracking-widest text-[#FFD700]/70">
    {$t.tourSources.levels.title}
  </h2>
  <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/60">
    {$t.tourSources.levels.help(ship.decks.length, ship.tiers.length - ship.decks.length)}
  </p>
  <ul class="mt-3 divide-y divide-[#222] rounded-sm border border-[#333]">
    {#each levels as entry (entry.tier.id)}
      <li class="flex flex-wrap items-baseline gap-x-3 gap-y-1 p-3 text-xs">
        <span
          class="shrink-0 rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wider {provenanceClass(
            entry.tier.provenance,
          )}"
        >
          {provenanceLabel(entry.tier.provenance)}
        </span>
        <span class="font-medium text-[#FFFFF0]/90">{nameOf(entry.tier)}</span>
        {#if entry.inside}
          <a
            href={spaceUrl(entry.inside)}
            class="text-[#FFFFF0]/45 underline underline-offset-2 transition-colors hover:text-[#FFD700]"
          >
            {$t.tourSources.insideOf(nameOf(entry.inside))}
          </a>
        {/if}
        <span class="flex-1 text-right text-[#FFFFF0]/50">{sourceOf(entry.tier)}</span>
      </li>
    {/each}
  </ul>
</section>

<!-- What a panel shows standing in a room is a claim like any other -->
{#if solids.length}
  <section id="solids" class="mt-10 scroll-mt-4">
    <h2 class="text-xs uppercase tracking-widest text-[#FFD700]/70">
      {$t.tourSources.structures.title}
    </h2>
    <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/60">
      {$t.tourSources.structures.help}
    </p>
    <ul class="mt-3 divide-y divide-[#222] rounded-sm border border-[#333]">
      {#each solids as entry (entry.key)}
        <li class="flex flex-wrap items-baseline gap-x-3 gap-y-1 p-3 text-xs">
          <span
            class="shrink-0 rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wider {provenanceClass(
              entry.provenance,
            )}"
          >
            {$t.tourSources.structures.count(entry.count)}
          </span>
          <span class="flex-1 text-[#FFFFF0]/90">{entry.label}</span>
          <span class="text-[#FFFFF0]/50">
            {$t.tourSources.structures.standingIn([...entry.rooms].join(', '))}
          </span>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<!-- The other half of the same doctrine: rooms whose walls are attested and
       whose contents are not are left bare. The only fair objection to the
       tour is that its rooms are empty, and this is the answer to it. -->
<section id="unfurnished" class="mt-10 scroll-mt-4">
  <h2 class="text-xs uppercase tracking-widest text-[#FFD700]/70">
    {$t.tourSources.unfurnished.title}
  </h2>
  <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/60">
    {$t.tourSources.unfurnished.help(unfurnishedCount)}
  </p>
  <ul class="mt-3 space-y-3">
    {#each unfurnished as entry (entry.key)}
      <li class="overflow-hidden rounded-sm border border-[#333]">
        <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-[#333] p-3">
          <span
            class="shrink-0 rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wider {provenanceClass(
              entry.provenance,
            )}"
          >
            {provenanceLabel(entry.provenance)}
          </span>
          <h3 class="flex-1 text-sm font-medium leading-snug text-[#FFFFF0]">{entry.label}</h3>
          <span class="text-xs text-[#FFFFF0]/50">
            {$t.tourSources.unfurnished.bare(entry.spaces.length)}
          </span>
        </div>
        <ul class="flex flex-wrap gap-x-3 gap-y-1 p-3 text-xs">
          {#each entry.spaces as space (space.id)}
            <li>
              <a
                href={spaceUrl(space)}
                title={$t.tourSources.walkThere(nameOf(space))}
                class="text-[#FFFFF0]/70 underline underline-offset-2 transition-colors hover:text-[#FFD700]"
              >
                {nameOf(space)}
              </a>
            </li>
          {/each}
        </ul>
      </li>
    {/each}
  </ul>
</section>

<!-- The joins, the blind walls and the hand-placed doors: claims too -->
<section id="joins" class="mt-10 scroll-mt-4">
  <h2 class="text-xs uppercase tracking-widest text-[#FFD700]/70">
    {$t.tourSources.links.title}
  </h2>
  <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/60">
    {$t.tourSources.links.help}
  </p>
  <ul class="mt-3 divide-y divide-[#222] rounded-sm border border-[#333]">
    {#each verticalLinks as entry (entry.connection)}
      <li class="flex flex-wrap items-baseline gap-x-3 gap-y-1 p-3 text-xs">
        <span
          class="shrink-0 rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wider {provenanceClass(
            entry.connection.provenance,
          )}"
        >
          {$t.tourSources.links[entry.connection.kind]}
        </span>
        <span class="text-[#FFFFF0]/90">
          {entry.fromLabel} <span class="text-[#FFD700]/70">→</span>
          {entry.toLabel}
        </span>
        <span class="flex-1 text-right text-[#FFFFF0]/50">
          {sourceOf(entry.connection)}
        </span>
      </li>
    {/each}
  </ul>
</section>

<div id="walls" class="mt-10 grid scroll-mt-4 gap-6 sm:grid-cols-2">
  <section>
    <h2 class="text-xs uppercase tracking-widest text-[#FFD700]/70">
      {$t.tourSources.seals.title}
    </h2>
    <p class="mt-2 text-sm leading-relaxed text-[#FFFFF0]/60">{$t.tourSources.seals.help}</p>
    <ul class="mt-3 space-y-2">
      {#each sealReasons as reason (reason.key)}
        <li class="rounded border border-[#333] p-3 text-xs text-[#FFFFF0]/80">
          <p>{reason.label}</p>
          <p class="mt-1 text-[#FFFFF0]/45">{$t.tourSources.doors.walls(reason.count)}</p>
        </li>
      {/each}
    </ul>
  </section>

  <section>
    <h2 class="text-xs uppercase tracking-widest text-[#FFD700]/70">
      {$t.tourSources.doors.title}
    </h2>
    <p class="mt-2 text-sm leading-relaxed text-[#FFFFF0]/60">{$t.tourSources.doors.help}</p>
    <ul class="mt-3 space-y-2">
      {#each doorReasons as reason (reason.key)}
        <li class="rounded border border-[#333] p-3 text-xs text-[#FFFFF0]/80">
          <p>{reason.label}</p>
          <p class="mt-1 text-[#FFFFF0]/45">{$t.tourSources.doors.walls(reason.count)}</p>
        </li>
      {/each}
    </ul>
  </section>
</div>

<section class="mt-10 rounded-sm border border-[#333] p-4 sm:p-5">
  <h2 class="text-xs uppercase tracking-widest text-[#FFD700]/70">{$t.tourSources.data.title}</h2>
  <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/70">
    {$t.tourSources.data.help}
  </p>
  <p class="mt-3 flex flex-wrap gap-3 text-xs">
    <a
      class="rounded border border-[#FFD700]/50 px-2.5 py-1 text-[#FFD700] transition-colors hover:bg-[#FFD700]/10"
      href={REPOSITORY_FILE}
      rel="noreferrer"
      target="_blank"
    >
      {$t.tourSources.data.file}
    </a>
    <a
      class="rounded border border-[#333] px-2.5 py-1 text-[#FFFFF0]/80 transition-colors hover:border-[#FFD700]/50"
      href={$link('/tour')}
    >
      {$t.tourSources.data.walkIt}
    </a>
  </p>
</section>
