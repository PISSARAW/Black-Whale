<script lang="ts">
  import { page } from '$app/stores'
  import { SvelteURL } from 'svelte/reactivity'
  import { goto, pushState, replaceState } from '$app/navigation'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import type { PageData } from './$types'
  import { words } from './copy'
  import { connections, kinds, linked, type Item, type Kind, type Tie } from './model'
  import Board from './Board.svelte'
  import Icon from './Icon.svelte'
  import Crest from './Crest.svelte'
  import Directory from './Directory.svelte'
  import Inspector from './Inspector.svelte'
  import Investigation from './atlas/Investigation.svelte'
  import type { RecordNode } from './atlas/graph'
  import Studio from './studio/Studio.svelte'
  import './workspace.css'

  let { data }: { data: PageData } = $props()
  let width = $state(1280)
  let indexToggle = $state<boolean>()
  let detailToggle = $state<boolean>()
  let copied = $state(false)
  const w = $derived(words[$locale])
  const compact = $derived(width <= 1050)
  const mobile = $derived(width <= 780)
  // SvelteKit keeps page.url at the last full navigation during shallow routing.
  const currentUrl = $derived.by(() => {
    const search = ($page.state as { factionSearch?: string }).factionSearch
    return new SvelteURL(
      search === undefined ? $page.url.href : $page.url.pathname + search,
      $page.url.origin,
    )
  })
  const params = $derived(currentUrl.searchParams)
  let pins = $state.raw<RecordNode[]>([])
  let boardSession = $state(0)
  const fr = $derived($locale === 'fr')
  const studio = $derived(params.get('view') === 'studio')
  const inquiry = $derived(params.get('view') === 'atlas')
  const full = $derived(studio || inquiry)
  const tree = $derived(params.get('view') === 'org')
  const filter = $derived(kinds.find((kind) => kind === params.get('type')) ?? 'all')
  const ties = $derived(
    connections(data.relations.filter((r) => filter === 'all' || r.type === filter)),
  )
  const active = $derived(
    data.factions.find((f) => f.id === params.get('faction')) ??
      data.factions.find((f) => f.id === 'phantom-troupe') ??
      data.factions[0],
  )
  const against = $derived(
    data.factions.find((f) => f.id === params.get('against') && f.id !== active?.id),
  )
  const personal = $derived(active?.members.find((m) => m.id === params.get('person')))
  const direct = $derived(active ? linked(ties, active.id) : [])
  const selected = $derived(direct.find((tie) => tie.id === params.get('tie'))?.id ?? '')
  const indexOpen = $derived(indexToggle ?? !compact)
  const indexLabel = $derived(indexOpen ? w.hideIndex : w.showIndex)
  const infoOpen = $derived(detailToggle ?? (!mobile || !!selected || !!personal))
  const chapterOptions = $derived(
    [...new Set([data.chapter, ...data.chapters])].sort((a, b) => b - a),
  )
  const step = $derived(chapterOptions.indexOf(data.chapter))

  function change(values: Record<string, string | undefined>, replace = false) {
    const url = new SvelteURL(currentUrl)
    resetContext(url, values)
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }
    if (url.href === currentUrl.href) return
    if (values.chapter) {
      void goto(url, { noScroll: true })
      return
    }
    const state = { ...$page.state, factionSearch: url.search }
    if (replace) replaceState(url, state)
    else pushState(url, state)
  }
  function resetContext(url: SvelteURL, values: Record<string, string | undefined>) {
    if ('view' in values || 'local' in values) url.hash = ''
    if ('view' in values || 'chapter' in values || 'register' in values)
      url.searchParams.delete('baseline')
    if ('view' in values || 'chapter' in values) {
      for (const key of ['via', 'omit', 'shared', 'neg', 'since']) url.searchParams.delete(key)
    }
  }
  function investigate(id: string) {
    change({ view: 'atlas', focus: id, to: undefined, scope: undefined, against: undefined })
  }
  function pin(nodes: RecordNode[]) {
    pins = nodes
    change({ view: 'studio', against: undefined })
  }
  function back(group: string, person?: string) {
    detailToggle = true
    change({
      view: undefined,
      faction: group,
      person,
      tie: undefined,
      type: undefined,
      against: undefined,
    })
  }
  function select(id: string, person?: string, tie?: string) {
    if (compact) indexToggle = false
    detailToggle = true
    change({
      faction: id,
      register: undefined,
      against: undefined,
      person,
      tie,
      type: id !== active.id ? undefined : (params.get('type') ?? undefined),
    })
  }
  function choose(item: Item) {
    select(item.faction.id, item.person?.id)
  }
  function detail(tie?: Tie) {
    if (!tie) {
      change({ tie: undefined }, true)
      return
    }
    const id = direct.some((entry) => entry.id === tie.id) ? active.id : tie.from
    select(id, undefined, tie.id)
  }
  function changeFilter(kind: Kind | 'all') {
    change({ type: kind === 'all' ? undefined : kind, tie: undefined })
  }
  function view(org: boolean) {
    change({ view: org ? 'org' : undefined, tie: undefined, person: undefined, against: undefined })
    if (mobile) detailToggle = false
  }
  async function chapter(value: number) {
    const url = new SvelteURL(currentUrl)
    if (value === data.max) url.searchParams.delete('chapter')
    else url.searchParams.set('chapter', String(value))
    if (!tree) url.searchParams.delete('person')
    url.searchParams.delete('tie')
    for (const key of ['focus', 'to', 'scope', 'against', 'via', 'omit', 'shared', 'neg', 'since'])
      url.searchParams.delete(key)
    url.hash = ''
    if (mobile) detailToggle = false
    await goto(url, { noScroll: true, keepFocus: true })
  }
  async function share() {
    const url = new SvelteURL(currentUrl)
    url.searchParams.set('chapter', String(data.chapter))
    if (active) url.searchParams.set('faction', active.id)
    try {
      await navigator.clipboard.writeText(url.href)
      copied = true
      setTimeout(() => (copied = false), 1800)
    } catch {
      window.prompt(w.share, url.href)
    }
  }
  function shortcuts(event: KeyboardEvent) {
    if (full || event.defaultPrevented || document.querySelector('dialog[open]')) return
    if (event.key === 'Escape') {
      if (compact && indexOpen) indexToggle = false
      else if (personal || selected) change({ person: undefined, tie: undefined })
      else detailToggle = false
    }
  }
  $effect(() => {
    indexToggle = !compact
    detailToggle = mobile ? undefined : true
  })
</script>

<svelte:window bind:innerWidth={width} onkeydown={shortcuts} onhashchange={() => boardSession++} />
<Seo
  title={$t.factions.seoTitle}
  description={$t.factions.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.factions.breadcrumb, path: $link('/relationships') },
  ])}
/>

<div class="factions-app">
  <header class="factions-tools">
    <div class="start">
      {#if !full}<button
          class="tool"
          aria-label={indexLabel}
          title={indexLabel}
          aria-expanded={indexOpen}
          onclick={() => (indexToggle = !indexOpen)}><Icon name="index" size={21} /></button
        >
      {/if}
      <h1>{$t.factions.factions}</h1>
    </div>
    <div class="views">
      <button aria-pressed={!tree && !full} onclick={() => view(false)}
        ><Icon name="graph" size={17} />{w.map}</button
      >
      <button
        aria-pressed={inquiry}
        onclick={() => investigate(personal ? 'p:' + personal.id : 'f:' + active?.id)}
        ><Icon name="route" size={17} />{fr ? 'Enquête' : 'Explore'}</button
      >
      <button aria-pressed={studio} onclick={() => change({ view: 'studio', against: undefined })}
        ><Icon name="board" size={17} />{fr ? 'Tableaux' : 'Boards'}</button
      >
      <button aria-pressed={tree} onclick={() => view(true)}
        ><Icon name="tree" size={17} />{w.tree}</button
      >
    </div>
    <div class="end">
      <div class="date">
        <button
          class="tool"
          aria-label={w.previous}
          title={w.previous}
          onclick={() => chapter(chapterOptions[step + 1])}
          disabled={step >= chapterOptions.length - 1}><Icon name="left" size={16} /></button
        >
        <label
          title={data.spoilerLimit !== undefined ? $t.factions.spoilerNotice(data.max) : w.chapter}
        >
          <Icon name="book" size={17} /><span>{$t.common.chapterShort(data.chapter)}</span><Icon
            name="down"
            size={14}
          />
          <select
            aria-label={w.chapter}
            value={data.chapter}
            onchange={(e) => chapter(Number(e.currentTarget.value))}
          >
            {#each chapterOptions as ch (ch)}<option value={ch}>{w.chapter} {ch}</option>{/each}
          </select>
        </label>
        <button
          class="tool"
          aria-label={w.next}
          title={w.next}
          onclick={() => chapter(chapterOptions[step - 1])}
          disabled={step === 0}><Icon name="right" size={16} /></button
        >
      </div>
      {#if !studio}<button class="tool share" aria-label={w.share} title={w.share} onclick={share}
          ><Icon name={copied ? 'check' : 'link'} size={19} /></button
        >
      {/if}
      {#if !full}<button
          class="tool toggle-info"
          aria-label={infoOpen ? w.hideInfo : w.showInfo}
          title={infoOpen ? w.hideInfo : w.showInfo}
          aria-expanded={infoOpen}
          onclick={() => {
            detailToggle = !infoOpen
            if (compact) indexToggle = false
          }}><Icon name="info" size={20} /></button
        >
      {/if}
      {#if copied}<div class="copied" role="status">{w.copied}</div>{/if}
    </div>
  </header>
  {#if studio}
    {#key data.chapter + '/' + boardSession}<Studio
        chapter={data.chapter}
        {pins}
        visit={investigate}
        consumed={() => (pins = [])}
        returnLocal={() => change({ view: 'studio', local: undefined }, true)}
      />{/key}
  {:else if active && inquiry}
    {#key data.chapter}<Investigation
        {data}
        {params}
        {change}
        {back}
        {pin}
        fallback={'f:' + active.id}
      />{/key}
  {:else if active}
    <div class="factions-content" class:with-index={indexOpen} class:with-info={infoOpen}>
      {#if indexOpen}
        {#if compact}<button
            class="veil"
            aria-label={w.hideIndex}
            onclick={() => (indexToggle = false)}
          ></button>{/if}
        <Directory
          factions={data.factions}
          current={active.id}
          {select}
          close={() => (indexToggle = false)}
        />
      {/if}
      <Board
        {active}
        {data}
        {select}
        {against}
        period={{
          start: Number(params.get('baseline')),
          change: (baseline) => change({ baseline }),
        }}
        register={params.get('register') ?? ''}
        changeRegister={(register) => change({ register, against: undefined })}
        compare={(id) => change({ against: id, register: undefined })}
        factions={data.factions}
        {ties}
        {tree}
        chapter={data.chapter}
        {choose}
        {detail}
        {selected}
        person={personal?.id}
        {filter}
        {changeFilter}
        openTree={() => view(true)}
      />
      {#if infoOpen}
        {#if mobile}<button
            class="veil lower"
            aria-label={w.hideInfo}
            onclick={() => (detailToggle = false)}
          ></button>{/if}
        {#key active.id + '/' + (personal?.id ?? '') + '/' + tree}
          <Inspector
            {investigate}
            {data}
            {active}
            person={personal}
            ties={direct}
            {selected}
            {select}
            chooseTie={detail}
            close={() => (detailToggle = false)}
            {tree}
            filtered={filter !== 'all'}
            clearFilter={() => changeFilter('all')}
          />
        {/key}
      {/if}
      {#if mobile}
        <button class="preview-faction" onclick={() => (detailToggle = true)} aria-label={w.detail}>
          <Crest faction={active} size={36} />
          <span
            ><strong>{active.name}</strong><small
              >{$t.factions.factionSummary(active.members.length, direct.length)}</small
            ></span
          >
          <Icon name="right" />
        </button>
      {/if}
    </div>
  {:else}
    <p class="no-factions">{w.noData}</p>
  {/if}
</div>
