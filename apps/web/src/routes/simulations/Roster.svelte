<script lang="ts">
  import { locale } from '$lib/i18n'
  import Mark from '../nen-academy/Mark.svelte'
  import { actorKey, portrait, searchKey, word, deckName, type Lab, type Marker } from './model'
  let {
    data,
    deck,
    group = [],
    pick,
    clear,
    role,
    changeRole,
  }: {
    data: Lab
    deck: string
    group?: Marker[]
    pick: (id: string) => void
    clear: () => void
    role: 'actor' | 'target' | 'move' | 'look'
    changeRole: (r: 'actor' | 'target' | 'move') => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let term = $state('')
  let filter = $state('CHARACTER')
  let faction = $state('')
  let more = $state(40)
  let local = $state(false)
  const people = $derived(new Map(data.people.map((p) => [p.id, p])))
  const factions = $derived([...new Set(data.people.flatMap((p) => p.factions))].sort())
  const positions = $derived(
    new Map(
      data.markers.flatMap(
        (m) =>
          [
            [m.id, m],
            [m.owner ?? m.id, m],
          ] as const,
      ),
    ),
  )
  const entities = $derived(data.branch.snapshot.entities)
  const kinds = $derived([...new Set(entities.map((e) => e.kind))])
  let ids = $derived(new Set(group.map((m) => (m.owner && people.has(m.owner) ? m.owner : m.id))))
  let active = $derived(actorKey(data, data.selection.actorId))
  let query = $derived(searchKey(term))
  function order(id: string) {
    const who = people.get(id)
    if (id === active) return 0
    if (id === data.selection.targetId) return 1
    if (portrait(who?.slug)) return 2
    if (positions.get(id)?.tier === deck) return 3
    return 4
  }
  function matches(e: (typeof entities)[number]) {
    if (group.length) return ids.has(e.id)
    if (filter && filter !== e.kind) return false
    if (local && positions.get(e.id)?.tier !== deck) return false
    if (faction && !people.get(e.id)?.factions.includes(faction)) return false
    return true
  }
  let results = $derived(
    entities
      .filter((e) => matches(e) && (!query || searchKey(e.label).includes(query)))
      .sort((a, b) => order(a.id) - order(b.id) || a.label.localeCompare(b.label)),
  )
  function reset() {
    term = ''
    filter = 'CHARACTER'
    local = false
    faction = ''
    more = 40
    clear()
  }
  $effect(() => {
    void group
    term = ''
    more = 40
  })
</script>

<div class="roster">
  <div class="top">
    {#if group.length}
      <button onclick={reset}
        ><Mark name="back" size={16} /> {fr ? 'Tout le monde' : 'Everyone'}</button
      >
    {/if}
    {#if role !== 'look'}
      <div class="switch" role="group" aria-label={fr ? 'Sélection' : 'Selection'}>
        <button aria-pressed={role === 'actor'} onclick={() => changeRole('actor')}
          >{fr ? 'Acteur' : 'Actor'}</button
        >
        <button aria-pressed={role === 'target'} onclick={() => changeRole('target')}
          >{fr ? 'Cible' : 'Target'}</button
        >
        <button aria-pressed={role === 'move'} onclick={() => changeRole('move')}
          >{fr ? 'Déplacer' : 'Move'}</button
        >
      </div>
    {/if}
    <input
      type="search"
      bind:value={term}
      aria-label={fr ? 'Rechercher un passager' : 'Find a passenger'}
      placeholder={fr ? 'Rechercher à bord…' : 'Search on board…'}
    />
    {#if !group.length}
      <div class="filters">
        <select bind:value={filter} aria-label="Type">
          <option value="">{fr ? 'Tous' : 'All'}</option>
          {#each kinds as kind (kind)}<option value={kind}>{word(kind, fr)}</option>{/each}
        </select>
        <select bind:value={faction} aria-label="Faction">
          <option value="">{fr ? 'Factions' : 'Factions'}</option>
          {#each factions as f (f)}<option value={f}>{f}</option>{/each}
        </select>
      </div>
    {/if}
    <div class="count">
      <span>{results.length} {fr ? 'résultats' : 'results'}</span>
      {#if deck !== 'overview' && !group.length}<button
          aria-pressed={local}
          onclick={() => (local = !local)}>{deckName(deck, fr)} {local ? '✓' : '+'}</button
        >{/if}
    </div>
  </div>
  <div class="list">
    {#each results.slice(0, more) as entity (entity.id)}
      {@const who = people.get(entity.id)}
      {@const position = positions.get(entity.id)}
      {@const src = portrait(who?.slug)}
      {@const name = entity.label.replace(/ (Body|Consciousness)$/, '')}
      <button
        class="passenger"
        class:active={entity.id === active}
        class:target={entity.id === data.selection.targetId}
        onclick={() => pick(entity.id)}
      >
        {#if src}<img alt="" {src} />{:else}<span class="initial">{name[0]}</span>{/if}
        <span
          ><strong>{name}</strong><small
            >{entity.kind !== 'CHARACTER'
              ? word(entity.kind, fr)
              : (who?.factions[0] ??
                (position?.tier
                  ? deckName(position.tier, fr)
                  : fr
                    ? 'Position inconnue'
                    : 'Unknown position'))}</small
          ></span
        >
        {#if entity.id === active || entity.id === data.selection.targetId}<Mark
            name="check"
            size={14}
          />{/if}
      </button>
    {:else}
      <button class="soft" onclick={reset}
        >{fr ? 'Réinitialiser les filtres' : 'Clear filters'}</button
      >
    {/each}
    {#if results.length > more}<button class="soft" onclick={() => (more += 60)}
        >{fr ? 'Afficher la suite' : 'Show more'}</button
      >{/if}
  </div>
</div>

<style>
  .roster {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .top {
    padding: 14px 14px 0;
    display: grid;
    gap: 10px;
  }
  .top > button,
  .count {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
  }
  .switch,
  .filters {
    display: flex;
    gap: 4px;
    width: 100%;
    min-width: 0;
  }
  .switch button {
    flex: 1;
    font-size: 12px;
    border-bottom: 2px solid transparent;
    min-height: 36px;
  }
  .switch button[aria-pressed='true'] {
    color: var(--gold);
    border-color: currentColor;
  }
  .filters select {
    font-size: 12px;
    padding: 6px;
    min-height: 35px;
  }
  .count {
    color: var(--quiet);
    justify-content: space-between;
  }
  .count button {
    min-height: 28px;
  }
  .count button[aria-pressed='true'] {
    color: var(--gold);
  }
  .list {
    overflow: auto;
    overscroll-behavior: contain;
    padding: 7px 10px 24px;
    flex: 1;
  }
  .passenger {
    display: flex;
    gap: 10px;
    padding: 9px 5px;
    width: 100%;
    text-align: left;
    align-items: center;
    border-bottom: 1px solid var(--seam);
  }
  .passenger.active {
    color: var(--gold);
  }
  .passenger.target {
    color: #8ed8eb;
  }
  .passenger img,
  .initial {
    width: 39px;
    height: 40px;
    border-radius: 4px;
    background: #1a2932;
    object-fit: cover;
    flex-shrink: 0;
  }
  .initial {
    display: grid;
    place-items: center;
    font: 500 17px var(--font-display);
    color: #b4cad3;
  }
  .passenger span:not(.initial) {
    flex: 1;
    min-width: 0;
  }
  .passenger small,
  .passenger strong {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .passenger strong {
    font-size: 13px;
    font-weight: 550;
  }
  .passenger small {
    font-size: 11px;
    color: var(--quiet);
    margin-top: 3px;
  }
  @media (pointer: coarse) {
    .filters select,
    .switch button,
    .count button {
      min-height: 44px;
    }
  }
</style>
