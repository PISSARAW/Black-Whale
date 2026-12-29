<script lang="ts">
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import { localizePath, parsePathname, t } from '$lib/i18n'
  import { useDirectory } from './directoryState.svelte'
  import { nenTypes, nenName } from './directory'
  import Icon from './Icon.svelte'
  const s = useDirectory()
  const label = $derived(
    s.fr
      ? 'Rechercher un personnage, un alias ou un mot-clé'
      : 'Search by character, alias or keyword',
  )
  const filters = $derived(s.fr ? 'Filtres de recherche' : 'Search filters')
  const other = $derived(s.fr ? 'en' : 'fr')
  let query: HTMLInputElement
  function menu() {
    s.popup = ''
    if (matchMedia('(max-width:865px)').matches) s.drawer = !s.drawer
    else s.slim = !s.slim
  }
  function apply(e: SubmitEvent & { currentTarget: HTMLFormElement }) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const field = (k: string) => String(data.get(k) ?? '')
    s.filters = {
      group: field('group'),
      lineage: field('lineage'),
      nen: field('nen'),
      tier: field('tier'),
    }
    s.showList()
  }
  function search(e: KeyboardEvent) {
    if (e.key === 'Enter' && s.results[0]) {
      e.preventDefault()
      s.detail = true
      void goto(s.href(s.results[0].id))
    }
    if (e.key === 'Escape') {
      s.text = ''
      s.showList()
    }
  }
</script>

<header class="bw-top" data-hatsu-pass>
  <div class="bw-brand">
    <button
      type="button"
      class="bw-circle bw-on-dark"
      aria-controls="bw-navigation"
      aria-label={s.fr ? 'Menu de l’annuaire' : 'Directory menu'}
      onclick={menu}><Icon name="menu" /></button
    >
  </div>
  <div class="bw-search" role="search">
    <Icon name="search" />
    <input
      type="search"
      bind:this={query}
      value={s.text}
      aria-label={label}
      placeholder={label}
      autocomplete="off"
      maxlength="120"
      oninput={(event) => {
        s.text = event.currentTarget.value
        s.showList()
      }}
      onkeydown={search}
    />
    {#if s.text}
      <button
        class="bw-circle"
        type="button"
        aria-label={$t.common.clearSearch}
        onclick={() => {
          s.text = ''
          s.showList()
          query.focus()
        }}><Icon name="x" /></button
      >
    {/if}
    <button
      class="bw-circle"
      class:bw-filtered={s.hasFilters}
      type="button"
      aria-label={filters}
      aria-controls="bw-filters"
      aria-expanded={s.popup === 'filters'}
      onclick={() => (s.popup = s.popup === 'filters' ? '' : 'filters')}
      ><Icon name="filter" /></button
    >
    {#if s.popup === 'filters'}
      <form class="bw-pop" id="bw-filters" onsubmit={apply}>
        <h3>{filters}</h3>
        {#if s.wide}
          <label
            >{$t.registry.filterByAffiliation}
            <select name="group"
              ><option value="">{s.fr ? 'Toutes les affiliations' : 'All affiliations'}</option>
              {#each s.groups as group (group)}<option
                  value={group}
                  selected={s.filters.group === group}
                  >{s.label(group)} ({s.people.filter(
                    (p) => (p.factionId || 'independent') === group,
                  ).length})</option
                >{/each}
            </select>
          </label>
        {/if}
        {#if s.lineages.length}
          <label
            >{s.fr ? 'Filiation de Beyond' : 'Beyond’s lineage'}
            <select name="lineage"
              ><option value="">{$t.registry.beyondLineage.all}</option>
              {#each s.lineages as key (key)}<option
                  value={key}
                  selected={s.filters.lineage === key}>{s.lineage(key)}</option
                >{/each}
            </select>
          </label>
        {/if}
        {#if s.wide}
          <label
            >{s.fr ? 'Type de Nen' : 'Nen type'}
            <select name="nen"
              ><option value="">{s.fr ? 'Tous les types' : 'All types'}</option>
              {#each Object.keys(nenTypes) as key (key)}<option
                  value={key}
                  selected={s.filters.nen === key}>{nenName(key, s.lang)}</option
                >{/each}
            </select>
          </label>
        {/if}
        <label
          >{s.fr ? 'Niveau du navire' : 'Ship tier'}
          <select name="tier"
            ><option value="">{s.fr ? 'Tous les niveaux' : 'All tiers'}</option>
            {#each ['1', '2', '3', '4', '5', '0'] as key (key)}<option
                value={key}
                selected={s.filters.tier === key}>{s.floor(key)}</option
              >{/each}
          </select>
        </label>
        <div class="bw-actions">
          <button type="button" class="bw-textbtn" onclick={() => s.select()}
            >{s.fr ? 'Réinitialiser' : 'Reset'}</button
          >
          <button class="bw-do" type="submit">{s.fr ? 'Appliquer' : 'Apply'}</button>
        </div>
      </form>
    {/if}
  </div>
  <div class="bw-utils">
    <a
      class="bw-circle bw-on-dark lang"
      data-sveltekit-reload
      href={localizePath(parsePathname($page.url.pathname).path, other) +
        $page.url.search +
        $page.url.hash}
      aria-label={s.fr ? 'English' : 'Français'}>{other.toUpperCase()}</a
    >
    <button
      type="button"
      class="bw-circle bw-on-dark"
      aria-label={s.night
        ? s.fr
          ? 'Thème clair'
          : 'Light theme'
        : s.fr
          ? 'Thème sombre'
          : 'Dark theme'}
      onclick={() => (s.night = !s.night)}><Icon name={s.night ? 'sun' : 'moon'} /></button
    >
  </div>
</header>
