<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/state'
  import { link } from '$lib/i18n'
  import { passengerPhoto } from '$lib/photos'
  import { warPages } from '../pages'
  import {
    byQueen,
    councilView,
    matches,
    politicalLinks,
    rankTitle,
    shortName,
    type Prince,
    type Royal,
  } from './model'
  import Emblem from './Emblem.svelte'
  import Header from './Header.svelte'
  import Deck from './Deck.svelte'
  import Profile from './Profile.svelte'
  import './council.css'

  let {
    princes,
    chapter,
    max,
    since,
    fr,
  }: { princes: Prince[]; chapter: number; max: number; since: number; fr: boolean } = $props()
  const group = $derived(page.url.searchParams.get('group'))
  const hasRooms = $derived(princes.some((prince) => prince.room))
  const view = $derived(councilView(group, hasRooms))
  let ready = $state(false)
  onMount(() => {
    ready = true
  })
  let query = $state('')
  let deck: Deck | undefined = $state()
  let profile: Profile | undefined = $state()
  const families = $derived(byQueen(princes))
  const filtered = $derived(princes.filter((p) => matches(p, query)))
  const houses = $derived(
    families.filter(
      (house) => matches(house.queen, query) || house.children.some((p) => matches(p, query)),
    ),
  )
  const ties = $derived(politicalLinks(princes, query))
  const suffix = $derived(chapter < max ? '?chapter=' + chapter : '')
  const rows = $derived(view === 'queens' ? houses : view === 'ties' ? ties : filtered)
  function inspect(e: MouseEvent, person: Royal) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    profile?.open(person)
  }
</script>

{#snippet personLink(person: Royal, large = false)}
  {@const name = shortName(person)}
  {@const photo = passengerPhoto(person.id)}
  <a
    class={large ? 'portrait-link' : 'person-link'}
    id={large ? person.id : undefined}
    href={$link('/characters/' + person.id + suffix)}
    onclick={(e) => inspect(e, person)}
    aria-haspopup="dialog"
  >
    <span class="portrait-frame">
      {#if photo}<img
          src={photo}
          alt=""
          width="300"
          height="360"
          decoding="async"
          loading={person.rank <= 5 ? 'eager' : 'lazy'}
        />{:else}{name[0]}{/if}
    </span>
    <span class="person-name">
      <strong>{name}</strong>
      <span>{rankTitle(person, fr)}</span>
    </span>
    {#if !large}<span class="portrait-action"><Emblem name="next" size={16} /></span>{/if}
  </a>
{/snippet}

<div class="royal-council" data-hatsu-pass data-ready={ready}>
  <Header
    {chapter}
    {max}
    {since}
    {fr}
    {view}
    {hasRooms}
    {ready}
    bind:query
    onsearch={() => deck?.selectMatch()}
  />
  {#if view === 'plan'}
    <Deck bind:this={deck} {princes} {filtered} bind:query {chapter} {fr} {suffix} />
  {:else}
    <div class="register">
      {#if !rows.length}
        <div class="council-empty" role="status">
          {#if query}
            <p>{fr ? 'Aucun résultat pour' : 'No results for'} « {query} ».</p>
            <button type="button" onclick={() => (query = '')}
              >{fr ? 'Effacer la recherche' : 'Clear search'}</button
            >
          {:else}
            <p>
              {fr
                ? 'Aucune entrée dans cette vue au chapitre'
                : 'No entries in this view at chapter'}
              {chapter}.
            </p>
            {#if view !== 'succession'}<a
                href={$link(warPages.council.path + '?chapter=' + chapter + '&group=succession')}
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
            <li value={prince.rank}>{@render personLink(prince, true)}</li>
          {/each}
        </ol>
      {:else if view === 'queens'}
        <p class="house-intro">
          {fr
            ? 'Les princes sont regroupés par reine selon le registre officiel de Kakin.'
            : 'The princes are grouped by queen according to Kakin’s official register.'}
        </p>
        <ul class="house-list">
          {#each houses as house (house.queen.id)}
            <li>
              {@render personLink(house.queen)}
              <ul class="branches">
                {#each house.children as child (child.id)}
                  <li>{@render personLink(child)}</li>
                {/each}
              </ul>
            </li>
          {/each}
        </ul>
      {:else}
        <ul class="politics">
          {#each ties as entry (entry.tie.id)}
            <li>
              <div class="paired">
                {#if entry.from}{@render personLink(entry.from)}{:else}<strong
                    >{entry.tie.other}</strong
                  >{/if}
                <span class="relation-name">{entry.tie.label}</span>
                {#if entry.to}{@render personLink(entry.to)}{:else}<strong>{entry.tie.other}</strong
                  >{/if}
              </div>
              <p>
                <a href={$link('/chapters/' + entry.tie.chapter)}>Ch. {entry.tie.chapter}</a>
                {entry.tie.evidence}
              </p>
            </li>
          {/each}
        </ul>
      {/if}
      <Profile bind:this={profile} {princes} {fr} {suffix} />
    </div>
  {/if}
</div>
