<script lang="ts">
  import { page } from '$app/stores'
  import type { PageData } from './$types'
  import AssertionSources from '$lib/components/perspective/AssertionSources.svelte'
  import PerspectiveDifference from '$lib/components/perspective/PerspectiveDifference.svelte'
  import CompareTierMap from '$lib/components/perspective/CompareTierMap.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { displayName, eventTitle } from '$lib/utils/displayNames'
  import { link, locale, t } from '$lib/i18n'

  let { data }: { data: PageData } = $props()

  import { createComparison } from './comparison.svelte'
  const vm = createComparison({
    get data() {
      return data
    },
    get url() {
      return $page.url
    },
    get locale() {
      return $locale
    },
    get messages() {
      return $t
    },
  })
</script>

<Seo
  title={$t.compare.seoTitle}
  description={$t.compare.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.compare.breadcrumb, path: $link('/compare') },
  ])}
/>

<div class="compare-page">
  <header class="compare-hero">
    <div class="hero-copy">
      <h1>{$t.compare.titleLine1} {$t.compare.titleLine2}</h1>
      <p>{$t.compare.intro}</p>
    </div>
    <dl class="hero-metrics">
      <div>
        <dt>{$t.compare.activeEvent}</dt>
        <dd>{$t.characterDetail.chapterUpper(vm.eventLabel?.chapter.number ?? '—')}</dd>
      </div>
      <div>
        <dt>{$t.compare.detectedGaps}</dt>
        <dd>{vm.differences.length}</dd>
      </div>
      <div>
        <dt>{$t.compare.subjectsInView}</dt>
        <dd>{vm.entitiesInView.length}</dd>
      </div>
    </dl>
    <div class="truth-control">
      <button
        type="button"
        class:active={vm.compareCanonical}
        onclick={() => {
          if (vm.canonicalBlockedBySpoiler) return
          vm.compareCanonical = !vm.compareCanonical
          vm.syncState(true)
        }}
      >
        {vm.compareCanonical ? $t.compare.hideCanonical : $t.compare.showCanonical}
      </button>
      {#if vm.compareCanonical}
        <p class="text-xs text-amber-200/80 border border-amber-300/40 rounded px-3 py-2">
          {$t.compare.canonicalWarning}
        </p>
      {/if}
      {#if vm.canonicalBlockedBySpoiler}
        <p class="text-xs text-red-200 border border-red-400/40 rounded px-3 py-2">
          {$t.compare.canonicalBlocked}
        </p>
      {/if}
      <nav aria-label={$t.compare.relatedViews}>
        <a href={$link('/perspectives')}>{$t.compare.perspectiveSetup}</a><a href={$link('/ship')}
          >{$t.compare.returnToMap}</a
        >
      </nav>
    </div>
  </header>

  <section class="control-panel primary-controls">
    <label class="grid gap-1 lg:col-span-1">
      <span class="text-xs uppercase tracking-wider text-slate-400">{$t.compare.event}</span>
      <select
        bind:value={vm.selectedEventId}
        onchange={vm.submitFetch}
        class="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
      >
        {#each data.events as event (event.id)}
          <option value={event.id}
            >{$t.compare.eventOption(
              event.chapter.number,
              eventTitle(event.title, $locale),
            )}</option
          >
        {/each}
      </select>
    </label>

    <label class="grid gap-1 lg:col-span-1">
      <span class="text-xs uppercase tracking-wider text-slate-400">{$t.compare.perspectiveA}</span>
      <select
        bind:value={vm.selectedLeft}
        onchange={vm.submitFetch}
        class="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
      >
        {#each data.characters as char (char.id)}
          <option value={char.id}>{displayName(char.canonicalName, $locale)}</option>
        {/each}
      </select>
    </label>

    <label class="grid gap-1 lg:col-span-1">
      <span class="text-xs uppercase tracking-wider text-slate-400">{$t.compare.perspectiveB}</span>
      <select
        bind:value={vm.selectedRight}
        onchange={vm.submitFetch}
        class="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
      >
        {#each data.characters as char (char.id)}
          {#if char.id !== vm.selectedLeft}
            <option value={char.id}>{displayName(char.canonicalName, $locale)}</option>
          {/if}
        {/each}
      </select>
    </label>

    <button
      type="button"
      class="bw-panel px-4 py-3 text-sm hover:bg-slate-800 lg:col-span-1"
      onclick={() => {
        vm.differencesOnly = !vm.differencesOnly
        vm.syncState(true)
      }}
    >
      {vm.differencesOnly ? $t.compare.viewSynchronized : $t.compare.differencesOnly}
    </button>
  </section>

  <section class="control-panel sync-controls">
    <label class="grid gap-1">
      <span class="text-xs uppercase tracking-wider text-slate-400"
        >{$t.compare.synchronizedZoom}</span
      >
      <input
        type="range"
        min="1"
        max="5"
        step="1"
        bind:value={vm.zoom}
        oninput={() => vm.syncState(true)}
      />
    </label>

    <label class="grid gap-1">
      <span class="text-xs uppercase tracking-wider text-slate-400"
        >{$t.compare.synchronizedTier}</span
      >
      <select
        bind:value={vm.tier}
        onchange={() => {
          vm.zone = ''
          vm.syncState(true)
        }}
        class="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
      >
        {#each vm.tiers as tierOption (tierOption)}
          <option value={tierOption}>{tierOption.toUpperCase()}</option>
        {/each}
      </select>
    </label>

    <label class="grid gap-1 lg:col-span-2">
      <span class="text-xs uppercase tracking-wider text-slate-400"
        >{$t.compare.synchronizedZone}</span
      >
      <select
        bind:value={vm.zone}
        onchange={() => vm.syncState(true)}
        class="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
      >
        <option value="">{$t.compare.allZonesInTier}</option>
        {#each vm.zonesInTier as location (location.id)}
          <option value={location.slug}>{location.name}</option>
        {/each}
      </select>
    </label>

    <p class="event-readout">
      {vm.eventLabel
        ? $t.compare.eventReadout(
            vm.eventLabel.chapter.number,
            eventTitle(vm.eventLabel.title, $locale),
          )
        : $t.compare.noEventSelected}
    </p>
  </section>

  <div class="comparison-title" aria-label={$t.compare.activeComparison}>
    <div><span>A</span><strong>{vm.getCharacterName(vm.selectedLeft)}</strong></div>
    <i>{$t.compare.versus}</i>
    <div><span>B</span><strong>{vm.getCharacterName(vm.selectedRight)}</strong></div>
  </div>

  {#if !vm.differencesOnly}
    <section class={`comparison-grid ${vm.compareCanonical ? 'with-canon' : ''}`}>
      <article class="comparison-column side-a">
        <h2 class="text-sm uppercase tracking-widest text-slate-400 mb-2">
          {$t.compare.columnA(vm.getCharacterName(vm.selectedLeft))}
        </h2>
        <p class="text-xs text-slate-400 mb-3">
          {$t.compare.scopeReadout(vm.zoom, vm.tier, vm.zone || $t.compare.allZones)}
        </p>
        <ul class="space-y-1 max-h-48 overflow-y-auto pr-1">
          {#each vm.entitiesInView as entity (entity.id)}
            <li>
              <button
                type="button"
                class={`w-full text-left text-sm rounded border px-2 py-1 ${vm.selectedSubject === entity.subjectId ? 'border-emerald-300 bg-emerald-300/10' : 'border-slate-700'}`}
                onclick={() => vm.selectEntity(entity.subjectId)}
              >
                {entity.name} · {entity.locationName}
              </button>
            </li>
          {/each}
        </ul>

        <CompareTierMap
          title={$t.compare.mapTitleA(vm.tier.toUpperCase())}
          tier={vm.tier}
          zoom={vm.zoom}
          focusX={vm.focusMarker.x}
          focusY={vm.focusMarker.y}
          snapKey={vm.snapKey}
          markers={vm.leftMapMarkers}
          onSelect={vm.selectEntity}
        />

        <div class="mt-4 space-y-2">
          {#each vm.perspectiveRows(data.leftPerspective) as row (row.id)}
            <div class="text-xs border border-slate-700 rounded px-2 py-2">
              <span class="uppercase tracking-wider text-slate-400">{row.type}</span>
              <p class="text-slate-100 mt-1">{row.key}: {row.value}</p>
              <AssertionSources evidence={row.evidence} />
            </div>
          {/each}
        </div>
      </article>

      <article class="comparison-column side-b">
        <h2 class="text-sm uppercase tracking-widest text-slate-400 mb-2">
          {$t.compare.columnB(vm.getCharacterName(vm.selectedRight))}
        </h2>
        <p class="text-xs text-slate-400 mb-3">{$t.compare.syncedWithA}</p>
        <ul class="space-y-1 max-h-48 overflow-y-auto pr-1">
          {#each vm.entitiesInView as entity (entity.id)}
            <li>
              <button
                type="button"
                class={`w-full text-left text-sm rounded border px-2 py-1 ${vm.selectedSubject === entity.subjectId ? 'border-emerald-300 bg-emerald-300/10' : 'border-slate-700'}`}
                onclick={() => vm.selectEntity(entity.subjectId)}
              >
                {entity.name} · {entity.locationName}
              </button>
            </li>
          {/each}
        </ul>

        <CompareTierMap
          title={$t.compare.mapTitleB(vm.tier.toUpperCase())}
          tier={vm.tier}
          zoom={vm.zoom}
          focusX={vm.focusMarker.x}
          focusY={vm.focusMarker.y}
          snapKey={vm.snapKey}
          markers={vm.rightMapMarkers}
          onSelect={vm.selectEntity}
        />

        <div class="mt-4 space-y-2">
          {#each vm.perspectiveRows(data.rightPerspective) as row (row.id)}
            <div class="text-xs border border-slate-700 rounded px-2 py-2">
              <span class="uppercase tracking-wider text-slate-400">{row.type}</span>
              <p class="text-slate-100 mt-1">{row.key}: {row.value}</p>
              <AssertionSources evidence={row.evidence} />
            </div>
          {/each}
        </div>
      </article>

      {#if vm.compareCanonical}
        <article class="comparison-column canonical-column">
          <h2 class="text-sm uppercase tracking-widest text-slate-400 mb-2">
            {$t.compare.readerTruthTitle}
          </h2>
          <p class="text-xs text-slate-400 mb-3">
            {$t.compare.spoilerLimit(data.spoilerLimit ?? $t.compare.unlimited)}
          </p>

          <CompareTierMap
            title={$t.compare.mapTitleReader(vm.tier.toUpperCase())}
            tier={vm.tier}
            zoom={vm.zoom}
            focusX={vm.focusMarker.x}
            focusY={vm.focusMarker.y}
            snapKey={vm.snapKey}
            markers={vm.readerMapMarkers}
            onSelect={vm.selectEntity}
          />

          <div class="mt-4 space-y-2">
            {#each vm.canonicalRows as row, rowIndex (rowIndex)}
              <div class="text-xs border border-slate-700 rounded px-2 py-2">
                <span class="uppercase tracking-wider text-slate-400">{row.type}</span>
                <p class="text-slate-100 mt-1">{row.key}: {row.value}</p>
              </div>
            {/each}
            {#if vm.canonicalRows.length === 0}
              <p class="text-xs text-slate-400">{$t.compare.noCanonicalInfo}</p>
            {/if}
          </div>
        </article>
      {/if}
    </section>
  {/if}

  {#if vm.differencesOnly}
    <section class="difference-mobile md:hidden">
      <h2 class="text-sm uppercase tracking-widest text-slate-400 mb-3">
        {$t.compare.differencesMobile}
      </h2>
      <div class="space-y-2">
        {#each vm.filteredDifferences as diff, diffIndex (diffIndex)}
          <article class="border border-slate-700 rounded p-3">
            <p class="text-xs uppercase tracking-wider text-slate-400">{diff.dimension}</p>
            <p class="text-sm text-slate-100 mt-1">{diff.subjectId}</p>
            <p class="text-xs text-slate-300 mt-2">
              {vm.getCharacterName(vm.selectedLeft)}: {vm.formatValue(diff.leftValue)}
            </p>
            <p class="text-xs text-slate-300">
              {vm.getCharacterName(vm.selectedRight)}: {vm.formatValue(diff.rightValue)}
            </p>
          </article>
        {/each}
      </div>
    </section>
  {/if}

  <section
    class="difference-panel"
    class:hidden={vm.differencesOnly && vm.filteredDifferences.length > 0}
  >
    <div class="flex flex-wrap gap-2 mb-4">
      {#each vm.filters as filter (filter.id)}
        <button
          type="button"
          class={`px-3 py-1 text-xs border rounded ${vm.activeFilter === filter.id ? 'border-emerald-300 bg-emerald-300/10' : 'border-slate-700'}`}
          onclick={() => (vm.activeFilter = filter.id)}
        >
          {filter.label}
        </button>
      {/each}
    </div>

    <div class="grid gap-3">
      {#each vm.filteredDifferences as diff, diffIndex (diffIndex)}
        <PerspectiveDifference
          title={`${diff.subjectId} · ${diff.predicate ?? diff.dimension}${diff.differenceType === 'CONFIDENCE_GAP' ? ` · ${$t.compare.confidenceGap}` : ''}`}
          leftLabel={vm.getCharacterName(vm.selectedLeft)}
          leftValue={vm.formatValue(diff.leftValue)}
          rightLabel={vm.getCharacterName(vm.selectedRight)}
          rightValue={vm.formatValue(diff.rightValue)}
          code={vm.pickCode(diff)}
        />
      {/each}

      {#if vm.filteredDifferences.length === 0}
        <p class="text-sm text-slate-400">{$t.compare.noDifferencesForFilter}</p>
      {/if}
    </div>
  </section>
</div>

<style lang="postcss">
  @import './page.css';
</style>
