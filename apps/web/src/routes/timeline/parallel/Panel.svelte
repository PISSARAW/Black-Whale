<script lang="ts">
  import { link } from '$lib/i18n'
  import { tick } from 'svelte'
  import { foldSearch } from '@black-whale/archive/search/text'
  import { facets, kinds, modes, moment, type Mode, type Kind, type Edge, type Shot } from './score'
  import type { Desk } from './desk.svelte'
  import Portrait from '../../theories/workspace/Portrait.svelte'
  import Icon from '../../theories/workspace/Icon.svelte'
  let { desk }: { desk: Desk } = $props()
  let dialog = $state<HTMLDialogElement>()
  let search = $state('')
  let under = $state(false)
  const fr = $derived(desk.fr),
    e = $derived(desk.active)
  const headers = {
    modes: ['Mode de lecture', 'View'],
    tracks: ['Pistes visibles', 'Visible tracks'],
    filters: ['Filtres', 'Filters'],
    links: ['Croisements et conséquences', 'Intersections and consequences'],
    detail: ['Scène', 'Scene'],
  }
  const title = $derived(desk.panel ? headers[desk.panel][desk.lang] : '')
  const related = $derived(desk.data.cases.filter((f) => e && f.events.includes(e.id)))
  const choices = $derived(
    desk.catalog.filter((l) => foldSearch(l.label).includes(foldSearch(search))),
  )
  const shown = $derived(desk.data.edges.filter((e) => e.kind === (under ? 'cause' : 'cross')))
  function follow(a: Shot, edge: Edge) {
    desk.go(a)
    if (edge.kind === 'cause') desk.edgeFocus = edge.from
  }
  function compare(id: string) {
    desk.changeMode('people')
    if (!desk.selected.includes(id)) desk.select(id)
    if (e) desk.id = e.id
    desk.open('tracks')
  }
  $effect(() => {
    const panel = desk.panel
    if (!panel) {
      dialog?.close()
      return
    }
    search = ''
    under = false
    if (dialog && !dialog.open) dialog.showModal()
    void tick().then(() => dialog?.querySelector('.contents')?.scrollTo(0, 0))
  })
</script>

{#snippet item(s: Shot)}
  <span class="statement"><small>Ch. {s.number}</small>{s.name}</span>
{/snippet}
<dialog
  class="drawer"
  bind:this={dialog}
  aria-label={title}
  oncancel={() => (desk.panel = undefined)}
  onclick={(ev) => {
    if (ev.target === dialog) desk.panel = undefined
  }}
>
  <div class="sheet">
    <div class="sheet-title">
      <h2>{title}</h2>
      <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => (desk.panel = undefined)}
        ><Icon name="close" /></button
      >
    </div>
    <div class="contents">
      {#if desk.panel === 'modes'}
        {#each Object.entries(modes) as [id, names] (id)}
          <button
            class="option"
            aria-pressed={desk.mode === id}
            onclick={() => desk.changeMode(id as Mode)}
            disabled={(id === 'cross' || id === 'cause') &&
              !desk.data.edges.some((a) => a.kind === id)}
          >
            {names[desk.lang]}{#if desk.mode === id}<Icon name="check" />{:else}<Icon
                name="right"
              />{/if}
          </button>
        {/each}
      {:else if desk.panel === 'tracks'}
        <div class="tabs">
          {#each ['stories', 'people', 'decks'] as mode (mode)}
            <button
              aria-pressed={desk.mode === mode}
              onclick={() => {
                desk.changeMode(mode as Mode)
                desk.panel = 'tracks'
              }}>{modes[mode as Mode][desk.lang]}</button
            >
          {/each}
        </div>
        {#if desk.catalog.length > 12}<input
            type="search"
            aria-label={fr ? 'Chercher une piste' : 'Find track'}
            placeholder={fr ? 'Chercher une piste' : 'Find track'}
            bind:value={search}
          />{/if}
        <div class="selection">
          <button
            onclick={() => {
              desk.selected = desk.catalog.map((t) => t.id)
              desk.solo = ''
              desk.stop()
            }}>{fr ? 'Tout afficher' : 'Show all'}</button
          >
          <button onclick={() => desk.reset()}
            >{fr ? 'Sélection initiale' : 'Original selection'}</button
          >
        </div>
        {#each choices as lane (lane.id)}
          {@const checked = desk.selected.includes(lane.id)}
          <button
            class="option"
            aria-pressed={checked}
            disabled={checked && desk.selected.length === 1}
            onclick={() => desk.select(lane.id)}
          >
            {#if lane.actor}<Portrait actor={lane.actor} size={31} />{:else}<Icon
                name="ship"
              />{/if}
            <span>{lane.label}</span>{#if checked}<Icon name="check" />{:else}<b>+</b>{/if}
          </button>
        {/each}
      {:else if desk.panel === 'filters'}
        {#each Object.entries(kinds) as [kind, words] (kind)}
          {@const entries = facets(desk.data.scenes, kind as Kind)}
          <label class="picker"
            >{words[desk.lang]}
            <select
              value={desk.filters.find((s) => s.startsWith(kind + ':')) ?? ''}
              onchange={(ev) => desk.filter(kind as Kind, ev.currentTarget.value)}
            >
              <option value="">{fr ? 'Tout' : 'All'}</option>
              {#each entries as tag (tag.id)}<option value={tag.id}>{tag.name}</option>{/each}
            </select>
          </label>
        {/each}
        <p>
          {desk.items.length}
          {fr
            ? desk.items.length > 1
              ? 'scènes sur les pistes visibles'
              : 'scène sur les pistes visibles'
            : desk.items.length === 1
              ? 'scene on visible tracks'
              : 'scenes on visible tracks'}
        </p>
        <button
          class="option"
          onclick={() => {
            desk.filters = []
            desk.stop()
          }}>{fr ? 'Effacer les filtres' : 'Clear filters'}<Icon name="close" /></button
        >
      {:else if desk.panel === 'links'}
        <div class="tabs">
          <button aria-pressed={!under} onclick={() => (under = false)}
            >{modes.cross[desk.lang]}</button
          >
          <button aria-pressed={under} onclick={() => (under = true)}
            >{modes.cause[desk.lang]}</button
          >
        </div>
        {#each shown as edge (edge.from + edge.to)}
          <button class="pair" onclick={() => desk.edge(edge)}>
            {@render item(desk.byId.get(edge.from)!)}<i>{under ? '↓' : '↕'}</i>{@render item(
              desk.byId.get(edge.to)!,
            )}
            {#if edge.reason}<p>{edge.reason}</p>{/if}
          </button>
        {:else}<p>
            {fr ? 'Aucun croisement documenté à ce chapitre.' : 'No documented intersection yet.'}
          </p>{/each}
      {:else if desk.panel === 'detail' && e}
        <small>Ch. {e.number} {moment(e, fr)}</small>
        <h3>{e.name}</h3>
        {#if e.issue !== e.number}<p>
            {fr ? 'Révélation au chapitre' : 'Revealed in chapter'}
            {e.issue}.
          </p>{/if}
        <p>{e.body}</p>
        {#if e.time.approx || e.time.community}<small
            >{e.time.approx
              ? fr
                ? 'Datation estimée'
                : 'Estimated date'
              : fr
                ? 'Datation'
                : 'Date'}{e.time.community
              ? fr
                ? ' · source communautaire'
                : ' · community source'
              : ''}</small
          >{/if}
        <div class="people">
          {#each e.people as p (p.id)}
            <button onclick={() => compare('actor:' + p.id)}
              ><Portrait actor={p.id} size={28} />{p.name}</button
            >
          {/each}
        </div>
        <div class="resources">
          <a href={$link(e.href)}>Source ↗</a>
          <a href={$link('/war?chapter=' + desk.data.chapter + '&entry=' + e.id)}
            >{fr ? 'Journal de bord' : 'Ship’s log'} ↗</a
          >
          <a href={$link('/war/who-knows-what?chapter=' + desk.data.chapter)}
            >{fr ? 'Qui sait quoi ?' : 'Who knows what?'} ↗</a
          >
          {#if e.number >= 358}<a href={$link(e.ship)}>Ship ↗</a>{/if}
        </div>
        {#each desk.related as edge (edge.from + edge.to)}
          {@const before = edge.to === e.id}
          {@const other = desk.byId.get(before ? edge.from : edge.to)!}
          <button class="pair" onclick={() => follow(other, edge)}>
            <strong
              >{edge.kind === 'cross'
                ? fr
                  ? 'Croisement documenté'
                  : 'Documented intersection'
                : before
                  ? fr
                    ? 'Cause'
                    : 'Cause'
                  : fr
                    ? 'Conséquence'
                    : 'Consequence'}</strong
            >
            {@render item(other)}
            {#if edge.reason}<p>{edge.reason}</p>{/if}
          </button>
        {/each}
        {#if desk.simultaneous.length}
          <h4>{fr ? 'Même heure indiquée' : 'Same recorded time'}</h4>
          {#each desk.simultaneous as other (other.id)}<button
              class="pair"
              onclick={() => desk.go(other)}>{@render item(other)}</button
            >{/each}
        {/if}
        {#each related as file (file.key)}
          <h4>{fr ? 'Hypothèse' : 'Hypothesis'}</h4>
          <a href={$link('/war/mysteries?chapter=' + desk.data.chapter + '&case=' + file.key)}
            >{file.question} ↗</a
          >
          <p>{file.hypothesis}</p>
        {/each}
      {/if}
    </div>
    {#if desk.panel === 'tracks' || desk.panel === 'filters'}<button
        class="apply"
        onclick={() => (desk.panel = undefined)}
        >{fr ? 'Afficher' : 'Show'} · {desk.items.length}</button
      >{/if}
  </div>
</dialog>
