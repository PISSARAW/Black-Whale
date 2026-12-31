<script lang="ts">
  import { untrack } from 'svelte'
  import { locale } from '$lib/i18n'
  import { foldSearch } from '@black-whale/archive/search/text'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { maxTracks, type Person } from './tracks'
  import { suggestions } from './peopleSuggestions'
  import type { Chapter, Scene } from './navigation'
  import Portrait from './Portrait.svelte'

  let {
    people,
    active,
    chapters,
    initial,
    multiple,
    follow,
    compare,
    switchMode,
  }: {
    people: Person[]
    active?: Scene
    chapters: Chapter[]
    initial: Person[]
    multiple: boolean
    follow: (id: string) => void
    compare: (ids: string[]) => void
    switchMode: () => void
  } = $props()
  let draft = $state.raw(untrack(() => initial))
  let query = $state('')
  let fr = $derived($locale === 'fr')
  let searchLabel = $derived(fr ? 'Rechercher un personnage' : 'Find a character')
  let matches = $derived(people.filter((p) => foldSearch(p.name).includes(foldSearch(query))))
  let ranked = $derived(suggestions(people, chapters, active))
  let sections = $derived(
    query
      ? [{ title: '', list: matches }]
      : [
          { title: fr ? 'Dans cet événement' : 'In this event', list: ranked.scene },
          { title: fr ? 'Parcours liés' : 'Related journeys', list: ranked.related },
          { title: fr ? 'Autres personnages' : 'Other characters', list: ranked.rest },
        ],
  )
  function shift(position: number, step: number) {
    const list = [...draft]
    const [person] = list.splice(position, 1)
    if (person) list.splice(position + step, 0, person)
    draft = list
  }
  function toggle(person: Person) {
    if (!multiple) return follow(person.id)
    if (draft.includes(person)) draft = draft.filter((p) => p.id !== person.id)
    else if (draft.length < maxTracks) {
      draft = [...draft, person]
      query = ''
    }
  }
</script>

<div class="picker">
  <label
    ><ShipIcon name="search" />
    <input type="search" aria-label={searchLabel} placeholder={searchLabel} bind:value={query} />
  </label>
  {#if multiple}
    <div class="chosen">
      {#each draft as p, i (p.id)}
        <div class="pick">
          {#if draft.length > 1}
            <button
              class="reorder"
              disabled={!i}
              aria-label={(fr ? 'Déplacer à gauche · ' : 'Move left · ') + p.name}
              onclick={() => shift(i, -1)}>‹</button
            >
          {/if}
          <button onclick={() => toggle(p)} aria-label={(fr ? 'Retirer ' : 'Remove ') + p.name}>
            {p.name}<ShipIcon name="close" />
          </button>
          {#if draft.length > 1}
            <button
              class="reorder"
              disabled={i === draft.length - 1}
              aria-label={(fr ? 'Déplacer à droite · ' : 'Move right · ') + p.name}
              onclick={() => shift(i, 1)}>›</button
            >
          {/if}
        </div>
      {:else}
        <p>{fr ? 'Sélectionne 2 à 4 personnages.' : 'Choose 2 to 4 characters.'}</p>
      {/each}
    </div>
  {:else}
    <button class="switch" onclick={switchMode}
      ><ShipIcon name="swap" />
      {fr ? 'Comparer plusieurs personnages' : 'Compare characters'}</button
    >
  {/if}
  <div class="people-list">
    {#if !multiple && !query}
      <button onclick={() => follow('')}>{fr ? 'Tous les personnages' : 'All characters'}</button>
    {/if}
    {#each sections as section (section.title)}
      {#if section.title && section.list.length}
        <h3>{section.title}</h3>
      {/if}
      {#each section.list as p (p.id)}
        {@const selected = draft.includes(p)}
        <button
          aria-pressed={selected}
          disabled={multiple && !selected && draft.length >= maxTracks}
          onclick={() => toggle(p)}
        >
          <Portrait person={p} />
          <span class="person-name">{p.name}</span>
          <small>{p.count} {fr ? 'scène' : 'scene'}{p.count > 1 ? 's' : ''}</small>
          {#if multiple}
            <span class="check" aria-hidden="true">
              {#if selected}<svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"><path d="m3 8 3 3 7-7" /></svg
                >{/if}
            </span>
          {/if}
        </button>
      {/each}
    {/each}
    {#if !matches.length}
      <p>{fr ? 'Aucun personnage trouvé.' : 'No characters found.'}</p>
    {/if}
  </div>
  {#if multiple}
    <footer>
      <span role="status">{draft.length} / {maxTracks}</span>
      <button
        class="apply"
        disabled={draft.length < 2}
        onclick={() => compare(draft.map((p) => p.id))}>{fr ? 'Comparer' : 'Compare'}</button
      >
    </footer>
  {/if}
</div>

<style>
  :global(.scene-dialog .ship-panel-content:has(.picker)) {
    display: flex;
    flex: 1;
    overflow: hidden;
    padding-block: 0.8rem;
  }
  .picker {
    display: flex;
    flex-direction: column;
    min-height: 0;
    width: 100%;
    font-size: 0.88rem;
  }
  label,
  button,
  footer,
  .chosen {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }
  label {
    color: var(--text-secondary);
    padding: 0 0.9rem;
    border: 1px solid var(--line-strong);
    border-radius: 0.7rem;
    background: var(--surface-void);
  }
  label:focus-within {
    border-color: var(--accent-gold);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 44px;
    background: transparent;
    color: var(--text-primary);
    border: 0;
    outline: none;
    font-size: 1rem;
  }
  button {
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    min-height: 44px;
    text-align: left;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .people-list {
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    align-content: start;
    flex: 1;
  }
  .people-list h3 {
    margin: 0;
    padding: 1rem 0.42rem 0.25rem;
    color: var(--accent-gold-bright);
    font: 500 0.81rem/1.35 var(--font-sans);
  }
  .people-list button {
    width: 100%;
    padding: 0.52rem 0.45rem;
    border-bottom: 1px solid var(--line);
  }
  .people-list button:hover:not(:disabled),
  .people-list button[aria-pressed='true'] {
    background: var(--surface-raised);
    color: var(--accent-gold-bright);
  }
  .person-name {
    flex: 1;
  }
  .chosen {
    flex-wrap: wrap;
    gap: 0.15rem 0.85rem;
    padding: 0.4rem 0;
  }
  .chosen button,
  .switch {
    color: var(--accent-gold-bright);
    gap: 0.35rem;
    padding: 0;
  }
  .chosen button {
    min-height: 33px;
  }
  .pick {
    display: flex;
    gap: 0.12rem;
    align-items: center;
  }
  .pick .reorder {
    font: 1.35rem var(--font-sans);
    justify-content: center;
    min-width: 28px;
    color: var(--text-primary);
  }
  .pick .reorder:disabled {
    opacity: 0.22;
  }
  .pick .reorder:hover:not(:disabled) {
    background: var(--surface-raised);
  }
  .chosen :global(svg) {
    width: 15px;
  }
  .check {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    border: 1px solid var(--line-strong);
    border-radius: 0.25rem;
  }
  [aria-pressed='true'] .check {
    background: var(--accent-gold-bright);
    color: var(--surface-void);
  }
  p,
  small,
  footer {
    color: var(--text-secondary);
    font-size: 0.8rem;
  }
  p {
    margin: 0.5rem 0;
  }
  footer {
    border-top: 1px solid var(--line-strong);
    justify-content: space-between;
    padding-top: 0.7rem;
  }
  .apply {
    padding: 0 1.25rem;
    border-radius: 0.5rem;
    font-weight: 600;
    background: var(--accent-gold-bright);
    color: var(--surface-void);
    font-size: 0.9rem;
  }
</style>
