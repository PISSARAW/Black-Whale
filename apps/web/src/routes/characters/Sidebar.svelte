<script lang="ts">
  import { goto } from '$app/navigation'
  import { t } from '$lib/i18n'
  import { useDirectory } from './directoryState.svelte'
  import { featuredGroups, groupId, blankFilters } from './directory'
  import Icon from './Icon.svelte'
  let { faq }: { faq: boolean } = $props()
  const s = useDirectory()
  const groups = $derived.by(() => {
    const list = featuredGroups.filter((g) => s.groups.includes(g))
    if (s.filters.group && !list.includes(s.filters.group)) list.splice(5, 1, s.filters.group)
    return list
  })
  const colors = ['#327ce1', '#8d59c4', '#bf8210', '#ce495a', '#148874', '#697b90']
  const choices = $derived([
    { id: 'all', name: s.fr ? 'Annuaire' : 'Directory', icon: 'users', count: s.people.length },
    { id: 'fav', name: s.fr ? 'Favoris' : 'Favorites', icon: 'star', count: s.saved.length },
    { id: 'recent', name: s.fr ? 'Récents' : 'Recent', icon: 'clock', count: s.visited.length },
  ])
  function filter(list = 'all', group = '', lineage = '') {
    s.select(list, { ...blankFilters(), group, lineage })
    if (faq) void goto(s.href())
  }
</script>

{#if s.drawer}<button
    type="button"
    class="bw-mask bw-drawn"
    aria-label={$t.common.close}
    onclick={() => (s.drawer = false)}
  ></button>{/if}
<nav id="bw-navigation" class="bw-side" class:bw-drawn={s.drawer} aria-label={$t.nav.characters}>
  <div class="bw-close">
    {$t.nav.characters}<button
      type="button"
      class="bw-circle"
      aria-label={$t.common.close}
      onclick={() => (s.drawer = false)}><Icon name="x" /></button
    >
  </div>
  {#each choices as item, idx (idx)}
    <button
      type="button"
      class="bw-side-item"
      aria-pressed={!faq && s.collection === item.id && !s.filters.group && !s.filters.lineage}
      onclick={() => filter(item.id)}
    >
      <Icon name={item.icon} /><span>{item.name}</span><span class="bw-num">{item.count}</span>
    </button>
  {/each}
  {#if s.data.answers.length}
    <a
      class="bw-side-item"
      href={s.href(undefined, false) + '#character-answers'}
      aria-current={faq ? 'page' : undefined}
    >
      <Icon name="question" /><span>Questions</span><span class="bw-num"
        >{s.data.answers.length}</span
      >
    </a>
  {/if}
  {#if s.wide}
    <h3>Affiliations<span class="bw-num">{s.groups.length}</span></h3>
    <div class="bw-tags">
      {#each groups as group, i (group)}
        <button
          type="button"
          class="bw-side-item"
          aria-pressed={s.filters.group === group}
          onclick={() => filter('all', group)}
        >
          <span style:color={colors[i]}><Icon name="tag" /></span><span>{s.label(group)}</span><span
            class="bw-num">{s.people.filter((p) => groupId(p) === group).length}</span
          >
        </button>
      {/each}
    </div>
    <button
      type="button"
      class="bw-textbtn bw-all"
      aria-controls="bw-filters"
      onclick={() => {
        s.drawer = false
        s.popup = 'filters'
      }}>{s.fr ? 'Toutes les affiliations' : 'All affiliations'}<Icon name="down" /></button
    >
  {/if}
  {#if s.lineages.length}
    <h3>{s.fr ? 'Filiation de Beyond' : 'Beyond’s lineage'}</h3>
    {#each s.lineages as key (key)}
      <button
        class="lineage"
        type="button"
        aria-pressed={s.filters.lineage === key}
        onclick={() => filter('all', '', s.filters.lineage === key ? '' : key)}
        ><span>{s.lineage(key)}</span><span>{s.countLine(key)}</span></button
      >
    {/each}
  {/if}
  {#if !s.wide}
    <h3>{s.fr ? 'Lecture' : 'Reading limit'}</h3>
    <div class="note">
      <Icon name="shield" />{$t.discovery.chapter(s.limit ?? 0)}
      <p class="hint">
        {s.fr ? 'Les informations non datées sont masquées.' : 'Undated details are hidden.'}
      </p>
      <button class="bw-textbtn" type="button" onclick={() => s.openLimit()}
        >{s.fr ? 'Modifier' : 'Change'}</button
      >
    </div>
  {/if}
</nav>
