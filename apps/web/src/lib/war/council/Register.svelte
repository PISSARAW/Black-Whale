<script lang="ts">
  import { link } from '$lib/i18n'
  import { warPages } from '../pages'
  import {
    byQueen,
    matches,
    politicalLinks,
    rankTitle,
    shortName,
    type Layer,
    type Prince,
    type Royal,
    type View,
  } from './model'
  import Emblem from './Emblem.svelte'
  import Portrait from './Portrait.svelte'
  let {
    princes,
    person,
    filtered,
    fr,
    chapter,
    max,
    suffix,
    hasRooms,
    view,
    select,
    jump,
    destination,
    changeView,
    query = $bindable(),
  }: {
    princes: Prince[]
    person: Royal | undefined
    filtered: Prince[]
    fr: boolean
    chapter: number
    max: number
    suffix: string
    hasRooms: boolean
    view: View
    select: (member: Royal) => void
    jump: (member: Prince, layer: Layer | null) => void
    destination: (key: View) => string
    changeView: () => void
    query: string
  } = $props()
  const views = [
    ['succession', 'portraits', 'Succession', 'Succession'],
    ['queens', 'tree', 'Par reine', 'By queen'],
    ['ties', 'seal', 'Liens politiques', 'Political ties'],
  ] as const
  const families = $derived(byQueen(princes))
  const houses = $derived(
    families.filter(
      (house) => matches(house.queen, query) || house.children.some((p) => matches(p, query)),
    ),
  )
  const ties = $derived(politicalLinks(princes, query))
  const rows = $derived(view === 'queens' ? houses : view === 'ties' ? ties : filtered)
  function primary(e: MouseEvent) {
    return !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && e.button === 0
  }
  function inspect(e: MouseEvent, member: Royal) {
    if (!primary(e)) return
    e.preventDefault()
    select(member)
  }
</script>

{#snippet nameLink(member: Royal)}
  <a
    class="person-link"
    href={$link('/characters/' + member.id + suffix)}
    onclick={(e) => inspect(e, member)}
    aria-current={member.id === person?.id ? 'true' : undefined}
    aria-controls="royal-ledger">{shortName(member)}</a
  >
{/snippet}
{#snippet onPlan(member: Prince, layer: Layer | null)}
  {#if hasRooms}
    <a
      class="jump"
      href={destination('plan')}
      aria-label={(fr ? 'Voir sur le plan, ' : 'Show on plan, ') + shortName(member)}
      onclick={(e) => {
        if (primary(e)) jump(member, layer)
      }}
    >
      <Emblem name="plan" size={23} />
    </a>
  {/if}
{/snippet}
<div class="register">
  <nav class="sections" aria-label={fr ? 'Rubriques du registre' : 'Register sections'}>
    {#each views as [key, icon, french, english] (key)}
      <a
        href={destination(key)}
        aria-current={view === key ? 'page' : undefined}
        onclick={changeView}
      >
        <Emblem name={icon} size={21} />{fr ? french : english}
      </a>
    {/each}
  </nav>
  {#if !rows.length}
    <div class="council-empty" role="status">
      {#if query}
        <p>{fr ? 'Aucun résultat pour' : 'No results for'} « {query} ».</p>
        <button type="button" onclick={() => (query = '')}
          >{fr ? 'Effacer la recherche' : 'Clear search'}</button
        >
      {:else}
        <p>
          {fr ? 'Aucune entrée dans cette vue au chapitre' : 'No entries in this view at chapter'}
          {chapter}.
        </p>
        {#if view !== 'succession'}<a href={destination('succession')}
            >{fr ? 'Voir la succession' : 'View succession'}</a
          >
        {:else if chapter < max}<a href={$link(warPages.council.path)}
            >{fr ? 'Revenir au chapitre' : 'Return to chapter'} {max}</a
          >
        {:else}<a href={$link('/hunter')}
            >{fr ? 'Vérifier ma limite de lecture' : 'Check my reading limit'}</a
          >{/if}
      {/if}
    </div>
  {:else if view === 'succession'}
    <ol class="portrait-grid" aria-label={fr ? 'Ordre de succession' : 'Order of succession'}>
      {#each filtered as prince (prince.id)}
        <li value={prince.rank}>
          <a
            class="portrait-link"
            id={prince.id}
            href={$link('/characters/' + prince.id + suffix)}
            aria-current={person?.id === prince.id ? 'true' : undefined}
            aria-controls="royal-ledger"
            onclick={(e) => inspect(e, prince)}
          >
            <Portrait person={prince} />
            <span
              ><strong>{shortName(prince)}</strong>
              <small
                >{rankTitle(prince, fr)}{#if prince.queen}
                  {' · ' + shortName(prince.queen)}{/if}</small
              >
            </span>
            {#if prince.room}<span class="room-no">{prince.room.number}</span>{/if}
          </a>
        </li>
      {/each}
    </ol>
  {:else if view === 'queens'}
    <ul class="house-list">
      {#each houses as house (house.queen.id)}
        {@const selected = house.children.find((child) => child.id === person?.id)}
        {@const match = house.children.find((child) => matches(child, query))}
        <li class:current={!!selected || person?.id === house.queen.id}>
          <a
            class="queen"
            href={$link('/characters/' + house.queen.id + suffix)}
            aria-label={shortName(house.queen) + ', ' + rankTitle(house.queen, fr)}
            onclick={(e) => inspect(e, house.queen)}
          >
            <Portrait person={house.queen} /><strong>{shortName(house.queen)}</strong>
          </a>
          <div class="branches">
            {#each house.children as child, i (child.id)}
              {#if i}<span aria-hidden="true">·</span>{/if}{@render nameLink(child)}
            {/each}
          </div>
          {@render onPlan(
            selected && matches(selected, query) ? selected : (match ?? house.children[0]),
            'family',
          )}
        </li>
      {/each}
    </ul>
  {:else}
    <ul class="politics">
      {#each ties as entry (entry.tie.id)}
        {@const member = entry.to?.id === person?.id ? entry.to : (entry.from ?? entry.to)}
        <li class:current={!!member && member.id === person?.id}>
          <div class="relation">
            <h3>{entry.tie.label}</h3>
            <a class="source" href={$link('/chapters/' + entry.tie.chapter)}
              >Ch. {entry.tie.chapter}</a
            >
          </div>
          <div class="paired">
            {#if entry.from}{@render nameLink(entry.from)}{:else}{entry.tie.other}{/if}
            <Emblem name="arrow" size={18} />
            {#if entry.to}{@render nameLink(entry.to)}{:else}{entry.tie.other}{/if}
          </div>
          <p>{entry.tie.evidence}</p>
          {#if member}{@render onPlan(member, entry.from && entry.to ? 'politics' : null)}{/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>
