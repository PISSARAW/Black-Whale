<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/state'
  import { link } from '$lib/i18n'
  import { passengerPhoto } from '$lib/photos'
  import { warPages } from '../pages'
  import {
    byQueen,
    matches,
    politicalLinks,
    rankTitle,
    shortName,
    type Prince,
    type Royal,
    type View,
  } from './model'
  import Emblem from './Emblem.svelte'
  import Header from './Header.svelte'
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
  const view: View = $derived(group === 'queens' || group === 'ties' ? group : 'succession')
  const views = $derived([
    ['succession', 'Succession', 'Succession'],
    ['queens', 'Par reine', 'By queen'],
    ['ties', 'Liens politiques', 'Political ties'],
  ] as const)
  let ready = $state(false)
  onMount(() => {
    ready = true
  })
  let query = $state('')
  let search = $state(false)
  let input: HTMLInputElement
  let profile: Profile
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
  function destination(key: View) {
    return $link(
      warPages.council.path + '?chapter=' + chapter + (key === 'succession' ? '' : '&group=' + key),
    )
  }
  function inspect(e: MouseEvent, person: Royal) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    profile.open(person)
  }
  function toggleSearch() {
    search = !search
    if (search) requestAnimationFrame(() => input?.focus())
    else query = ''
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
    <span class="portrait-action"
      ><Emblem name={large ? 'plus' : 'next'} size={large ? 18 : 16} /></span
    >
  </a>
{/snippet}

<div class="royal-council" data-hatsu-pass data-ready={ready}>
  <Header {chapter} {max} {since} {fr} {view} />
  <div class="register-tools" class:expanded={search}>
    <nav aria-label={fr ? 'Présentation du conseil' : 'Council views'}>
      {#each views as item (item[0])}
        <a
          href={destination(item[0])}
          aria-current={view === item[0] ? 'page' : undefined}
          data-sveltekit-noscroll
          onclick={() => {
            query = ''
            search = false
          }}>{item[fr ? 1 : 2]}</a
        >
      {/each}
    </nav>
    <div class="search-wrap">
      <button
        class="toggle-search"
        type="button"
        disabled={!ready}
        aria-expanded={search}
        aria-label={fr ? 'Rechercher' : 'Search'}
        onclick={toggleSearch}
      >
        <Emblem name={search ? 'close' : 'search'} size={22} />
      </button>
      <label class="search-field">
        <Emblem name="search" size={20} />
        <input
          bind:this={input}
          type="search"
          disabled={!ready}
          bind:value={query}
          maxlength="80"
          aria-label={fr ? 'Chercher par nom ou rang' : 'Search by name or rank'}
          placeholder={fr ? 'Nom ou rang' : 'Name or rank'}
          onkeydown={(e) => {
            if (e.key === 'Escape') {
              query = ''
              search = false
            }
          }}
        />
      </label>
    </div>
  </div>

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
            {#if entry.from}{@render personLink(entry.from)}{:else}<strong>{entry.tie.other}</strong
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
