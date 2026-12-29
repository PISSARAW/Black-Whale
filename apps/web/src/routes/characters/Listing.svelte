<script lang="ts">
  import { t } from '$lib/i18n'
  import { useDirectory, perPage } from './directoryState.svelte'
  import { groupId, nenName, first } from './directory'
  import Portrait from './Portrait.svelte'
  import Favorite from './Favorite.svelte'
  import Icon from './Icon.svelte'
  let { faq }: { faq: boolean } = $props()
  const s = useDirectory()
  const sortLabel = $derived(s.fr ? 'Trier les personnages' : 'Sort characters')
  const views = $derived(
    s.grid ? (s.fr ? 'Afficher en liste' : 'List view') : s.fr ? 'Afficher en grille' : 'Grid view',
  )
  const orders = $derived(
    [
      ['selection', s.fr ? 'Sélection' : 'Featured'],
      ['asc', s.fr ? 'Nom de A à Z' : 'Name A to Z'],
      ['desc', s.fr ? 'Nom de Z à A' : 'Name Z to A'],
      ['group', s.fr ? 'Par affiliation' : 'Group by affiliation'],
      ['first', s.fr ? 'Première apparition' : 'First appearance'],
    ].filter(([id]) => id !== 'group' || s.wide),
  )
  const filters = $derived(s.filters)
  const selected = $derived(
    [
      filters.group && s.label(filters.group),
      filters.lineage && s.lineage(filters.lineage),
      filters.nen && nenName(filters.nen, s.lang),
      filters.tier && s.floor(filters.tier),
    ].filter(Boolean),
  )
  const start = $derived(s.current * perPage)
  const title = $derived(
    s.collection === 'fav'
      ? s.fr
        ? 'Favoris'
        : 'Favorites'
      : s.collection === 'recent'
        ? s.fr
          ? 'Récents'
          : 'Recent'
        : $t.nav.characters,
  )
  const n = $derived(s.results.length)
</script>

<section
  class="bw-panel bw-directory"
  aria-label={s.fr ? 'Annuaire des personnages' : 'Character directory'}
>
  <div class="bw-listbar">
    <h1>{title}</h1>
    <div class="bw-float">
      <button
        type="button"
        class="bw-circle"
        aria-label={sortLabel}
        aria-controls="bw-sort"
        aria-expanded={s.popup === 'sort'}
        onclick={() => (s.popup = s.popup === 'sort' ? '' : 'sort')}><Icon name="sort" /></button
      >
      {#if s.popup === 'sort'}
        <div id="bw-sort" class="bw-pop">
          <h3>{s.fr ? 'Trier par' : 'Sort by'}</h3>
          {#each orders as [id, text] (id)}
            <button
              class="bw-choice"
              type="button"
              aria-pressed={s.sort === id}
              onclick={() => {
                s.sort = id
                s.showList()
              }}
              >{text}{#if s.sort === id}<Icon name="check" />{/if}</button
            >
          {/each}
        </div>
      {/if}
    </div>
    <button type="button" class="bw-circle" aria-label={views} onclick={() => (s.grid = !s.grid)}
      ><Icon name={s.grid ? 'list' : 'grid'} /></button
    >
  </div>
  <div aria-live="polite">
    {#if s.text || selected.length}
      <div class="bw-indicator">
        <span
          >{selected.length ? selected.join(' · ') + ' · ' : ''}{n}{s.fr ? ' sur ' : ' of '}{s
            .people.length}</span
        >
        <button
          type="button"
          class="bw-circle"
          aria-label={s.fr ? 'Réinitialiser les filtres' : 'Clear filters'}
          onclick={() => s.select()}><Icon name="x" /></button
        >
      </div>
    {/if}
  </div>
  <noscript>
    <ul>
      {#each s.people as person (person.id)}<li>
          <a href={s.href(person.id, false)}>{person.canonicalName}</a>
        </li>{/each}
    </ul>
  </noscript>
  <div class="bw-rows" class:bw-tiles={s.grid && n > 0}>
    {#each s.rows as p, i (p.id)}
      {@const group = groupId(p)}
      {@const picked = s.id === p.id && !faq}
      {#if s.sort === 'group' && (!i || group !== groupId(s.rows[i - 1]))}
        <div class="bw-intertitle">
          {s.label(group)} · {s.results.filter((c) => groupId(c) === group).length}
        </div>
      {/if}
      <div class="bw-record" class:bw-picked={picked}>
        <a
          class="bw-person character-card"
          href={s.href(p.id)}
          aria-current={picked ? 'page' : undefined}
          onclick={() => (s.detail = true)}
        >
          <Portrait id={p.id} name={p.canonicalName} />
          <span class="bw-info"
            ><b>{p.canonicalName}</b>
            <small
              >{s.wide
                ? s.label(group)
                : first(p)
                  ? $t.discovery.chapter(first(p))
                  : $t.common.unknown}</small
            >
            {#if p.beyondLineage}<span class="mark" title={p.beyondLineage.evidence}
                ><Icon name="chart" />{s.lineage(p.beyondLineage.status)}</span
              >{/if}
            {#if p.canonStatus !== 'canon'}<small>{$t.registry.secondary}</small>{/if}
            {#if s.grid}
              {#if p.aliases?.length}<small
                  >{$t.registry.aka} · {p.aliases.slice(0, 2).join(' / ')}</small
                >{/if}
              {#if p.description}<small class="excerpt">{p.description}</small>{/if}
            {/if}
          </span>
        </a>
        <Favorite id={p.id} name={p.canonicalName} />
      </div>
    {:else}
      <div class="bw-empty">
        <Icon name="search" /><b>{s.fr ? 'Aucun personnage trouvé' : 'No character found'}</b>
        <button class="bw-textbtn" type="button" onclick={() => s.select()}
          >{s.fr ? 'Revoir l’annuaire' : 'Show directory'}</button
        >
      </div>
    {/each}
  </div>
  {#if n}
    <div class="bw-pager">
      <span>{start + 1} – {Math.min(start + perPage, n)}{s.fr ? ' sur ' : ' of '}{n}</span>
      {#if s.pages > 1}
        <select
          class="bw-select"
          aria-label={s.fr ? 'Page de l’annuaire' : 'Directory page'}
          onchange={(e) => s.showList(Number(e.currentTarget.value))}
        >
          {#each Array(s.pages) as _, i (i)}<option value={i} selected={i === s.current}
              >{i + 1} / {s.pages}</option
            >{/each}
        </select>
      {/if}
      <button
        type="button"
        class="bw-circle"
        aria-label={s.fr ? 'Page précédente' : 'Previous page'}
        disabled={!s.current}
        onclick={() => s.showList(s.current - 1)}><Icon name="left" /></button
      >
      <button
        type="button"
        class="bw-circle"
        aria-label={s.fr ? 'Page suivante' : 'Next page'}
        disabled={s.current + 1 >= s.pages}
        onclick={() => s.showList(s.current + 1)}><Icon name="right" /></button
      >
    </div>
  {/if}
</section>
